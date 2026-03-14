import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import ZAI from 'z-ai-web-dev-sdk'

// OpenRouter API Configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
const OPENROUTER_API_URL = process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1'

// Initialize Z-AI
let zaiInstance: Awaited<ReturnType<typeof ZAI.create>> | null = null

async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create()
  }
  return zaiInstance
}

// OpenRouter Chat Completion
async function openRouterChat(messages: Array<{role: string; content: string}>, model: string = 'anthropic/claude-3-haiku') {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OpenRouter API key not configured')
  }

  const response = await fetch(`${OPENROUTER_API_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://snewroof.com',
      'X-Title': 'SNew Roof Lead Generation'
    },
    body: JSON.stringify({
      model,
      messages
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenRouter API error: ${error}`)
  }

  return response.json()
}

// AI Lead Analysis
async function analyzeLead(leadData: {
  businessName: string
  category: string
  location: string
  website?: string
  notes?: string
}) {
  const messages = [
    {
      role: 'system',
      content: `You are an expert lead analyst for SNew Roof, a roofing company in Orange County, CA.
      Analyze leads and provide:
      1. A quality score (0-100)
      2. Potential partnership value (HIGH/MEDIUM/LOW)
      3. Recommended approach strategy
      4. Key talking points for outreach
      
      Respond in JSON format:
      {
        "score": number,
        "value": "HIGH" | "MEDIUM" | "LOW",
        "strategy": "string",
        "talkingPoints": ["string"]
      }`
    },
    {
      role: 'user',
      content: `Analyze this lead:
      Business: ${leadData.businessName}
      Category: ${leadData.category}
      Location: ${leadData.location}
      Website: ${leadData.website || 'Not provided'}
      Notes: ${leadData.notes || 'None'}`
    }
  ]

  try {
    const result = await openRouterChat(messages)
    const content = result.choices[0]?.message?.content
    
    // Parse JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    
    return {
      score: 50,
      value: 'MEDIUM',
      strategy: 'Standard outreach approach',
      talkingPoints: ['Roofing partnership opportunities']
    }
  } catch (error) {
    console.error('Lead analysis error:', error)
    return {
      score: 50,
      value: 'MEDIUM',
      strategy: 'Standard outreach approach',
      talkingPoints: ['Roofing partnership opportunities']
    }
  }
}

// Generate Outreach Email
async function generateOutreachEmail(leadData: {
  businessName: string
  contactName?: string
  category: string
  score: number
  talkingPoints?: string[]
}) {
  const messages = [
    {
      role: 'system',
      content: `You are a professional email writer for SNew Roof (snewroof.com), a roofing company in Orange County, CA.
      Write personalized, professional outreach emails for partnership opportunities.
      Keep emails concise, professional, and focused on mutual benefit.
      Include a clear call to action.`
    },
    {
      role: 'user',
      content: `Write a partnership outreach email for:
      Business: ${leadData.businessName}
      Contact: ${leadData.contactName || 'Business Owner'}
      Category: ${leadData.category}
      Lead Score: ${leadData.score}
      Key Points: ${leadData.talkingPoints?.join(', ') || 'Roofing referral partnership'}
      
      Focus on how this partnership can benefit both parties.`
    }
  ]

  try {
    const result = await openRouterChat(messages, 'anthropic/claude-3-haiku')
    return {
      subject: `Partnership Opportunity with SNew Roof - ${leadData.businessName}`,
      body: result.choices[0]?.message?.content
    }
  } catch (error) {
    console.error('Email generation error:', error)
    return {
      subject: `Partnership Opportunity - SNew Roof`,
      body: `Dear ${leadData.contactName || 'Business Owner'},\n\nI hope this email finds you well. I'm reaching out from SNew Roof to explore a potential partnership opportunity.\n\nWe specialize in professional roofing services in Orange County and would love to discuss how we can work together.\n\nBest regards,\nSNew Roof Team`
    }
  }
}

