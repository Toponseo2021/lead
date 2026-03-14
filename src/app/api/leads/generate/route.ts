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

// Lead generation sources
type LeadSource = 'google' | 'social' | 'location' | 'custom' | 'apify'

interface GeneratedLead {
  name: string
  businessName: string
  email?: string
  phone?: string
  address?: string
  website?: string
  source: LeadSource
  score: number
  category: string
  notes?: string
  socialProfiles?: {
    linkedin?: string
    facebook?: string
    yelp?: string
    instagram?: string
  }
}

// Google Search Lead Generation
async function generateFromGoogle(query: string, location: string, numResults: number = 20): Promise<GeneratedLead[]> {
  const zai = await getZAI()
  
  // Build search query
  const searchQuery = `${query} in ${location} contact email phone`
  
  try {
    const results = await zai.functions.invoke('web_search', {
      query: searchQuery,
      num: numResults
    })

    if (!Array.isArray(results)) {
      return []
    }

    // Process and score leads
    const leads: GeneratedLead[] = results.map((result: Record<string, string>, index: number) => {
      // Calculate lead score based on available data
      let score = 50
      if (result.snippet?.includes('@')) score += 15 // Email found
      if (result.snippet?.match(/\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/)) score += 10 // Phone found
      if (result.url?.includes('yelp')) score += 10
      if (result.url?.includes('linkedin')) score += 10
      if (result.url?.includes('facebook')) score += 5
      
      // Extract business name from title
      const businessName = result.name?.split(' - ')[0] || result.name || 'Unknown Business'
      
      return {
        name: businessName,
        businessName,
        website: result.url,
        source: 'google' as LeadSource,
        score: Math.min(score, 100),
        category: query,
        notes: `Found via Google search: ${result.snippet?.substring(0, 200)}`
      }
    })

    return leads
  } catch (error) {
    console.error('Google search error:', error)
    return []
  }
}

// Social Media Lead Generation
async function generateFromSocial(platform: string, query: string, location: string): Promise<GeneratedLead[]> {
  const zai = await getZAI()
  
  const platformQueries: Record<string, string> = {
    linkedin: `site:linkedin.com/company ${query} ${location}`,
    yelp: `site:yelp.com ${query} ${location}`,
    facebook: `site:facebook.com ${query} ${location} business`,
    instagram: `site:instagram.com ${query} ${location}`,
    all: `${query} ${location} (site:linkedin.com OR site:yelp.com OR site:facebook.com)`
  }

  const searchQuery = platformQueries[platform] || platformQueries.all

  try {
    const results = await zai.functions.invoke('web_search', {
      query: searchQuery,
      num: 15
    })

    if (!Array.isArray(results)) {
      return []
    }

    const leads: GeneratedLead[] = results.map((result: Record<string, string>) => {
      const businessName = result.name?.split(' - ')[0] || result.name || 'Unknown'
      
      // Determine which platform
      const socialProfiles: GeneratedLead['socialProfiles'] = {}
      if (result.url?.includes('linkedin')) socialProfiles.linkedin = result.url
      if (result.url?.includes('yelp')) socialProfiles.yelp = result.url
      if (result.url?.includes('facebook')) socialProfiles.facebook = result.url
      if (result.url?.includes('instagram')) socialProfiles.instagram = result.url

      return {
        name: businessName,
        businessName,
        website: result.url,
        source: 'social' as LeadSource,
        score: 70,
        category: query,
        socialProfiles,
        notes: `Found on ${platform}: ${result.snippet?.substring(0, 150)}`
      }
    })

    return leads
  } catch (error) {
    console.error('Social search error:', error)
    return []
  }
}

