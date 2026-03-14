import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

// Initialize Z-AI
let zaiInstance: Awaited<ReturnType<typeof ZAI.create>> | null = null

async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create()
  }
  return zaiInstance
}

// Apify API configuration
const APIFY_API_BASE = 'https://api.apify.com/v2'
const APIFY_TOKEN = process.env.APIFY_API_TOKEN || ''

// Source types for Actor versions
type SourceType = 'GIT_REPO' | 'SOURCE_FILES' | 'GITHUB_GIST' | 'TARBALL' | 'COMPRESSED_FILE'

interface ActorVersionConfig {
  versionNumber: string
  sourceType: SourceType
  gitRepoUrl?: string
  gitBranch?: string
  sourceFiles?: Array<{ name: string; folder?: string; content: string }>
  tarballUrl?: string
  buildTag?: string
}

interface ActorVersionResponse {
  id: string
  userId: string
  actorId: string
  versionNumber: string
  sourceType: SourceType
  gitRepoUrl?: string
  gitBranch?: string
  buildTag?: string
  createdAt: string
}

// Create Actor Version via Apify API
async function createActorVersion(
  actorId: string,
  config: ActorVersionConfig
): Promise<{ success: boolean; data?: ActorVersionResponse; error?: string }> {
  try {
    const response = await fetch(`${APIFY_API_BASE}/acts/${actorId}/versions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${APIFY_TOKEN}`
      },
      body: JSON.stringify(config)
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return {
        success: false,
        error: errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`
      }
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    }
  }
}

// List Actor Versions
async function listActorVersions(actorId: string): Promise<{ success: boolean; data?: ActorVersionResponse[]; error?: string }> {
  try {
    const response = await fetch(`${APIFY_API_BASE}/acts/${actorId}/versions`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${APIFY_TOKEN}`
      }
    })

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`
      }
    }

    const data = await response.json()
    return { success: true, data: data.data?.items || [] }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    }
  }
}

// Get Actor Details
async function getActorDetails(actorId: string): Promise<{ success: boolean; data?: Record<string, unknown>; error?: string }> {
  try {
    const response = await fetch(`${APIFY_API_BASE}/acts/${actorId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${APIFY_TOKEN}`
      }
    })

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`
      }
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    }
  }
}

// AI-powered version recommendation
async function getAIVersionRecommendation(
  currentVersions: ActorVersionResponse[],
  changeDescription: string
): Promise<{ recommendedVersion: string; reasoning: string }> {
  const zai = await getZAI()

  const completion = await zai.chat.completions.create({
    messages: [
      {
        role: 'assistant',
        content: `You are a software versioning expert. Analyze the current versions and the described changes to recommend the next version number following semantic versioning.

Rules:
- Major version (X.0): Breaking changes that require user migration
- Minor version (0.X): New features, backwards compatible
- Patch version (0.0.X): Bug fixes, minor improvements

Return ONLY a JSON object: { "recommendedVersion": "X.Y.Z", "reasoning": "explanation" }`
      },
      {
        role: 'user',
        content: `Current versions: ${JSON.stringify(currentVersions.map(v => v.versionNumber))}
        
Change description: ${changeDescription}

Recommend the next version number.`
      }
    ],
    thinking: { type: 'disabled' }
  })

  try {
    const response = completion.choices[0]?.message?.content || '{}'
    return JSON.parse(response.match(/\{.*\}/s)?.[0] || '{"recommendedVersion":"0.1","reasoning":"Default recommendation"}')
  } catch {
    return { recommendedVersion: '0.1', reasoning: 'Could not parse AI response, using default' }
  }
}

// AI-powered source code generation for Actor
async function generateActorCode(
  actorType: string,
  description: string
): Promise<{ mainJs: string; packageJson: string; inputSchema: string }> {
  const zai = await getZAI()

  const completion = await zai.chat.completions.create({
    messages: [
      {
        role: 'assistant',
        content: `You are an expert Apify Actor developer. Generate production-ready code for Apify Actors.

Generate the following files for an Apify Actor:
1. main.js - The main Actor code using Apify SDK v3
2. package.json - Dependencies and scripts
3. INPUT_SCHEMA.json - Input schema for the Actor

Return ONLY a JSON object: { "mainJs": "...", "packageJson": "...", "inputSchema": "..." }`
      },
      {
        role: 'user',
        content: `Actor Type: ${actorType}
Description: ${description}

Generate the Actor code.`
      }
    ],
    thinking: { type: 'disabled' }
  })

  try {
    const response = completion.choices[0]?.message?.content || '{}'
    return JSON.parse(response.match(/\{[\s\S]*\}/s)?.[0] || '{}')
  } catch {
    return {
      mainJs: '// Generated Actor code\nconst { Actor } = require("apify");\n\nActor.main(async () => {\n  const input = await Actor.getInput();\n  console.log("Hello from Actor!");\n  await Actor.pushData({ result: "success" });\n});',
      packageJson: '{\n  "name": "my-actor",\n  "version": "1.0.0",\n  "dependencies": {\n    "apify": "^3.0.0"\n  }\n}',
      inputSchema: '{\n  "title": "Actor Input",\n  "type": "object",\n  "properties": {}\n}'
    }
  }
}

// GET - List versions or get actor details
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const actorId = searchParams.get('actorId')

  if (!actorId) {
    return NextResponse.json({
      message: 'Apify Actor Version Management API',
      actions: ['list', 'details', 'recommend'],
      sourceTypes: ['GIT_REPO', 'SOURCE_FILES', 'GITHUB_GIST', 'TARBALL', 'COMPRESSED_FILE'],
      usage: 'GET with ?action=list&actorId=X or POST with action in body'
    })
  }

  try {
    if (action === 'list') {
      const result = await listActorVersions(actorId)
      return NextResponse.json(result)
    }

    if (action === 'details') {
      const result = await getActorDetails(actorId)
      return NextResponse.json(result)
    }

    return NextResponse.json({ error: 'Invalid action. Use: list, details' }, { status: 400 })
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'API error'
    }, { status: 500 })
  }
}

// POST - Create version or AI operations
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, actorId, config, changeDescription, actorType, description } = body

    // Create new Actor version
    if (action === 'create') {
      if (!actorId || !config) {
        return NextResponse.json({
          error: 'Missing actorId or config'
        }, { status: 400 })
      }

      const result = await createActorVersion(actorId, config)
      return NextResponse.json(result)
    }

    // AI-powered version recommendation
    if (action === 'recommend-version') {
      if (!actorId || !changeDescription) {
        return NextResponse.json({
          error: 'Missing actorId or changeDescription'
        }, { status: 400 })
      }

      const versionsResult = await listActorVersions(actorId)
      if (!versionsResult.success) {
        return NextResponse.json({
          error: versionsResult.error
        }, { status: 500 })
      }

      const recommendation = await getAIVersionRecommendation(
        versionsResult.data || [],
        changeDescription
      )

      return NextResponse.json({
        success: true,
        recommendation
      })
    }

    // AI-powered code generation
    if (action === 'generate-code') {
      if (!actorType || !description) {
        return NextResponse.json({
          error: 'Missing actorType or description'
        }, { status: 400 })
      }

      const code = await generateActorCode(actorType, description)

      return NextResponse.json({
        success: true,
        code
      })
    }

    return NextResponse.json({ error: 'Invalid action. Use: create, recommend-version, generate-code' }, { status: 400 })
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Request failed'
    }, { status: 500 })
  }
}
