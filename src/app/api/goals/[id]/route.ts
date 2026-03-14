import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await request.json()
    const goal = await db.monthlyGoal.update({
      where: { id },
      data: {
        contactsMade: data.contactsMade,
        partnershipsWon: data.partnershipsWon
      },
      include: {
        category: true
      }
    })
    return NextResponse.json(goal)
  } catch (error) {
    console.error('Error updating goal:', error)
    return NextResponse.json({ error: 'Failed to update goal' }, { status: 500 })
  }
}
