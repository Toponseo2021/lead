import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import ZAI from 'z-ai-web-dev-sdk'

// Initialize Z-AI
let zaiInstance: Awaited<ReturnType<typeof ZAI.create>> | null = null

async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create()
  }
  return zaiInstance
}

// All target locations with coordinates
const TARGET_LOCATIONS = {
  // Orange County
  'Orange County': {
    Fullerton: {
      zipCodes: ['92831', '92832', '92833', '92834', '92835', '92836', '92837', '92838'],
      coordinates: { lat: 33.8819, lng: -117.9014 }
    },
    Anaheim: {
      zipCodes: ['92801', '92802', '92804', '92805', '92806', '92807'],
      coordinates: { lat: 33.8366, lng: -117.9142 }
    },
    Brea: {
      zipCodes: ['92821', '92822', '92823'],
      coordinates: { lat: 33.9153, lng: -117.8859 }
    },
    Placentia: {
      zipCodes: ['92870', '92871'],
      coordinates: { lat: 33.8722, lng: -117.8703 }
    },
    'Yorba Linda': {
      zipCodes: ['92885', '92886', '92887'],
      coordinates: { lat: 33.8886, lng: -117.8131 }
    },
    'La Habra': {
      zipCodes: ['90631', '90632', '90633'],
      coordinates: { lat: 33.9317, lng: -117.9462 }
    },
    'Buena Park': {
      zipCodes: ['90620', '90621', '90622', '90623', '90624'],
      coordinates: { lat: 33.8675, lng: -117.9978 }
    },
    Orange: {
      zipCodes: ['92865', '92866', '92867', '92868', '92869'],
      coordinates: { lat: 33.7878, lng: -117.8531 }
    },
    Stanton: {
      zipCodes: ['90680'],
      coordinates: { lat: 33.8025, lng: -117.9931 }
    },
    Cypress: {
      zipCodes: ['90630'],
      coordinates: { lat: 33.8167, lng: -118.0373 }
    },
    'Villa Park': {
      zipCodes: ['92861'],
      coordinates: { lat: 33.8150, lng: -117.8103 }
    }
  },
  // Los Angeles County
  'Los Angeles County': {
    'La Mirada': {
      zipCodes: ['90637', '90638', '90639'],
      coordinates: { lat: 33.9089, lng: -118.0120 }
    },
    Whittier: {
      zipCodes: ['90601', '90602', '90603', '90604', '90605'],
      coordinates: { lat: 33.9792, lng: -118.0328 }
    },
    'Santa Fe Springs': {
      zipCodes: ['90607', '90670', '90671'],
      coordinates: { lat: 33.9472, lng: -118.0853 }
    },
    Norwalk: {
      zipCodes: ['90650', '90651', '90652'],
      coordinates: { lat: 33.9022, lng: -118.0817 }
    },
    Cerritos: {
      zipCodes: ['90701', '90703'],
      coordinates: { lat: 33.8586, lng: -118.0648 }
    },
    'Hacienda Heights': {
      zipCodes: ['91745'],
      coordinates: { lat: 34.0036, lng: -117.9687 }
    },
    'Rowland Heights': {
      zipCodes: ['91748'],
      coordinates: { lat: 33.9764, lng: -117.9034 }
    },
    'Diamond Bar': {
      zipCodes: ['91765'],
      coordinates: { lat: 34.0286, lng: -117.8103 }
    }
  }
}

// Business categories for Instagram search
const BUSINESS_CATEGORIES = [
  { name: 'Real Estate Agent', query: 'real estate agent realtor', categoryId: 'real_estate' },
  { name: 'Real Estate Office', query: 'real estate office brokerage', categoryId: 'real_estate' },
  { name: 'Home Inspector', query: 'home inspector inspection services', categoryId: 'home_inspector' },
  { name: 'Property Manager', query: 'property management company', categoryId: 'property_management' },
  { name: 'Mortgage Broker', query: 'mortgage broker lender', categoryId: 'mortgage' },
  { name: 'Insurance Agent', query: 'insurance agent agency', categoryId: 'insurance' },
  { name: 'General Contractor', query: 'general contractor construction', categoryId: 'contractor' },
  { name: 'Solar Company', query: 'solar panel installation company', categoryId: 'solar' },
  { name: 'Restoration Company', query: 'water damage restoration', categoryId: 'restoration' },
  { name: 'Landscaping', query: 'landscaping service', categoryId: 'landscaping' }
]

interface InstagramLead {
  id: string
  businessName: string
  instagramHandle: string
  instagramUrl: string
  profileImage?: string
  bio?: string
  followers?: number
  following?: number
  posts?: number
  verified: boolean
  category: string
  city: string
  zipCode: string
  county: string
  source: string
  score: number
  email?: string
  phone?: string
  website?: string
  address?: string
}

