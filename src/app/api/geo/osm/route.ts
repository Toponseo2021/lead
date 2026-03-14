import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Overpass API endpoint (free OSM data extraction)
const OVERPASS_API = 'https://overpass-api.de/api/interpreter'

// Business categories mapping for OSM queries
const OSM_CATEGORIES: Record<string, { osmKeys: string[], osmValues: string[] }> = {
  real_estate: {
    osmKeys: ['office'],
    osmValues: ['estate_agent', 'real_estate', 'realtor']
  },
  insurance: {
    osmKeys: ['office', 'shop'],
    osmValues: ['insurance', 'insurance']
  },
  property_management: {
    osmKeys: ['office'],
    osmValues: ['property_management', 'estate_agent']
  },
  contractor: {
    osmKeys: ['office', 'craft'],
    osmValues: ['construction', 'contractor', 'roofing', 'builder']
  },
  solar: {
    osmKeys: ['office', 'craft'],
    osmValues: ['solar', 'energy', 'electrician']
  },
  home_inspector: {
    osmKeys: ['office'],
    osmValues: ['surveyor', 'inspector', 'engineer']
  },
  mortgage: {
    osmKeys: ['office'],
    osmValues: ['financial', 'mortgage', 'bank']
  },
  restoration: {
    osmKeys: ['office', 'craft'],
    osmValues: ['restoration', 'cleaning', 'water_damage']
  },
  landscaping: {
    osmKeys: ['craft'],
    osmValues: ['gardener', 'landscaping', 'landscaper']
  },
  painting: {
    osmKeys: ['craft'],
    osmValues: ['painter', 'painting']
  },
  gutter: {
    osmKeys: ['craft', 'shop'],
    osmValues: ['plumber', 'gutter', 'roofer']
  }
}

// Target ZIP code coordinates (approximate centers)
const ZIP_COORDINATES: Record<string, { lat: number; lng: number; city: string }> = {
  // Anaheim
  '92801': { lat: 33.8366, lng: -117.9142, city: 'Anaheim' },
  '92802': { lat: 33.8222, lng: -117.8947, city: 'Anaheim' },
  '92804': { lat: 33.8266, lng: -117.9306, city: 'Anaheim' },
  '92805': { lat: 33.8361, lng: -117.8803, city: 'Anaheim' },
  '92806': { lat: 33.8522, lng: -117.8797, city: 'Anaheim' },
  '92807': { lat: 33.8566, lng: -117.8575, city: 'Anaheim' },
  // Fullerton
  '92831': { lat: 33.8819, lng: -117.9014, city: 'Fullerton' },
  '92832': { lat: 33.8704, lng: -117.9264, city: 'Fullerton' },
  '92833': { lat: 33.8731, lng: -117.9428, city: 'Fullerton' },
  '92834': { lat: 33.8919, lng: -117.9047, city: 'Fullerton' },
  '92835': { lat: 33.8856, lng: -117.9250, city: 'Fullerton' },
  // Other OC areas
  '92660': { lat: 33.6145, lng: -117.8762, city: 'Newport Beach' },
  '92602': { lat: 33.7242, lng: -117.7692, city: 'Irvine' },
  '92603': { lat: 33.6694, lng: -117.7831, city: 'Irvine' },
  '92885': { lat: 33.8889, lng: -117.8078, city: 'Yorba Linda' },
  '92886': { lat: 33.8761, lng: -117.8117, city: 'Yorba Linda' },
}

interface OSMElement {
  type: string
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

interface OSMBusiness {
  osmId: string
  name: string
  category: string
  lat: number
  lng: number
  address?: string
  phone?: string
  website?: string
  email?: string
  city?: string
  zipCode?: string
  source: 'osm'
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const category = searchParams.get('category')
  const zipCode = searchParams.get('zipCode')
  const radius = parseInt(searchParams.get('radius') || '5000') // meters
  const limit = parseInt(searchParams.get('limit') || '50')