// Smart Lead Search using Z-AI Web Search + OpenRouter Analysis
async function smartLeadSearch(query: string, location: string, category: string) {
  const zai = await getZAI()
  
  // Step 1: Use Z-AI Web Search to find leads
  const searchQuery = `${query} in ${location} contact phone email`
  
  try {
    const searchResults = await zai.functions.invoke('web_search', {
      query: searchQuery,
      num: 15
    })

    if (!Array.isArray(searchResults)) {
      return []
    }

    // Step 2: Process results with OpenRouter for enrichment
    const leads = []
    
    for (const result of searchResults.slice(0, 10)) {
      const businessName = result.name?.split(' - ')[0] || result.name || 'Unknown'
      
      // Use OpenRouter for quick analysis
      const analysis = await analyzeLead({
        businessName,
        category,
        location,
        website: result.url,
        notes: result.snippet
      })

      leads.push({
        businessName,
        website: result.url,
        snippet: result.snippet,
        score: analysis.score,
        value: analysis.value,
        strategy: analysis.strategy,
        talkingPoints: analysis.talkingPoints,
        source: 'ai_search'
      })
    }

    // Sort by score
    return leads.sort((a, b) => b.score - a.score)
  } catch (error) {
    console.error('Smart search error:', error)
    return []
  }
}

// AI-Powered Market Analysis
async function generateMarketAnalysis(location: string, category: string) {
  const messages = [
    {
      role: 'system',
      content: `You are a market analysis expert for the roofing industry in Orange County, CA.
      Provide actionable insights including:
      1. Market size estimation
      2. Competition level
      3. Growth opportunities
      4. Recommended targeting strategy
      5. Seasonal considerations`
    },
    {
      role: 'user',
      content: `Analyze the market for ${category} in ${location}:
      - What is the potential market size?
      - How competitive is this segment?
      - What are the best strategies to capture leads?
      - Any seasonal factors to consider?`
    }
  ]

  try {
    const result = await openRouterChat(messages, 'anthropic/claude-3-haiku')
    return {
      analysis: result.choices[0]?.message?.content,
      generatedAt: new Date().toISOString()
    }
  } catch (error) {
    console.error('Market analysis error:', error)
    return {
      analysis: 'Market analysis unavailable at this time.',
      generatedAt: new Date().toISOString()
    }
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  try {
    if (action === 'status') {
      return NextResponse.json({
        openRouter: OPENROUTER_API_KEY ? 'configured' : 'not_configured',
        zai: 'available',
        features: [
          'lead_analysis',
          'email_generation',
          'smart_search',
          'market_analysis',
          'lead_scoring'
        ]
      })
    }

    if (action === 'models') {
      return NextResponse.json({
        models: [
          { id: 'anthropic/claude-3-haiku', name: 'Claude 3 Haiku (Fast)', type: 'chat' },
          { id: 'anthropic/claude-3-sonnet', name: 'Claude 3 Sonnet (Balanced)', type: 'chat' },
          { id: 'openai/gpt-4-turbo', name: 'GPT-4 Turbo', type: 'chat' },
          { id: 'meta-llama/llama-3-70b-instruct', name: 'Llama 3 70B', type: 'chat' }
        ]
      })
    }

    return NextResponse.json({
      name: 'SNew Roof AI Assistant',
      version: '1.0.0',
      powered_by: ['OpenRouter API', 'Z-AI SDK'],
      endpoints: {
        'GET /api/ai?action=status': 'Check API status',
        'GET /api/ai?action=models': 'List available AI models',
        'POST /api/ai': 'AI operations (analyze, generate_email, smart_search, market_analysis)'
      }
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
    const { action, data } = body

    switch (action) {
      case 'analyze':
        const analysis = await analyzeLead(data)
        return NextResponse.json({ success: true, analysis })

      case 'generate_email':
        const email = await generateOutreachEmail(data)
        return NextResponse.json({ success: true, email })

      case 'smart_search':
        const leads = await smartLeadSearch(data.query, data.location, data.category)
        return NextResponse.json({ success: true, leads, total: leads.length })

      case 'market_analysis':
        const market = await generateMarketAnalysis(data.location, data.category)
        return NextResponse.json({ success: true, market })

      case 'chat':
        const chatResult = await openRouterChat(data.messages, data.model || 'anthropic/claude-3-haiku')
        return NextResponse.json({ success: true, response: chatResult })

      default:
        return NextResponse.json({ 
          error: 'Invalid action. Use: analyze, generate_email, smart_search, market_analysis, or chat' 
        }, { status: 400 })
    }
  } catch (error) {
    console.error('AI API error:', error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'AI operation failed' 
    }, { status: 500 })
  }
}