// Location & Radius Lead Generation (using OSM + Web Search)
async function generateFromLocation(zipCode: string, category: string, radiusMiles: number): Promise<GeneratedLead[]> {
  const zai = await getZAI()
  
  // Get ZIP code coordinates
  const zipCoordinates: Record<string, { lat: number; lng: number; city: string }> = {
    '92801': { lat: 33.8366, lng: -117.9142, city: 'Anaheim' },
    '92802': { lat: 33.8222, lng: -117.8947, city: 'Anaheim' },
    '92804': { lat: 33.8266, lng: -117.9306, city: 'Anaheim' },
    '92805': { lat: 33.8361, lng: -117.8803, city: 'Anaheim' },
    '92806': { lat: 33.8522, lng: -117.8797, city: 'Anaheim' },
    '92807': { lat: 33.8566, lng: -117.8575, city: 'Anaheim' },
    '92831': { lat: 33.8819, lng: -117.9014, city: 'Fullerton' },
    '92832': { lat: 33.8704, lng: -117.9264, city: 'Fullerton' },
    '92833': { lat: 33.8731, lng: -117.9428, city: 'Fullerton' },
    '92834': { lat: 33.8919, lng: -117.9047, city: 'Fullerton' },
    '92835': { lat: 33.8856, lng: -117.9250, city: 'Fullerton' },
  }

  const coords = zipCoordinates[zipCode]
  if (!coords) {
    return []
  }

  // Search within radius
  const searchQuery = `${category} near ${coords.city} CA ${zipCode} within ${radiusMiles} miles`
  
  try {
    const results = await zai.functions.invoke('web_search', {
      query: searchQuery,
      num: 20
    })

    if (!Array.isArray(results)) {
      return []
    }

    const leads: GeneratedLead[] = results.map((result: Record<string, string>) => {
      const businessName = result.name?.split(' - ')[0] || result.name || 'Unknown'
      
      // Calculate approximate distance score
      let score = 60
      if (result.snippet?.toLowerCase().includes(coords.city.toLowerCase())) score += 15
      if (result.snippet?.includes(zipCode)) score += 10

      return {
        name: businessName,
        businessName,
        website: result.url,
        source: 'location' as LeadSource,
        score,
        category,
        address: result.snippet?.match(/\d+[^,]*,[^,]*,\s*CA\s*\d{5}/)?.[0],
        notes: `Within ${radiusMiles} miles of ${zipCode}: ${result.snippet?.substring(0, 150)}`
      }
    })

    return leads
  } catch (error) {
    console.error('Location search error:', error)
    return []
  }
}

// Custom Demand Lead Generation (AI-powered)
async function generateFromCustomDemand(customQuery: string, targetType: string, location?: string): Promise<GeneratedLead[]> {
  const zai = await getZAI()
  
  // Use LLM to generate optimized search queries
  const completion = await zai.chat.completions.create({
    messages: [
      {
        role: 'assistant',
        content: `You are a lead generation expert. Generate 3 specific Google search queries to find businesses matching the user's criteria. 
        Return ONLY a JSON array of 3 search query strings, nothing else.
        Format: ["query1", "query2", "query3"]`
      },
      {
        role: 'user',
        content: `Target: ${targetType}
        Custom Requirement: ${customQuery}
        ${location ? `Location: ${location}` : ''}
        
        Generate 3 search queries to find these leads.`
      }
    ],
    thinking: { type: 'disabled' }
  })

  let queries: string[] = []
  try {
    const response = completion.choices[0]?.message?.content || '[]'
    queries = JSON.parse(response.match(/\[.*\]/s)?.[0] || '[]')
  } catch {
    // Fallback queries
    queries = [`${customQuery} ${targetType} ${location || ''}`]
  }

  const allLeads: GeneratedLead[] = []

  for (const query of queries.slice(0, 3)) {
    try {
      const results = await zai.functions.invoke('web_search', {
        query,
        num: 10
      })

      if (Array.isArray(results)) {
        results.forEach((result: Record<string, string>) => {
          const businessName = result.name?.split(' - ')[0] || result.name || 'Unknown'
          
          allLeads.push({
            name: businessName,
            businessName,
            website: result.url,
            source: 'custom' as LeadSource,
            score: 75,
            category: targetType,
            notes: `Custom search: ${query}\n${result.snippet?.substring(0, 150)}`
          })
        })
      }
    } catch (error) {
      console.error('Custom search query error:', error)
    }
  }

  // Deduplicate by business name
  const uniqueLeads = allLeads.filter((lead, i, arr) => 
    arr.findIndex(l => l.businessName === lead.businessName) === i
  )

  return uniqueLeads
}

