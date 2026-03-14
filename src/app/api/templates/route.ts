import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')
    
    const templates = await db.emailTemplate.findMany({
      where: categoryId ? { categoryId } : undefined,
      include: {
        category: true
      },
      orderBy: { name: 'asc' }
    })
    return NextResponse.json(templates)
  } catch (error) {
    console.error('Error fetching templates:', error)
    return NextResponse.json({ error: 'Failed to fetch templates' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const template = await db.emailTemplate.create({
      data: {
        name: data.name,
        subject: data.subject,
        body: data.body,
        categoryId: data.categoryId
      },
      include: {
        category: true
      }
    })
    return NextResponse.json(template)
  } catch (error) {
    console.error('Error creating template:', error)
    return NextResponse.json({ error: 'Failed to create template' }, { status: 500 })
  }
}
