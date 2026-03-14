import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const now = new Date()
    const currentMonth = now.getMonth() + 1
    const currentYear = now.getFullYear()

    // Get all categories with lead counts
    const categories = await db.leadCategory.findMany({
      include: {
        _count: {
          select: { leads: true }
        },
        leads: {
          select: { status: true }
        }
      },
      orderBy: [{ priority: 'asc' }, { name: 'asc' }]
    })

    // Get monthly goals with progress
    const monthlyGoals = await db.monthlyGoal.findMany({
      where: {
        month: currentMonth,
        year: currentYear
      },
      include: {
        category: true
      }
    })

    // Get total leads count
    const totalLeads = await db.lead.count()

    // Get leads by status
    const leadsByStatus = await db.lead.groupBy({
      by: ['status'],
      _count: {
        id: true
      }
    })

    // Get recent leads
    const recentLeads = await db.lead.findMany({
      take: 5,
      include: {
        category: true,
        location: true
      },
      orderBy: { createdAt: 'desc' }
    })

    // Get locations count
    const totalLocations = await db.targetLocation.count()

    // Get templates count
    const totalTemplates = await db.emailTemplate.count()

    // Calculate stats by category
    const categoryStats = categories.map(cat => {
      const statusCounts = cat.leads.reduce((acc, lead) => {
        acc[lead.status] = (acc[lead.status] || 0) + 1
        return acc
      }, {} as Record<string, number>)
      
      return {
        id: cat.id,
        name: cat.name,
        priority: cat.priority,
        color: cat.color,
        totalLeads: cat._count.leads,
        statusCounts
      }
    })

    return NextResponse.json({
      totalLeads,
      leadsByStatus,
      recentLeads,
      totalLocations,
      totalTemplates,
      categoryStats,
      monthlyGoals,
      currentMonth,
      currentYear
    })
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 })
  }
}