// Search Instagram profiles using Z-AI web search
async function searchInstagramProfiles(
  city: string,
  zipCode: string,
  county: string,
  categoryQuery: string,
  categoryName: string
): Promise<InstagramLead[]> {
  const zai = await getZAI()
  const leads: InstagramLead[] = []

  // Build Instagram-focused search queries
  const searchQueries = [
    `site:instagram.com ${categoryQuery} ${city} California`,
    `"${city} CA" ${categoryQuery} instagram profile`,
    `${categoryQuery} ${zipCode} instagram`,
    `${categoryQuery} "${city}" California contact instagram`
  ]

  for (const query of searchQueries) {
    try {
      const results = await zai.functions.invoke('web_search', {
        query,
        num: 15
      })

      if (!Array.isArray(results)) continue

      for (const result of results) {
        // Extract Instagram handle from URL
        const instagramMatch = result.url?.match(/instagram\.com\/([a-zA-Z0-9_.]+)/)
        if (!instagramMatch) continue

        const handle = instagramMatch[1]
        
        // Skip if it's an Instagram system page
        if (['p', 'reel', 'explore', 'tags', 'accounts', 'stories'].includes(handle)) continue

        // Extract business name from title/snippet
        let businessName = result.name || ''
        if (businessName.includes(' - ')) {
          businessName = businessName.split(' - ')[0]
        }
        if (businessName.includes(' | ')) {
          businessName = businessName.split(' | ')[0]
        }
        if (businessName.includes(' (@')) {
          businessName = businessName.split(' (@')[0]
        }

        // Extract email from snippet
        const emailMatch = result.snippet?.match(/[\w.-]+@[\w.-]+\.\w+/)
        const email = emailMatch?.[0]

        // Extract phone from snippet
        const phoneMatch = result.snippet?.match(/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)
        const phone = phoneMatch?.[0]

        // Calculate lead score
        let score = 50
        if (email) score += 20
        if (phone) score += 15
        if (result.snippet?.toLowerCase().includes(city.toLowerCase())) score += 10
        if (result.snippet?.toLowerCase().includes('roof')) score += 5
        if (result.snippet?.toLowerCase().includes('real estate')) score += 5
        if (result.snippet?.toLowerCase().includes('property')) score += 5

        const lead: InstagramLead = {
          id: `ig_${handle}_${Date.now()}`,
          businessName: businessName.trim() || `@${handle}`,
          instagramHandle: `@${handle}`,
          instagramUrl: `https://instagram.com/${handle}`,
          bio: result.snippet?.substring(0, 200),
          category: categoryName,
          city,
          zipCode,
          county,
          source: 'instagram',
          score: Math.min(100, score),
          email,
          phone,
          website: result.url,
          verified: false
        }

        // Avoid duplicates
        if (!leads.find(l => l.instagramHandle === lead.instagramHandle)) {
          leads.push(lead)
        }
      }
    } catch (error) {
      console.error(`Search error for query "${query}":`, error)
    }
  }

  return leads
}

// Enhance leads with AI scoring
async function enhanceLeadsWithAI(leads: InstagramLead[]): Promise<InstagramLead[]> {
  if (leads.length === 0) return []

  const zai = await getZAI()

  try {
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content: `You are a lead scoring expert for SNew Roof, a roofing company in Orange County and Los Angeles County, CA.
          Score each Instagram lead 0-100 based on:
          1. Business relevance to roofing referrals (real estate agents, property managers, contractors = high)
          2. Location within service area
          3. Profile completeness
          4. Engagement potential
          
          Return ONLY a JSON array: [[index, score], ...]`
        },
        {
          role: 'user',
          content: `Score these Instagram leads:
          ${leads.slice(0, 20).map((l, i) => 
            `${i}. ${l.businessName} (${l.instagramHandle}) - ${l.category} - ${l.city}, ${l.county}`
          ).join('\n')}`
        }
      ],
      thinking: { type: 'disabled' }
    })

    const response = completion.choices[0]?.message?.content || '[]'
    const scores: Array<[number, number]> = JSON.parse(response.match(/\[.*\]/s)?.[0] || '[]')
    
    scores.forEach(([index, score]) => {
      if (leads[index]) {
        leads[index].score = Math.min(100, Math.max(0, Math.round((leads[index].score + score) / 2)))
      }
    })
  } catch (error) {
    console.error('AI enhancement error:', error)
  }

  return leads.sort((a, b) => b.score - a.score)
}

