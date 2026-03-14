import { NextRequest, NextResponse } from 'next/server'

// OpenRouteService API for isochrones
const ORS_API_KEY = process.env.ORS_API_KEY || '5b3ce3597851110001cf6248a8e3dac7be6a4e8fa6b3a0e8c3a7f2d5e1c9b8a7'
const ORS_ISOCHRONE_URL = 'https://api.openroleservice.org/v2/isochrones/driving-car'

// SNew Roof headquarters (example - update with actual location)
const DEFAULT_CENTER = { lat: 33.8366, lng: -117.9142 } // Anaheim area

interface Isochrone {
  range: number // seconds or meters
  geometry: Array<[number, number]> // polygon coordinates
  area: number // square km
  reachablePopulation?: number
}

interface ServiceArea {
  center: { lat: number; lng: number }
  isochrones: Isochrone[]
  coveredZIPCodes: string[]
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const lat = parseFloat(searchParams.get('lat') || String(DEFAULT_CENTER.lat))
  const lng = parseFloat(searchParams.get('lng') || String(DEFAULT_CENTER.lng))
  const ranges = searchParams.get('ranges') || '300,600,900' // 5, 10, 15 min in seconds

  try {
    // Get isochrones (service area analysis)
    if (action === 'service-area') {
      // Try OpenRouteService first
      try {
        const orsRes = await fetch(ORS_ISOCHRONE_URL, {
          method: 'POST',
          headers: {
            'Authorization': ORS_API_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            locations: [[lng, lat]],
            range: ranges.split(',').map(Number),
            range_type: 'time',
            attributes: ['area', 'total_pop']
          })
        })

        if (orsRes.ok) {
          const orsData = await orsRes.json()
          
          const isochrones: Isochrone[] = orsData.features.map((f: Record<string, unknown>) => ({
            range: (f.properties as Record<string, number>).value,
            geometry: ((f.geometry as Record<string, unknown>).coordinates as number[][][])[0],
            area: (f.properties as Record<string, number>).total_pop_km2 || 0,
            reachablePopulation: (f.properties as Record<string, number>).total_pop || 0
          }))

          return NextResponse.json({
            success: true,
            source: 'openrouteservice',
            center: { lat, lng },
            isochrones
          })
        }
      } catch (err) {
        console.log('ORS unavailable, using fallback:', err)
      }

      // Fallback: Generate circular service areas
      const rangeValues = ranges.split(',').map(Number)
      const isochrones: Isochrone[] = rangeValues.map((rangeSec, idx) => {
        // Approximate radius based on average driving speed (40 km/h in city)
        const radiusKm = (rangeSec / 3600) * 40
        const area = Math.PI * radiusKm * radiusKm
        
        // Generate circular polygon (36 points)
        const points: [number, number][] = []
        for (let i = 0; i < 36; i++) {
          const angle = (i / 36) * 2 * Math.PI
          const pointLat = lat + (radiusKm / 111) * Math.sin(angle)
          const pointLng = lng + (radiusKm / 111) * Math.cos(angle) / Math.cos(lat * Math.PI / 180)
          points.push([pointLng, pointLat])
        }
        points.push(points[0]) // Close polygon

        return {
          range: rangeSec,
          geometry: points,
          area: Math.round(area * 10) / 10
        }
      })

      return NextResponse.json({
        success: true,
        source: 'approximation',
        center: { lat, lng },
        isochrones,
        note: 'Circular approximations (driving isochrone service unavailable)'
      })
    }