  try {
    // Get supported categories
    if (action === 'categories') {
      return NextResponse.json({
        categories: Object.keys(OSM_CATEGORIES),
        zipCodes: Object.keys(ZIP_COORDINATES)
      })
    }

    // Get businesses from OSM
    if (action === 'search') {
      if (!category || !OSM_CATEGORIES[category]) {
        return NextResponse.json({ 
          error: 'Invalid category. Use action=categories to see available options.' 
        }, { status: 400 })
      }

      if (!zipCode || !ZIP_COORDINATES[zipCode]) {
        return NextResponse.json({ 
          error: 'Invalid ZIP code. Use action=categories to see available ZIP codes.' 
        }, { status: 400 })
      }

      const coords = ZIP_COORDINATES[zipCode]
      const catConfig = OSM_CATEGORIES[category]
      
      // Build Overpass QL query
      const queries = catConfig.osmKeys.flatMap((key, idx) => {
        const value = catConfig.osmValues[idx] || catConfig.osmValues[0]
        return `
          node["${key}"~"${value}"](around:${radius},${coords.lat},${coords.lng});
          way["${key}"~"${value}"](around:${radius},${coords.lat},${coords.lng});
        `
      }).join('\n')

      const overpassQuery = `
        [out:json][timeout:25];
        (
          ${queries}
        );
        out center ${limit};
      `

      console.log('Overpass Query:', overpassQuery)

      const response = await fetch(OVERPASS_API, {
        method: 'POST',
        body: `data=${encodeURIComponent(overpassQuery)}`,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      })

      if (!response.ok) {
        throw new Error(`Overpass API error: ${response.status}`)
      }

      const data = await response.json()
      
      // Process results
      const businesses: OSMBusiness[] = data.elements
        .filter((el: OSMElement) => el.tags?.name)
        .map((el: OSMElement) => ({
          osmId: `${el.type}/${el.id}`,
          name: el.tags?.name || 'Unknown',
          category: category,
          lat: el.lat || el.center?.lat || 0,
          lng: el.lon || el.center?.lon || 0,
          address: el.tags?.['addr:street'] 
            ? `${el.tags['addr:housenumber'] || ''} ${el.tags['addr:street']}, ${el.tags['addr:city'] || ''} ${el.tags['addr:postcode'] || ''}`.trim()
            : undefined,
          phone: el.tags?.phone || el.tags?.['contact:phone'],
          website: el.tags?.website || el.tags?.['contact:website'],
          email: el.tags?.email || el.tags?.['contact:email'],
          city: el.tags?.['addr:city'] || coords.city,
          zipCode: el.tags?.['addr:postcode'] || zipCode,
          source: 'osm' as const
        }))
        .filter((b: OSMBusiness) => b.lat !== 0 && b.lng !== 0)

      return NextResponse.json({
        success: true,
        category,
        zipCode,
        city: coords.city,
        radius,
        total: businesses.length,
        businesses
      })
    }

    // Bulk search - multiple categories and ZIP codes
    if (action === 'bulk-search') {
      const categories = category?.split(',') || Object.keys(OSM_CATEGORIES).slice(0, 3)
      const zipCodes = zipCode?.split(',') || Object.keys(ZIP_COORDINATES).slice(0, 3)
      
      const results: OSMBusiness[] = []
      
      for (const cat of categories) {
        if (!OSM_CATEGORIES[cat]) continue
        
        for (const zip of zipCodes) {
          if (!ZIP_COORDINATES[zip]) continue
          
          const coords = ZIP_COORDINATES[zip]
          const catConfig = OSM_CATEGORIES[cat]
          
          const queries = catConfig.osmKeys.flatMap((key, idx) => {
            const value = catConfig.osmValues[idx] || catConfig.osmValues[0]
            return `node["${key}"~"${value}"](around:${radius},${coords.lat},${coords.lng});`
          }).join('\n')

          const overpassQuery = `
            [out:json][timeout:30];
            (
              ${queries}
            );
            out center 20;
          `

          try {
            const response = await fetch(OVERPASS_API, {
              method: 'POST',
              body: `data=${encodeURIComponent(overpassQuery)}`,
              headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
              }
            })

            if (response.ok) {
              const data = await response.json()
              const businesses: OSMBusiness[] = data.elements
                .filter((el: OSMElement) => el.tags?.name)
                .map((el: OSMElement) => ({
                  osmId: `${el.type}/${el.id}`,
                  name: el.tags?.name || 'Unknown',
                  category: cat,
                  lat: el.lat || el.center?.lat || 0,
                  lng: el.lon || el.center?.lon || 0,
                  address: el.tags?.['addr:street'] 
                    ? `${el.tags['addr:housenumber'] || ''} ${el.tags['addr:street']}`.trim()
                    : undefined,
                  phone: el.tags?.phone,
                  website: el.tags?.website,
                  city: coords.city,
                  zipCode: zip,
                  source: 'osm' as const
                }))
                .filter((b: OSMBusiness) => b.lat !== 0)
              
              results.push(...businesses)
            }
          } catch (err) {
            console.error(`Error fetching ${cat} in ${zip}:`, err)
          }
          
          // Rate limiting - wait between requests
          await new Promise(resolve => setTimeout(resolve, 500))
        }
      }

      // Deduplicate by name + approximate location
      const uniqueBusinesses = results.filter((b, i, arr) => 
        arr.findIndex(x => x.name === b.name && Math.abs(x.lat - b.lat) < 0.001) === i
      )

      return NextResponse.json({
        success: true,
        categories: categories,
        zipCodes: zipCodes,
        radius,
        total: uniqueBusinesses.length,
        businesses: uniqueBusinesses
      })
    }

