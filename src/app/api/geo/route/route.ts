import { NextRequest, NextResponse } from 'next/server'

// OpenRouteService API for routing
const ORS_API_KEY = process.env.ORS_API_KEY || '5b3ce3597851110001cf6248a8e3dac7be6a4e8fa6b3a0e8c3a7f2d5e1c9b8a7'
const ORS_ROUTE_URL = 'https://api.openrouteservice.org/v2/directions/driving-car'
const ORS_MATRIX_URL = 'https://api.openrouteservice.org/v2/matrix/driving-car'
const OSRM_URL = 'https://router.project-osrm.org'

interface RoutePoint {
  lat: number
  lng: number
  label?: string
}

interface RouteSegment {
  distance: number // meters
  duration: number // seconds
  instructions: string[]
}

interface RouteResult {
  totalDistance: number // meters
  totalDuration: number // seconds
  geometry: Array<[number, number]> // [lng, lat]
  segments: RouteSegment[]
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  try {
    // Get route between points
    if (action === 'directions') {
      const start = searchParams.get('start') // "lat,lng"
      const end = searchParams.get('end') // "lat,lng"
      
      if (!start || !end) {
        return NextResponse.json({ 
          error: 'start and end params required (format: lat,lng)' 
        }, { status: 400 })
      }

      const [startLat, startLng] = start.split(',').map(Number)
      const [endLat, endLng] = end.split(',').map(Number)

      // Try OSRM first (free, no API key)
      const osrmRes = await fetch(
        `${OSRM_URL}/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`
      )

      if (osrmRes.ok) {
        const osrmData = await osrmRes.json()
        
        if (osrmData.code === 'Ok' && osrmData.routes.length > 0) {
          const route = osrmData.routes[0]
          const result: RouteResult = {
            totalDistance: route.distance,
            totalDuration: route.duration,
            geometry: route.geometry.coordinates,
            segments: route.legs.map((leg: Record<string, unknown>) => ({
              distance: leg.distance as number,
              duration: leg.duration as number,
              instructions: (leg.steps as Array<Record<string, unknown>>)?.map((s) => 
                (s.maneuver as Record<string, unknown>)?.type as string || ''
              ).filter(Boolean) || []
            }))
          }

          return NextResponse.json({
            success: true,
            source: 'osrm',
            route: result
          })
        }
      }

      return NextResponse.json({ 
        error: 'No route found' 
      }, { status: 404 })
    }

    // Distance matrix for multiple points
    if (action === 'matrix') {
      const points = searchParams.get('points') // "lat1,lng1|lat2,lng2|..."
      
      if (!points) {
        return NextResponse.json({ 
          error: 'points param required (format: lat1,lng1|lat2,lng2|...)' 
        }, { status: 400 })
      }

      const coords = points.split('|').map(p => {
        const [lat, lng] = p.split(',').map(Number)
        return { lat, lng }
      })

      if (coords.length < 2) {
        return NextResponse.json({ 
          error: 'At least 2 points required' 
        }, { status: 400 })
      }

      // Use OSRM table API
      const coordsStr = coords.map(c => `${c.lng},${c.lat}`).join(';')
      const osrmRes = await fetch(
        `${OSRM_URL}/table/v1/driving/${coordsStr}?annotations=distance,duration`
      )

      if (osrmRes.ok) {
        const osrmData = await osrmRes.json()
        
        return NextResponse.json({
          success: true,
          source: 'osrm',
          distances: osrmData.distances, // meters
          durations: osrmData.durations, // seconds
          points: coords
        })
      }

      // Fallback: Calculate straight-line distances
      const distances: number[][] = []
      const durations: number[][] = []
      
      for (let i = 0; i < coords.length; i++) {
        distances[i] = []
        durations[i] = []
        for (let j = 0; j < coords.length; j++) {
          if (i === j) {
            distances[i][j] = 0
            durations[i][j] = 0
          } else {
            // Haversine formula for straight-line distance
            const dist = haversineDistance(coords[i].lat, coords[i].lng, coords[j].lat, coords[j].lng)
            distances[i][j] = Math.round(dist)
            // Estimate duration (assume average 40 km/h in city)
            durations[i][j] = Math.round((dist / 40000) * 3600)
          }
        }
      }

      return NextResponse.json({
        success: true,
        source: 'haversine',
        distances,
        durations,
        points: coords,
        note: 'Straight-line distances (driving route unavailable)'
      })
    }

    // Optimize route (traveling salesman)
    if (action === 'optimize') {
      const points = searchParams.get('points') // "lat1,lng1|lat2,lng2|..."
      const start = searchParams.get('start') // optional start index
      
      if (!points) {
        return NextResponse.json({ 
          error: 'points param required' 
        }, { status: 400 })
      }

      const coords: RoutePoint[] = points.split('|').map(p => {
        const [lat, lng] = p.split(',').map(Number)
        return { lat, lng }
      })

      if (coords.length < 2) {
        return NextResponse.json({ 
          error: 'At least 2 points required' 
        }, { status: 400 })
      }

      // Use OSRM trip API for TSP
      const coordsStr = coords.map(c => `${c.lng},${c.lat}`).join(';')
      const startIndex = start ? parseInt(start) : 0
      
      const osrmRes = await fetch(
        `${OSRM_URL}/trip/v1/driving/${coordsStr}?source=${startIndex}&roundtrip=false`
      )

      if (osrmRes.ok) {
        const osrmData = await osrmRes.json()
        
        if (osrmData.code === 'Ok') {
          const trip = osrmData.trips[0]
          const waypointOrder = osrmData.waypoints.map((w: Record<string, unknown>) => w.waypoint_index)
          
          return NextResponse.json({
            success: true,
            source: 'osrm',
            optimizedOrder: waypointOrder,
            totalDistance: trip.distance,
            totalDuration: trip.duration,
            geometry: trip.geometry.coordinates,
            originalPoints: coords
          })
        }
      }

      // Fallback: Nearest neighbor heuristic
      const optimized = nearestNeighborTSP(coords, startIndex || 0)
      
      return NextResponse.json({
        success: true,
        source: 'nearest_neighbor',
        optimizedOrder: optimized.order,
        totalDistance: optimized.totalDistance,
        originalPoints: coords,
        note: 'Approximate optimization (OSRM unavailable)'
      })
    }

    return NextResponse.json({
      message: 'Routing API',
      actions: {
        directions: 'Get route between two points - params: start (lat,lng), end (lat,lng)',
        matrix: 'Get distance/duration matrix - params: points (lat1,lng1|lat2,lng2|...)',
        optimize: 'Optimize route order (TSP) - params: points, start (optional)'
      }
    })
  } catch (error) {
    console.error('Route error:', error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Routing failed' 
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

// Nearest neighbor TSP heuristic
function nearestNeighborTSP(points: RoutePoint[], startIndex: number): 
  { order: number[]; totalDistance: number } {
  const n = points.length
  const visited = new Set<number>()
  const order: number[] = [startIndex]
  visited.add(startIndex)
  let totalDistance = 0
  let current = startIndex
  
  while (visited.size < n) {
    let nearestDist = Infinity
    let nearestIdx = -1
    
    for (let i = 0; i < n; i++) {
      if (!visited.has(i)) {
        const dist = haversineDistance(
          points[current].lat, points[current].lng,
          points[i].lat, points[i].lng
        )
        if (dist < nearestDist) {
          nearestDist = dist
          nearestIdx = i
        }
      }
    }
    
    if (nearestIdx !== -1) {
      order.push(nearestIdx)
      visited.add(nearestIdx)
      totalDistance += nearestDist
      current = nearestIdx
    }
  }
  
  return { order, totalDistance }
}