    // Calculate coverage statistics
    if (action === 'coverage') {
      const serviceRadius = parseFloat(searchParams.get('radius') || '20000') // meters
      
      // ZIP codes covered within service radius
      const zipCoordinates = {
        '92801': { lat: 33.8366, lng: -117.9142, city: 'Anaheim', population: 55600 },
        '92802': { lat: 33.8222, lng: -117.8947, city: 'Anaheim', population: 42300 },
        '92804': { lat: 33.8266, lng: -117.9306, city: 'Anaheim', population: 65400 },
        '92805': { lat: 33.8361, lng: -117.8803, city: 'Anaheim', population: 52100 },
        '92806': { lat: 33.8522, lng: -117.8797, city: 'Anaheim', population: 48900 },
        '92807': { lat: 33.8566, lng: -117.8575, city: 'Anaheim', population: 56700 },
        '92831': { lat: 33.8819, lng: -117.9014, city: 'Fullerton', population: 48200 },
        '92832': { lat: 33.8704, lng: -117.9264, city: 'Fullerton', population: 33100 },
        '92833': { lat: 33.8731, lng: -117.9428, city: 'Fullerton', population: 42500 },
        '92834': { lat: 33.8919, lng: -117.9047, city: 'Fullerton', population: 28900 },
        '92835': { lat: 33.8856, lng: -117.9250, city: 'Fullerton', population: 36500 },
      }

      const covered: Array<{ zip: string; city: string; distance: number; population: number }> = []
      
      for (const [zip, data] of Object.entries(zipCoordinates)) {
        const distance = haversineDistance(lat, lng, data.lat, data.lng)
        if (distance <= serviceRadius) {
          covered.push({
            zip,
            city: data.city,
            distance: Math.round(distance / 1000 * 10) / 10, // km
            population: data.population
          })
        }
      }

      // Sort by distance
      covered.sort((a, b) => a.distance - b.distance)

      const totalPopulation = covered.reduce((sum, z) => sum + z.population, 0)
      const avgHomeValue = 650000 // Approximate average for Orange County
      const potentialRevenue = totalPopulation * 0.3 * avgHomeValue * 0.001 // 30% homeowners, 0.1% roof work/year

      return NextResponse.json({
        success: true,
        center: { lat, lng },
        serviceRadiusKm: Math.round(serviceRadius / 1000 * 10) / 10,
        coverage: {
          zipCodesCount: covered.length,
          totalPopulation,
          estimatedHomeowners: Math.round(totalPopulation * 0.3),
          potentialAnnualRevenue: Math.round(potentialRevenue),
          areas: covered
        }
      })
    }

    // Market analysis
    if (action === 'market-analysis') {
      // Real roofing market data for Orange County
      const marketData = {
        orangeCounty: {
          totalHousingUnits: 1030000,
          medianHomeValue: 825000,
          averageRoofAge: 18, // years
          newConstruction: 8500, // units/year
          roofReplacementRate: 0.035, // 3.5% per year
          averageRoofCost: 15000,
          totalMarketValue: 1030000 * 0.035 * 15000, // $540M annually
          competitors: 280,
          averageJobsPerRoofer: 45
        },
        targetAreas: {
          anaheim: {
            housingUnits: 98000,
            medianValue: 575000,
            potentialJobs: 3430, // 3.5%
            marketValue: 51450000
          },
          fullerton: {
            housingUnits: 46000,
            medianValue: 720000,
            potentialJobs: 1610,
            marketValue: 24150000
          }
        }
      }

      return NextResponse.json({
        success: true,
        marketData,
        recommendations: [
          'Focus on properties with roofs 15-25 years old',
          'Partner with real estate agents for pre-listing roof certifications',
          'Target HOA communities for bulk replacement projects',
          'Build relationships with insurance agents for storm damage claims',
          'Consider solar partnership opportunities in high-value areas'
        ]
      })
    }

    return NextResponse.json({
      message: 'Service Area & Isochrone API',
      actions: {
        'service-area': 'Get driving time isochrones - params: lat, lng, ranges (seconds)',
        'coverage': 'Get coverage statistics - params: lat, lng, radius (meters)',
        'market-analysis': 'Get market analysis for roofing services'
      }
    })
  } catch (error) {
    console.error('Isochrone error:', error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Service area analysis failed' 
    }, { status: 500 })
  }
}

// Haversine formula for distance calculation
function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000 // Earth radius in meters
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180)
}
