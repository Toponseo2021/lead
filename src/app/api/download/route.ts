import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// S NEW ROOF Branding Configuration
const BRANDING = {
  company: 'S NEW ROOF',
  tagline: 'Professional Roofing Services',
  website: 'https://snewroof.com',
  phone: '(714) 555-ROOF',
  email: 'info@snewroof.com',
  address: 'Orange County & Los Angeles County, CA',
  colors: {
    primary: '#059669', // Emerald
    secondary: '#0D9488', // Teal
    accent: '#F59E0B', // Amber
    text: '#1F2937', // Gray-800
    lightBg: '#F9FAFB' // Gray-50
  }
}

// Professional CSV Header with branding
function createBrandedCSVHeader(type: string): string {
  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
  const time = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
  
  return [
    `# ============================================`,
    `# ${BRANDING.company} - ${type.toUpperCase()} REPORT`,
    `# ============================================`,
    `# Generated: ${date} at ${time}`,
    `# Website: ${BRANDING.website}`,
    `# Contact: ${BRANDING.phone} | ${BRANDING.email}`,
    `# Service Area: ${BRANDING.address}`,
    `# ============================================`,
    `# This report is confidential and intended for`,
    `# authorized S NEW ROOF team members only.`,
    `# ============================================`,
    ``
  ].join('\n')
}

// Professional JSON export with branding
function createBrandedJSONWrapper(type: string, data: unknown[], metadata?: Record<string, unknown>) {
  return {
    _branding: {
      company: BRANDING.company,
      tagline: BRANDING.tagline,
      website: BRANDING.website,
      contact: {
        phone: BRANDING.phone,
        email: BRANDING.email
      },
      serviceArea: BRANDING.address
    },
    _metadata: {
      reportType: type,
      exportedAt: new Date().toISOString(),
      exportedAtFormatted: new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
      }),
      recordCount: Array.isArray(data) ? data.length : 0,
      version: '2.0.0',
      ...metadata
    },
    data
  }
}

// Convert data to CSV format with professional formatting
function toCSV(data: Record<string, unknown>[], headers: string[]): string {
  const csvHeaders = headers.join(',')
  const csvRows = data.map(row => 
    headers.map(header => {
      const value = row[header]
      if (value === null || value === undefined) return ''
      if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
        return `"${value.replace(/"/g, '""')}"`
      }
      return String(value)
    }).join(',')
  )
  return [csvHeaders, ...csvRows].join('\n')
}

// Export leads with enhanced data
async function exportLeadsData(categoryId?: string, status?: string) {
  const where: Record<string, unknown> = {}
  if (categoryId) where.categoryId = categoryId
  if (status) where.status = status

  const leads = await db.lead.findMany({
    where,
    include: {
      category: true,
      location: true,
      _count: { select: { emails: true } }
    },
    orderBy: { createdAt: 'desc' }
  })

  return leads.map(lead => ({
    // Basic Info
    id: lead.id,
    businessName: lead.businessName,
    contactName: lead.contactName || '',
    email: lead.email,
    phone: lead.phone || '',
    
    // Address Details
    address: lead.address || '',
    city: lead.location?.city || '',
    zipCode: lead.location?.zipCode || '',
    area: lead.location?.area || '',
    
    // Online Presence
    website: lead.website || '',
    
    // Lead Intelligence
    score: lead.score,
    scoreLabel: lead.score >= 80 ? 'High Priority' : lead.score >= 60 ? 'Medium Priority' : lead.score >= 40 ? 'Low Priority' : 'Follow Up',
    status: lead.status,
    statusLabel: lead.status.charAt(0) + lead.status.slice(1).toLowerCase(),
    
    // Category
    category: lead.category.name,
    categoryPriority: lead.category.priority,
    categoryValue: lead.category.value,
    
    // Tracking
    emailCount: lead._count.emails,
    notes: lead.notes || '',
    createdAt: lead.createdAt.toISOString(),
    createdAtFormatted: lead.createdAt.toLocaleDateString('en-US'),
    lastUpdated: lead.updatedAt.toISOString()
  }))
}

