import { NextRequest, NextResponse } from 'next/server'
import { ApifyClient } from 'apify-client'

const APIFY_TOKEN = process.env.APIFY_API_TOKEN

// Available Apify actors for real estate data
const ACTORS = {
  zillow_search: 'maxcopell/zillow-scraper',
  zillow_agents: 'sovereigntaylor/zillow-agent-scraper',
  realtor_properties: 'epctex/realtor-scraper',
  realtor_agents: 'dhrumil/realtor-agents-scraper'
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  
  if (!APIFY_TOKEN) {
    return NextResponse.json({ error: 'Apify API token not configured' }, { status: 500 })
  }

  const client = new ApifyClient({ token: APIFY_TOKEN })

  try {
    // Get available actors
    if (action === 'actors') {
      return NextResponse.json({
        actors: Object.entries(ACTORS).map(([key, id]) => ({
          id: key,
          actorId: id,
          name: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
        }))
      })
    }

    // Get actor info
    if (action === 'actor-info') {
      const actorId = searchParams.get('actorId')
      if (!actorId) {
        return NextResponse.json({ error: 'actorId required' }, { status: 400 })
      }
      
      const actor = await client.actor(ACTORS[actorId as keyof typeof ACTORS] || actorId).get()
      return NextResponse.json({ actor })
    }

    // Get run status and results
    if (action === 'run-status') {
      const runId = searchParams.get('runId')
      const actorId = searchParams.get('actorId')
      
      if (!runId || !actorId) {
        return NextResponse.json({ error: 'runId and actorId required' }, { status: 400 })
      }
      
      const actorKey = actorId as keyof typeof ACTORS
      const actorToUse = ACTORS[actorKey] || actorId
      
      const run = await client.actor(actorToUse).run(runId).get()
      const dataset = await client.dataset(run.defaultDatasetId).listItems()
      
      return NextResponse.json({
        run: {
          id: run.id,
          status: run.status,
          startedAt: run.startedAt,
          finishedAt: run.finishedAt
        },
        items: dataset.items,
        total: dataset.total
      })
    }

    // Get running tasks
    if (action === 'runs') {
      const runs = []
      for (const [key, actorId] of Object.entries(ACTORS)) {
        try {
          const actorRuns = await client.actor(actorId).runs().list({ limit: 5 })
          for (const run of actorRuns.items) {
            runs.push({
              id: run.id,
              actorId: key,
              status: run.status,
              startedAt: run.startedAt,
              finishedAt: run.finishedAt
            })
          }
        } catch {
          // Skip if no access to this actor
        }
      }
      return NextResponse.json({ runs })
    }

    return NextResponse.json({ 
      message: 'Apify integration ready',
      actions: ['actors', 'actor-info', 'runs', 'run-status', 'scrape']
    })
  } catch (error: unknown) {
    console.error('Apify error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Apify API error'
    return NextResponse.json({ 
      error: errorMessage 
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!APIFY_TOKEN) {
    return NextResponse.json({ error: 'Apify API token not configured' }, { status: 500 })
  }

  const client = new ApifyClient({ token: APIFY_TOKEN })

  try {
    const body = await request.json()
    const { 
      actorId, 
      input: actorInput,
      location,
      scrapeType 
    } = body

    // Handle different scrape types
    if (scrapeType === 'realtor-agents') {
      // Scrape real estate agents from Realtor.com
      const run = await client.actor(ACTORS.realtor_agents).start({
        location: location || 'Anaheim, CA',
        ...actorInput
      })

      return NextResponse.json({
        success: true,
        runId: run.id,
        actorId: 'realtor_agents',
        status: run.status,
        datasetId: run.defaultDatasetId,
        message: 'Scraping started. Use GET with action=run-status to check results.'
      })
    }

    if (scrapeType === 'zillow-agents') {
      // Scrape real estate agents from Zillow
      const run = await client.actor(ACTORS.zillow_agents).start({
        search: location || 'Anaheim, CA',
        ...actorInput
      })

      return NextResponse.json({
        success: true,
        runId: run.id,
        actorId: 'zillow_agents',
        status: run.status,
        datasetId: run.defaultDatasetId,
        message: 'Scraping started. Use GET with action=run-status to check results.'
      })
    }

    if (scrapeType === 'zillow-properties') {
      // Scrape properties from Zillow
      const run = await client.actor(ACTORS.zillow_search).start({
        searchQuery: location || 'Anaheim, CA',
        status: 'forSale',
        ...actorInput
      })

      return NextResponse.json({
        success: true,
        runId: run.id,
        actorId: 'zillow_search',
        status: run.status,
        datasetId: run.defaultDatasetId,
        message: 'Property scraping started. Use GET with action=run-status to check results.'
      })
    }

    if (scrapeType === 'realtor-properties') {
      // Scrape properties from Realtor.com
      const run = await client.actor(ACTORS.realtor_properties).start({
        location: location || 'Anaheim, CA',
        ...actorInput
      })

      return NextResponse.json({
        success: true,
        runId: run.id,
        actorId: 'realtor_properties',
        status: run.status,
        datasetId: run.defaultDatasetId,
        message: 'Property scraping started. Use GET with action=run-status to check results.'
      })
    }

    // Generic actor run
    if (actorId) {
      const actorToRun = ACTORS[actorId as keyof typeof ACTORS] || actorId
      const run = await client.actor(actorToRun).start(actorInput)

      return NextResponse.json({
        success: true,
        runId: run.id,
        status: run.status,
        datasetId: run.defaultDatasetId,
        message: 'Actor started successfully'
      })
    }

    return NextResponse.json({ error: 'Specify scrapeType or actorId' }, { status: 400 })
  } catch (error: unknown) {
    console.error('Apify scrape error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to start scraping'
    return NextResponse.json({ 
      error: errorMessage 
    }, { status: 500 })
  }
}