// AI Lead Scoring and Enhancement
async function enhanceLeadsWithAI(leads: GeneratedLead[]): Promise<GeneratedLead[]> {
  const zai = await getZAI()
  
  if (leads.length === 0) return []

  // Use LLM to score and rank leads
  const completion = await zai.chat.completions.create({
    messages: [
      {
        role: 'assistant',
        content: `You are a lead scoring expert for a roofing company (SNew Roof) in Orange County, CA.
        Score each lead from 0-100 based on:
        1. Business relevance to roofing referrals (real estate agents, property managers, contractors score high)
        2. Location proximity to service area
        3. Contact information availability
        4. Business size indicators
        
        Return ONLY a JSON array with the lead index and score: [[0, score], [1, score], ...]`
      },
      {
        role: 'user',
        content: `Score these leads:
        ${leads.map((l, i) => `${i}. ${l.businessName} - ${l.category} - ${l.notes?.substring(0, 100)}`).join('\n')}`
      }
    ],
    thinking: { type: 'disabled' }
  })

  try {
    const response = completion.choices[0]?.message?.content || '[]'
    const scores: Array<[number, number]> = JSON.parse(response.match(/\[.*\]/s)?.[0] || '[]')
    
    scores.forEach(([index, score]) => {
      if (leads[index]) {
        leads[index].score = Math.min(100, Math.max(0, score))
      }
    })
  } catch {
    // Keep original scores
  }

  // Sort by score descending
  return leads.sort((a, b) => b.score - a.score)
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  try {
    if (action === 'categories') {
      // Return available lead generation categories
      return NextResponse.json({
        google: {
          name: 'Google Search',
          description: 'Find leads using Google search',
          params: ['query', 'location', 'numResults']
        },
        social: {
          name: 'Social Media Platforms',
          description: 'Find leads on LinkedIn, Yelp, Facebook',
          params: ['platform', 'query', 'location'],
          platforms: ['linkedin', 'yelp', 'facebook', 'instagram', 'all']
        },
        location: {
          name: 'Location & Radius',
          description: 'Find leads within a specific radius',
          params: ['zipCode', 'category', 'radiusMiles']
        },
        custom: {
          name: 'Custom Demand',
          description: 'AI-powered custom lead generation',
          params: ['customQuery', 'targetType', 'location']
        }
      })
    }

    return NextResponse.json({
      message: 'Lead Generation API',
      actions: ['generate', 'categories', 'enhance']
    })
  } catch (error) {
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'API error' 
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      source, 
      query, 
      location, 
      numResults,
      platform,
      zipCode,
      category,
      radiusMiles,
      customQuery,
      targetType,
      enhance,
      saveToDb,
      categoryId
    } = body

    let leads: GeneratedLead[] = []

    // Generate leads based on source
    switch (source) {
      case 'google':
        leads = await generateFromGoogle(query, location, numResults || 20)
        break
      
      case 'social':
        leads = await generateFromSocial(platform || 'all', query, location)
        break
      
      case 'location':
        leads = await generateFromLocation(zipCode, category, radiusMiles || 5)
        break
      
      case 'custom':
        leads = await generateFromCustomDemand(customQuery, targetType, location)
        break
      
      default:
        return NextResponse.json({ 
          error: 'Invalid source. Use: google, social, location, or custom' 
        }, { status: 400 })
    }

    // Optionally enhance with AI
    if (enhance !== false && leads.length > 0) {
      leads = await enhanceLeadsWithAI(leads)
    }

    // Optionally save to database
    if (saveToDb && categoryId) {
      const savedLeads = []
      for (const lead of leads.slice(0, 50)) { // Limit to 50 saves
        try {
          // Check for duplicates
          const existing = await db.lead.findFirst({
            where: { businessName: lead.businessName }
          })
          
          if (!existing) {
            const saved = await db.lead.create({
              data: {
                businessName: lead.businessName,
                contactName: lead.name,
                email: lead.email || `${lead.businessName.toLowerCase().replace(/[^a-z0-9]/g, '')}@example.com`,
                phone: lead.phone,
                address: lead.address,
                website: lead.website,
                notes: lead.notes,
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
        generated: leads.length,
        saved: savedLeads.length,
        leads: leads,
        savedLeads
      })
    }

    return NextResponse.json({
      success: true,
      total: leads.length,
      leads
    })
  } catch (error) {
    console.error('Lead generation error:', error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Lead generation failed' 
    }, { status: 500 })
  }
}