// Export locations with lead statistics
async function exportLocationsData() {
  const locations = await db.targetLocation.findMany({
    include: {
      _count: { select: { leads: true } },
      leads: {
        select: { status: true, score: true }
      }
    },
    orderBy: [{ area: 'asc' }, { city: 'asc' }, { zipCode: 'asc' }]
  })

  return locations.map(loc => {
    const statusCounts = loc.leads.reduce((acc, lead) => {
      acc[lead.status] = (acc[lead.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const avgScore = loc.leads.length > 0 
      ? Math.round(loc.leads.reduce((sum, l) => sum + l.score, 0) / loc.leads.length)
      : 0

    return {
      id: loc.id,
      zipCode: loc.zipCode,
      city: loc.city,
      area: loc.area,
      county: loc.area,
      description: loc.description || '',
      totalLeads: loc._count.leads,
      avgLeadScore: avgScore,
      pendingLeads: statusCounts['PENDING'] || 0,
      contactedLeads: statusCounts['CONTACTED'] || 0,
      respondedLeads: statusCounts['RESPONDED'] || 0,
      partneredLeads: statusCounts['PARTNERED'] || 0,
      declinedLeads: statusCounts['DECLINED'] || 0,
      createdAt: loc.createdAt.toISOString()
    }
  })
}

// Export categories with full statistics
async function exportCategoriesData() {
  const categories = await db.leadCategory.findMany({
    include: {
      _count: { select: { leads: true, templates: true } },
      leads: {
        select: { status: true, score: true }
      }
    },
    orderBy: { priority: 'asc' }
  })

  return categories.map(cat => {
    const statusCounts = cat.leads.reduce((acc, lead) => {
      acc[lead.status] = (acc[lead.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const avgScore = cat.leads.length > 0 
      ? Math.round(cat.leads.reduce((sum, l) => sum + l.score, 0) / cat.leads.length)
      : 0

    return {
      id: cat.id,
      name: cat.name,
      searchQuery: cat.searchQuery,
      priority: cat.priority,
      value: cat.value,
      estimatedValue: `$${(cat.value * 1000).toLocaleString()}`,
      emailFocus: cat.emailFocus,
      color: cat.color,
      totalLeads: cat._count.leads,
      avgLeadScore: avgScore,
      templates: cat._count.templates,
      pendingLeads: statusCounts['PENDING'] || 0,
      contactedLeads: statusCounts['CONTACTED'] || 0,
      respondedLeads: statusCounts['RESPONDED'] || 0,
      partneredLeads: statusCounts['PARTNERED'] || 0,
      declinedLeads: statusCounts['DECLINED'] || 0,
      conversionRate: cat.leads.length > 0 
        ? `${Math.round(((statusCounts['PARTNERED'] || 0) / cat.leads.length) * 100)}%`
        : '0%',
      createdAt: cat.createdAt.toISOString()
    }
  })
}

// Export templates
async function exportTemplatesData() {
  const templates = await db.emailTemplate.findMany({
    include: { 
      category: true,
      _count: { select: { emails: true } }
    },
    orderBy: { name: 'asc' }
  })

  return templates.map(t => ({
    id: t.id,
    name: t.name,
    subject: t.subject,
    body: t.body,
    bodyPreview: t.body.substring(0, 100) + '...',
    category: t.category.name,
    categoryPriority: t.category.priority,
    usageCount: t._count.emails,
    createdAt: t.createdAt.toISOString()
  }))
}

// Export goals with progress
async function exportGoalsData() {
  const goals = await db.monthlyGoal.findMany({
    include: { category: true },
    orderBy: [{ year: 'desc' }, { month: 'desc' }]
  })

  return goals.map(g => ({
    id: g.id,
    category: g.category.name,
    month: g.month,
    monthName: ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'][g.month - 1],
    year: g.year,
    period: `${['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'][g.month - 1]} ${g.year}`,
    contactGoal: g.contactGoal,
    contactsMade: g.contactsMade,
    contactProgress: `${Math.round((g.contactsMade / g.contactGoal) * 100)}%`,
    partnershipGoal: g.partnershipGoal,
    partnershipsWon: g.partnershipsWon,
    partnershipProgress: `${Math.round((g.partnershipsWon / g.partnershipGoal) * 100)}%`,
    createdAt: g.createdAt.toISOString()
  }))
}

// Generate HTML report for PDF printing
function generateHTMLReport(type: string, data: unknown[], summary?: Record<string, unknown>): string {
  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>S NEW ROOF - ${type} Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      color: #1F2937;
      background: #fff;
      line-height: 1.6;
    }
    .header {
      background: linear-gradient(135deg, #059669 0%, #0D9488 100%);
      color: white;
      padding: 40px;
      text-align: center;
    }
    .logo { font-size: 36px; font-weight: bold; letter-spacing: 2px; }
    .tagline { font-size: 14px; opacity: 0.9; margin-top: 8px; }
    .report-title { 
      font-size: 24px; 
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid rgba(255,255,255,0.3);
    }
    .content { padding: 40px; max-width: 1200px; margin: 0 auto; }
    .meta-box {
      background: #F9FAFB;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 32px;
      border-left: 4px solid #059669;
    }
    .meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
    .meta-item { text-align: center; }
    .meta-value { font-size: 28px; font-weight: bold; color: #059669; }
    .meta-label { font-size: 12px; color: #6B7280; text-transform: uppercase; }
    table { 
      width: 100%; 
      border-collapse: collapse; 
      margin-top: 24px;
      font-size: 14px;
    }
    th { 
      background: #F3F4F6; 
      padding: 12px 16px; 
      text-align: left;
      font-weight: 600;
      color: #374151;
      border-bottom: 2px solid #E5E7EB;
    }
    td { 
      padding: 12px 16px; 
      border-bottom: 1px solid #E5E7EB;
    }
    tr:hover { background: #F9FAFB; }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 500;
    }
    .badge-high { background: #D1FAE5; color: #065F46; }
    .badge-medium { background: #FEF3C7; color: #92400E; }
    .badge-low { background: #FEE2E2; color: #991B1B; }
    .footer {
      background: #F3F4F6;
      padding: 24px 40px;
      text-align: center;
      color: #6B7280;
      font-size: 12px;
      margin-top: 40px;
    }
    .footer a { color: #059669; text-decoration: none; }
    .print-btn {
      position: fixed;
      top: 20px;
      right: 20px;
      background: #059669;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
    }
    .print-btn:hover { background: #047857; }
    @media print {
      .print-btn { display: none; }
      .header { padding: 20px; }
      .content { padding: 20px; }
    }
  </style>
</head>
<body>
  <button class="print-btn" onclick="window.print()">📄 Print / Save PDF</button>
  
  <div class="header">
    <div class="logo">🏠 S NEW ROOF</div>
    <div class="tagline">${BRANDING.tagline}</div>
    <div class="report-title">${type} Report</div>
  </div>

  <div class="content">
    <div class="meta-box">
      <div class="meta-grid">
        <div class="meta-item">
          <div class="meta-value">${Array.isArray(data) ? data.length : 0}</div>
          <div class="meta-label">Total Records</div>
        </div>
        <div class="meta-item">
          <div class="meta-value">${date.split(',')[0]}</div>
          <div class="meta-label">Report Date</div>
        </div>
        <div class="meta-item">
          <div class="meta-value">${summary?.partneredCount || 0}</div>
          <div class="meta-label">Partnerships</div>
        </div>
        <div class="meta-item">
          <div class="meta-value">${summary?.avgScore || 0}%</div>
          <div class="meta-label">Avg Score</div>
        </div>
      </div>
    </div>

    <h2 style="color: #374151; margin-bottom: 16px;">Detailed Data</h2>
    <div style="overflow-x: auto;">
      ${generateHTMLTable(data)}
    </div>
  </div>

  <div class="footer">
    <p>
      <strong>${BRANDING.company}</strong> | 
      📞 ${BRANDING.phone} | 
      ✉️ ${BRANDING.email} | 
      🌐 <a href="${BRANDING.website}">${BRANDING.website}</a>
    </p>
    <p style="margin-top: 8px;">
      Service Area: ${BRANDING.address} | 
      Generated on ${date}
    </p>
    <p style="margin-top: 8px; color: #9CA3AF;">
      This report is confidential and intended for authorized S NEW ROOF team members only.
    </p>
  </div>
</body>
</html>`
}

// Generate HTML table from data
function generateHTMLTable(data: unknown[]): string {
  if (!Array.isArray(data) || data.length === 0) {
    return '<p style="text-align: center; color: #6B7280; padding: 40px;">No data available</p>'
  }

  const headers = Object.keys(data[0] as Record<string, unknown>)
    .filter(h => !h.startsWith('_') && !['createdAt', 'updatedAt', 'body'].includes(h))
    .slice(0, 8) // Limit columns for readability

  const thead = `<tr>${headers.map(h => `<th>${formatHeader(h)}</th>`).join('')}</tr>`
  const tbody = data.slice(0, 50).map(row => {
    const r = row as Record<string, unknown>
    return `<tr>${headers.map(h => {
      const val = r[h]
      if (h.toLowerCase().includes('score')) {
        const score = Number(val) || 0
        const badgeClass = score >= 80 ? 'badge-high' : score >= 60 ? 'badge-medium' : 'badge-low'
        return `<td><span class="badge ${badgeClass}">${score}</span></td>`
      }
      if (h.toLowerCase().includes('status')) {
        return `<td><span class="badge badge-medium">${val}</span></td>`
      }
      return `<td>${String(val || '-').substring(0, 50)}</td>`
    }).join('')}</tr>`
  }).join('')

  return `<table><thead>${thead}</thead><tbody>${tbody}</tbody></table>`
}

// Format header names
function formatHeader(h: string): string {
  return h
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim()
}

// GET - Download data exports
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') || 'leads'
  const format = searchParams.get('format') || 'csv'
  const categoryId = searchParams.get('categoryId') || undefined
  const status = searchParams.get('status') || undefined

  try {
    let data: unknown[]
    let csvHeaders: string[]
    let reportTitle: string
    let summary: Record<string, unknown> = {}

    switch (type) {
      case 'leads':
        data = await exportLeadsData(categoryId, status)
        csvHeaders = ['id', 'businessName', 'contactName', 'email', 'phone', 'address', 'city', 'zipCode', 'website', 'score', 'status', 'category', 'notes', 'createdAtFormatted']
        reportTitle = 'Lead Pipeline'
        summary = {
          partneredCount: data.filter((l: Record<string, unknown>) => (l as Record<string, unknown>).status === 'PARTNERED').length,
          avgScore: data.length > 0 ? Math.round((data as Record<string, unknown>[]).reduce((sum, l) => sum + ((l as Record<string, unknown>).score as number || 0), 0) / data.length) : 0
        }
        break

      case 'locations':
        data = await exportLocationsData()
        csvHeaders = ['zipCode', 'city', 'area', 'totalLeads', 'avgLeadScore', 'pendingLeads', 'contactedLeads', 'respondedLeads', 'partneredLeads', 'declinedLeads']
        reportTitle = 'Target Locations'
        summary = {
          totalLeads: data.reduce((sum, l) => sum + ((l as Record<string, unknown>).totalLeads as number || 0), 0),
          avgScore: 0
        }
        break

      case 'categories':
        data = await exportCategoriesData()
        csvHeaders = ['name', 'priority', 'value', 'totalLeads', 'avgLeadScore', 'pendingLeads', 'partneredLeads', 'conversionRate']
        reportTitle = 'Lead Categories'
        summary = {
          avgScore: data.length > 0 ? Math.round((data as Record<string, unknown>[]).reduce((sum, c) => sum + ((c as Record<string, unknown>).avgLeadScore as number || 0), 0) / data.length) : 0
        }
        break

      case 'templates':
        data = await exportTemplatesData()
        csvHeaders = ['name', 'subject', 'category', 'usageCount']
        reportTitle = 'Email Templates'
        break

      case 'goals':
        data = await exportGoalsData()
        csvHeaders = ['category', 'period', 'contactGoal', 'contactsMade', 'contactProgress', 'partnershipGoal', 'partnershipsWon', 'partnershipProgress']
        reportTitle = 'Monthly Goals'
        break

      default:
        return NextResponse.json({ error: 'Invalid export type' }, { status: 400 })
    }

    // Return HTML report
    if (format === 'html') {
      const html = generateHTMLReport(reportTitle, data, summary)
      return new NextResponse(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html',
          'Cache-Control': 'no-cache'
        }
      })
    }

    // Return branded JSON
    if (format === 'json') {
      const brandedData = createBrandedJSONWrapper(type, data, summary)
      return NextResponse.json(brandedData)
    }

    // Return professional CSV
    const csvContent = toCSV(data as Record<string, unknown>[], csvHeaders)
    const brandedCSV = createBrandedCSVHeader(reportTitle) + csvContent
    
    const filename = `SNEWROOF-${type.toUpperCase()}-${new Date().toISOString().split('T')[0]}.csv`
    
    return new NextResponse(brandedCSV, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache'
      }
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Export failed'
    }, { status: 500 })
  }
}

// POST - Export custom data (Instagram leads, generated leads, actor code)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, data, format = 'csv', metadata = {} } = body

    if (!type || !data) {
      return NextResponse.json({ error: 'Missing type or data' }, { status: 400 })
    }

    // Return branded JSON
    if (format === 'json') {
      const brandedData = createBrandedJSONWrapper(type, data, metadata)
      return NextResponse.json(brandedData)
    }

    // Return HTML report
    if (format === 'html') {
      const html = generateHTMLReport(type.replace('-', ' ').toUpperCase(), data, metadata)
      return new NextResponse(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html',
          'Cache-Control': 'no-cache'
        }
      })
    }

    // Return CSV
    let csvHeaders: string[]
    let reportTitle: string

    switch (type) {
      case 'instagram-leads':
        csvHeaders = ['businessName', 'instagramHandle', 'instagramUrl', 'category', 'city', 'zipCode', 'county', 'score', 'email', 'phone']
        reportTitle = 'Instagram Leads'
        break

      case 'generated-leads':
        csvHeaders = ['businessName', 'name', 'email', 'phone', 'address', 'website', 'source', 'category', 'score']
        reportTitle = 'Generated Leads'
        break

      case 'actor-code':
        return NextResponse.json(createBrandedJSONWrapper(type, data, metadata))

      default:
        csvHeaders = Object.keys((data as Record<string, unknown>[])[0] || {})
        reportTitle = type.replace('-', ' ').toUpperCase()
    }

    const csvContent = toCSV(data, csvHeaders)
    const brandedCSV = createBrandedCSVHeader(reportTitle) + csvContent
    
    const filename = `SNEWROOF-${type.toUpperCase()}-${new Date().toISOString().split('T')[0]}.csv`

    return new NextResponse(brandedCSV, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache'
      }
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Export failed'
    }, { status: 500 })
  }
}