// GET - Return available locations and categories
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  if (action === 'locations') {
    // Return all available locations
    const locations: Array<{
      county: string
      city: string
      zipCodes: string[]
      coordinates: { lat: number; lng: number }
    }> = []

    for (const [county, cities] of Object.entries(TARGET_LOCATIONS)) {
      for (const [city, data] of Object.entries(cities)) {
        locations.push({
          county,
          city,
          zipCodes: data.zipCodes,
          coordinates: data.coordinates
        })
      }
    }

    return NextResponse.json({ locations, categories: BUSINESS_CATEGORIES })
  }

  if (action === 'stats') {
    // Return generation statistics
    const totalZipCodes = Object.values(TARGET_LOCATIONS).reduce(
      (acc, cities) => acc + Object.values(cities).reduce(
        (cityAcc, city) => cityAcc + city.zipCodes.length, 0
      ), 0
    )

    return NextResponse.json({
      totalZipCodes,
      totalCities: Object.values(TARGET_LOCATIONS).reduce(
        (acc, cities) => acc + Object.keys(cities).length, 0
      ),
      counties: Object.keys(TARGET_LOCATIONS),
      categories: BUSINESS_CATEGORIES.length
    })
  }

  return NextResponse.json({
    message: 'Instagram Lead Generation API',
    actions: ['locations', 'stats', 'generate'],
    usage: 'POST with { action: "generate", county, city?, category?, zipCode?, limit? }'
  })
}

// POST - Generate Instagram leads
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      action,
      county,
      city,
      category,
      zipCode,
      limit = 50,
      saveToDb = false,
      categoryId
    } = body

    if (action === 'generate') {
      const allLeads: InstagramLead[] = []
      const counties = county ? [county] : Object.keys(TARGET_LOCATIONS)

      for (const countyName of counties) {
        const countyData = TARGET_LOCATIONS[countyName as keyof typeof TARGET_LOCATIONS]
        if (!countyData) continue

        const cities = city 
          ? { [city]: countyData[city as keyof typeof countyData] }
          : countyData

        for (const [cityName, cityData] of Object.entries(cities)) {
          if (!cityData) continue

          const zipCodes = zipCode 
            ? [zipCode]
            : cityData.zipCodes

          const categories = category
            ? BUSINESS_CATEGORIES.filter(c => c.name === category)
            : BUSINESS_CATEGORIES

          for (const zip of zipCodes.slice(0, 3)) { // Limit ZIP codes per request
            for (const cat of categories.slice(0, 3)) { // Limit categories per request
              try {
                const leads = await searchInstagramProfiles(
                  cityName,
                  zip,
                  countyName,
                  cat.query,
                  cat.name
                )
                allLeads.push(...leads)
              } catch (error) {
                console.error(`Error searching ${cityName} ${zip}:`, error)
              }
            }
          }
        }
      }

      // Remove duplicates by Instagram handle
      const uniqueLeads = allLeads.filter((lead, i, arr) =>
        arr.findIndex(l => l.instagramHandle === lead.instagramHandle) === i
      )

      // Enhance with AI scoring
      const enhancedLeads = await enhanceLeadsWithAI(uniqueLeads)

      // Limit results
      const limitedLeads = enhancedLeads.slice(0, limit)

      // Optionally save to database
      if (saveToDb && categoryId) {
        const savedLeads = []
        for (const lead of limitedLeads) {
          try {
            const existing = await db.lead.findFirst({
              where: {
                OR: [
                  { businessName: lead.businessName },
                  { website: lead.instagramUrl }
                ]
              }
            })

            if (!existing) {
              const saved = await db.lead.create({
                data: {
                  businessName: lead.businessName,
                  email: lead.email || `${lead.instagramHandle.replace('@', '')}@instagram.com`,
                  phone: lead.phone,
                  address: lead.address,
                  website: lead.instagramUrl,
                  notes: `Instagram: ${lead.instagramHandle}\n${lead.bio || ''}\nCategory: ${lead.category}\nCity: ${lead.city}, ${lead.county}`,
                  score: lead.score,
                  status: 'PENDING',
                  categoryId
                }
              })
              savedLeads.push(saved)
            }
          } catch (error) {
            console.error('Error saving lead:', error)
          }
        }

        return NextResponse.json({
          success: true,
          generated: uniqueLeads.length,
          saved: savedLeads.length,
          leads: limitedLeads,
          savedLeads
        })
      }

      return NextResponse.json({
        success: true,
        total: uniqueLeads.length,
        returned: limitedLeads.length,
        leads: limitedLeads
      })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Instagram generation error:', error)
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Generation failed'
    }, { status: 500 })
  }
}
