import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')
    const status = searchParams.get('status')
    const locationId = searchParams.get('locationId')
    
    const leads = await db.lead.findMany({
      where: {
        ...(categoryId && { categoryId }),
        ...(status && { status: status as any }),
        ...(locationId && { locationId })
      },
      include: {
        category: true,
        location: true,
        _count: {
          select: { emails: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(leads)
  } catch (error) {
    console.error('Error fetching leads:', error)
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const lead = await db.lead.create({
      data: {
        businessName: data.businessName,
        contactName: data.contactName,
        email: data.email,
        phone: data.phone,
        address: data.address,
        website: data.website,
        notes: data.notes,
        score: data.score || 0,
        status: data.status || 'PENDING',
        categoryId: data.categoryId,
        locationId: data.locationId
      },
      include: {
        category: true,
        location: true
      }
    })
    return NextResponse.json(lead)
  } catch (error) {
    console.error('Error creating lead:', error)
    return NextResponse.json({ error: 'Failed to create lead' }, { status: 500 })
  }
}
