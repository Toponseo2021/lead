import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const locations = await db.targetLocation.findMany({
      include: {
        _count: {
          select: { leads: true }
        }
      },
      orderBy: [{ area: 'asc' }, { city: 'asc' }, { zipCode: 'asc' }]
    })
    return NextResponse.json(locations)
  } catch (error) {
    console.error('Error fetching locations:', error)
    return NextResponse.json({ error: 'Failed to fetch locations' }, { status: 500 })
  }
}
