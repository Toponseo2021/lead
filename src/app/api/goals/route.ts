import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const month = searchParams.get('month')
    const year = searchParams.get('year')
    
    const now = new Date()
    const currentMonth = month ? parseInt(month) : now.getMonth() + 1
    const currentYear = year ? parseInt(year) : now.getFullYear()
    
    const goals = await db.monthlyGoal.findMany({
      where: {
        month: currentMonth,
        year: currentYear
      },
      include: {
        category: true
      }
    })
    return NextResponse.json(goals)
  } catch (error) {
    console.error('Error fetching goals:', error)
    return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const goal = await db.monthlyGoal.create({
      data: {
        categoryId: data.categoryId,
        month: data.month,
        year: data.year,
        contactGoal: data.contactGoal,
        partnershipGoal: data.partnershipGoal
      },
      include: {
        category: true
      }
    })
    return NextResponse.json(goal)
  } catch (error) {
    console.error('Error creating goal:', error)
    return NextResponse.json({ error: 'Failed to create goal' }, { status: 500 })
  }
}
