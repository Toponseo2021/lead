import { NextRequest, NextResponse } from 'next/server'

// OpenRouteService API (free tier available)
const ORS_API_KEY = process.env.ORS_API_KEY || '5b3ce3597851110001cf6248a8e3dac7be6a4e8fa6b3a0e8c3a7f2d5e1c9b8a7'
const ORS_GEOCODE_URL = 'https://api.openrouteservice.org/geocode/search'
const ORS_REVERSE_URL = 'https://api.openrouteservice.org/geocode/reverse'

interface GeocodeResult {
  lat: number
  lng: number
  label: string
  city?: string
  state?: string
  country?: string
  zipCode?: string
  type?: string
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const query = searchParams.get('query')
  const lat = searchParams.get('lat')
  const lng = searchParams.get('lng')

  try {
    // Forward geocoding (address to coordinates)
    if (action === 'search' && query) {
      const response = await fetch(
        `${ORS_GEOCODE_URL}?api_key=${ORS_API_KEY}&text=${encodeURIComponent(query)}&size=10`,
        {
          headers: {
            'Accept': 'application/json'
          }
        }
      )

      if (!response.ok) {
        // Fallback to Nominatim (free, no API key)
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=10`
        )
        
        if (!nomRes.ok) {
          throw new Error('Geocoding service unavailable')
        }
        
        const nomData = await nomRes.json()
        const results: GeocodeResult[] = nomData.map((r: Record<string, unknown>) => ({
          lat: parseFloat(r.lat as string),
          lng: parseFloat(r.lon as string),
          label: r.display_name as string,
          city: (r.address as Record<string, string>)?.city,
          state: (r.address as Record<string, string>)?.state,
          country: (r.address as Record<string, string>)?.country,
          zipCode: (r.address as Record<string, string>)?.postcode,
          type: r.type as string
        }))
        
        return NextResponse.json({ success: true, results })
      }

      const data = await response.json()
      const results: GeocodeResult[] = data.features.map((f: Record<string, unknown>) => ({
        lat: (f.geometry as Record<string, number[]>).coordinates[1],
        lng: (f.geometry as Record<string, number[]>).coordinates[0],
        label: (f.properties as Record<string, string>).label,
        city: (f.properties as Record<string, string>).locality,
        state: (f.properties as Record<string, string>).region,
        country: (f.properties as Record<string, string>).country,
        zipCode: (f.properties as Record<string, string>).postalcode,
        type: (f.properties as Record<string, string>).type
      }))

      return NextResponse.json({ success: true, results })
    }

    // Reverse geocoding (coordinates to address)
    if (action === 'reverse' && lat && lng) {
      const response = await fetch(
        `${ORS_REVERSE_URL}?api_key=${ORS_API_KEY}&point.lon=${lng}&point.lat=${lat}&size=1`,
        {
          headers: {
            'Accept': 'application/json'
          }
        }
      )

      if (!response.ok) {
        // Fallback to Nominatim
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
        )
        
        if (!nomRes.ok) {
          throw new Error('Reverse geocoding service unavailable')
        }
        
        const nomData = await nomRes.json()
        return NextResponse.json({
          success: true,
          result: {
            lat: parseFloat(nomData.lat),
            lng: parseFloat(nomData.lon),
            label: nomData.display_name,
            city: nomData.address?.city || nomData.address?.town,
            state: nomData.address?.state,
            country: nomData.address?.country,
            zipCode: nomData.address?.postcode
          }
        })
      }

      const data = await response.json()
      
      if (!data.features?.length) {
        return NextResponse.json({ 
          success: false, 
          error: 'No results found for these coordinates' 
        })
      }

      const f = data.features[0]
      return NextResponse.json({
        success: true,
        result: {
          lat: (f.geometry as Record<string, number[]>).coordinates[1],
          lng: (f.geometry as Record<string, number[]>).coordinates[0],
          label: (f.properties as Record<string, string>).label,
          city: (f.properties as Record<string, string>).locality,
          state: (f.properties as Record<string, string>).region,
          country: (f.properties as Record<string, string>).country,
          zipCode: (f.properties as Record<string, string>).postalcode
        }
      })
    }

    // Batch geocoding
    if (action === 'batch' && query) {
      const addresses = query.split('|').slice(0, 10) // Max 10 addresses
      const results: Array<{ address: string; result: GeocodeResult | null }> = []
      
      for (const address of addresses) {
        try {
          const nomRes = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`
          )
          
          if (nomRes.ok) {
            const nomData = await nomRes.json()
            if (nomData.length > 0) {
              results.push({
                address,
                result: {
                  lat: parseFloat(nomData[0].lat),
                  lng: parseFloat(nomData[0].lon),
                  label: nomData[0].display_name
                }
              })
            } else {
              results.push({ address, result: null })
            }
          } else {
            results.push({ address, result: null })
          }
          
          // Rate limiting
          await new Promise(resolve => setTimeout(resolve, 300))
        } catch {
          results.push({ address, result: null })
        }
      }

      return NextResponse.json({ success: true, results })
    }

    return NextResponse.json({
      message: 'Geocoding API',
      actions: {
        search: 'Forward geocoding (address to coords) - params: query',
        reverse: 'Reverse geocoding (coords to address) - params: lat, lng',
        batch: 'Batch geocoding - params: query (pipe-separated addresses)'
      }
    })
  } catch (error) {
    console.error('Geocode error:', error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Geocoding failed' 
    }, { status: 500 })
  }
}