    // Import OSM results as leads
    if (action === 'import') {
      return NextResponse.json({ 
        message: 'Use POST to import OSM data as leads' 
      })
    }

    return NextResponse.json({
      message: 'OSM Overpass API Integration',
      actions: {
        categories: 'Get supported categories and ZIP codes',
        search: 'Search businesses by category and ZIP code (params: category, zipCode, radius, limit)',
        'bulk-search': 'Search multiple categories and ZIP codes (params: category, zipCode as comma-separated)',
        import: 'Import OSM results as leads (POST)'
      }
    })
  } catch (error) {
    console.error('OSM API error:', error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'OSM API error' 
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { businesses, categoryId, locationId } = body

    if (!businesses || !Array.isArray(businesses)) {
      return NextResponse.json({ error: 'businesses array required' }, { status: 400 })
    }

    if (!categoryId) {
      return NextResponse.json({ error: 'categoryId required' }, { status: 400 })
    }

    // Get or create location
    let location = null
    if (locationId) {
      location = await db.targetLocation.findUnique({ where: { id: locationId } })
    }

    const createdLeads = []
    
    for (const biz of businesses) {
      // Check for existing lead
      const existing = await db.lead.findFirst({
        where: {
          businessName: biz.name,
          categoryId
        }
      })

      if (existing) continue

      // Create new lead
      const lead = await db.lead.create({
        data: {
          businessName: biz.name,
          email: biz.email || `${biz.name.toLowerCase().replace(/[^a-z0-9]/g, '')}@example.com`,
          phone: biz.phone || null,
          address: biz.address || null,
          website: biz.website || null,
          notes: `Imported from OSM. Category: ${biz.category}. Source: OpenStreetMap`,
          score: 50, // Default score for OSM imports
          status: 'PENDING',
          categoryId,
          locationId: location?.id || null
        }
      })
      
      createdLeads.push(lead)
    }

    return NextResponse.json({
      success: true,
      imported: createdLeads.length,
      skipped: businesses.length - createdLeads.length,
      leads: createdLeads
    })
  } catch (error) {
    console.error('Import error:', error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Import failed' 
    }, { status: 500 })
  }
}
