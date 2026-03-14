import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create Lead Categories
  const categories = await Promise.all([
    // Priority 1: High-Value Referral Partners
    prisma.leadCategory.upsert({
      where: { id: 'cat-realestate' },
      update: {},
      create: {
        id: 'cat-realestate',
        name: 'Real Estate Agents',
        searchQuery: 'real estate agents',
        priority: 1,
        value: 3,
        emailFocus: 'Referral partnership',
        color: '#10b981'
      }
    }),
    prisma.leadCategory.upsert({
      where: { id: 'cat-realestate-office' },
      update: {},
      create: {
        id: 'cat-realestate-office',
        name: 'Real Estate Offices',
        searchQuery: 'real estate office',
        priority: 1,
        value: 3,
        emailFocus: 'Team partnership',
        color: '#10b981'
      }
    }),
    prisma.leadCategory.upsert({
      where: { id: 'cat-homeinspectors' },
      update: {},
      create: {
        id: 'cat-homeinspectors',
        name: 'Home Inspectors',
        searchQuery: 'home inspectors',
        priority: 1,
        value: 3,
        emailFocus: 'Direct referrals',
        color: '#10b981'
      }
    }),
    prisma.leadCategory.upsert({
      where: { id: 'cat-propertymanagers' },
      update: {},
      create: {
        id: 'cat-propertymanagers',
        name: 'Property Managers',
        searchQuery: 'property management',
        priority: 1,
        value: 3,
        emailFocus: 'Recurring contracts',
        color: '#10b981'
      }
    }),
    prisma.leadCategory.upsert({
      where: { id: 'cat-mortgagebrokers' },
      update: {},
      create: {
        id: 'cat-mortgagebrokers',
        name: 'Mortgage Brokers',
        searchQuery: 'mortgage brokers',
        priority: 1,
        value: 2,
        emailFocus: 'Pre-purchase stage',
        color: '#10b981'
      }
    }),
    // Priority 2: Storm Damage Referrals
    prisma.leadCategory.upsert({
      where: { id: 'cat-insurance' },
      update: {},
      create: {
        id: 'cat-insurance',
        name: 'Insurance Agents',
        searchQuery: 'insurance agency',
        priority: 2,
        value: 3,
        emailFocus: 'Claim referrals',
        color: '#f59e0b'
      }
    }),
    prisma.leadCategory.upsert({
      where: { id: 'cat-publicadjusters' },
      update: {},
      create: {
        id: 'cat-publicadjusters',
        name: 'Public Adjusters',
        searchQuery: 'public adjuster',
        priority: 2,
        value: 2,
        emailFocus: 'Storm damage',
        color: '#f59e0b'
      }
    }),
    prisma.leadCategory.upsert({
      where: { id: 'cat-restoration' },
      update: {},
      create: {
        id: 'cat-restoration',
        name: 'Restoration Companies',
        searchQuery: 'water damage restoration',
        priority: 2,
        value: 2,
        emailFocus: 'Collaboration',
        color: '#f59e0b'
      }
    }),
    // Priority 3: Home Services Network
    prisma.leadCategory.upsert({
      where: { id: 'cat-generalcontractors' },
      update: {},
      create: {
        id: 'cat-generalcontractors',
        name: 'General Contractors',
        searchQuery: 'general contractor',
        priority: 3,
        value: 2,
        emailFocus: 'Subcontracting',
        color: '#6366f1'
      }
    }),
    prisma.leadCategory.upsert({
      where: { id: 'cat-solar' },
      update: {},
      create: {
        id: 'cat-solar',
        name: 'Solar Companies',
        searchQuery: 'solar panel installation',
        priority: 3,
        value: 2,
        emailFocus: 'Roof inspection',
        color: '#6366f1'
      }
    }),
    prisma.leadCategory.upsert({
      where: { id: 'cat-gutters' },
      update: {},
      create: {
        id: 'cat-gutters',
        name: 'Gutter Installation',
        searchQuery: 'gutter installation',
        priority: 3,
        value: 2,
        emailFocus: 'Bundled services',
        color: '#6366f1'
      }
    }),
    prisma.leadCategory.upsert({
      where: { id: 'cat-painters' },
      update: {},
      create: {
        id: 'cat-painters',
        name: 'Exterior Painters',
        searchQuery: 'exterior painting',
        priority: 3,
        value: 1,
        emailFocus: 'Cross-referral',
        color: '#6366f1'
      }
    }),
    prisma.leadCategory.upsert({
      where: { id: 'cat-landscapers' },
      update: {},
      create: {
        id: 'cat-landscapers',
        name: 'Landscapers',
        searchQuery: 'landscaping',
        priority: 3,
        value: 1,
        emailFocus: 'Neighborhood leads',
        color: '#6366f1'
      }
    })
  ])

  console.log(`Created ${categories.length} categories`)

  // Create Target Locations
  const locations = [
    // Affluent Areas
    { zipCode: '92660', city: 'Newport Beach', area: 'Affluent' },
    { zipCode: '92661', city: 'Newport Beach', area: 'Affluent' },
    { zipCode: '92662', city: 'Newport Beach', area: 'Affluent' },
    { zipCode: '92602', city: 'Irvine', area: 'Affluent' },
    { zipCode: '92603', city: 'Irvine', area: 'Affluent' },
    { zipCode: '92604', city: 'Irvine', area: 'Affluent' },
    { zipCode: '92606', city: 'Irvine', area: 'Affluent' },
    { zipCode: '92612', city: 'Irvine', area: 'Affluent' },
    { zipCode: '92614', city: 'Irvine', area: 'Affluent' },
    { zipCode: '92885', city: 'Yorba Linda', area: 'Affluent' },
    { zipCode: '92886', city: 'Yorba Linda', area: 'Affluent' },
    { zipCode: '92887', city: 'Yorba Linda', area: 'Affluent' },
    { zipCode: '92865', city: 'Orange', area: 'Affluent' },
    { zipCode: '92866', city: 'Orange', area: 'Affluent' },
    { zipCode: '92867', city: 'Orange', area: 'Affluent' },
    { zipCode: '92821', city: 'Brea', area: 'Affluent' },
    { zipCode: '92822', city: 'Brea', area: 'Affluent' },
    { zipCode: '92823', city: 'Brea', area: 'Affluent' },
    // High-Volume Areas
    { zipCode: '92801', city: 'Anaheim', area: 'High-Volume' },
    { zipCode: '92802', city: 'Anaheim', area: 'High-Volume' },
    { zipCode: '92804', city: 'Anaheim', area: 'High-Volume' },
    { zipCode: '92805', city: 'Anaheim', area: 'High-Volume' },
    { zipCode: '92806', city: 'Anaheim', area: 'High-Volume' },
    { zipCode: '92807', city: 'Anaheim', area: 'High-Volume' },
    { zipCode: '92831', city: 'Fullerton', area: 'High-Volume' },
    { zipCode: '92832', city: 'Fullerton', area: 'High-Volume' },
    { zipCode: '92833', city: 'Fullerton', area: 'High-Volume' },
    { zipCode: '92834', city: 'Fullerton', area: 'High-Volume' },
    { zipCode: '92835', city: 'Fullerton', area: 'High-Volume' },
    { zipCode: '92701', city: 'Santa Ana', area: 'High-Volume' },
    { zipCode: '92703', city: 'Santa Ana', area: 'High-Volume' },
    { zipCode: '92704', city: 'Santa Ana', area: 'High-Volume' },
    { zipCode: '92840', city: 'Garden Grove', area: 'High-Volume' },
    { zipCode: '92841', city: 'Garden Grove', area: 'High-Volume' },
    { zipCode: '92843', city: 'Garden Grove', area: 'High-Volume' },
    { zipCode: '92646', city: 'Huntington Beach', area: 'High-Volume' },
    { zipCode: '92647', city: 'Huntington Beach', area: 'High-Volume' },
    { zipCode: '92648', city: 'Huntington Beach', area: 'High-Volume' },
    // Growing Areas
    { zipCode: '92630', city: 'Lake Forest', area: 'Growing' },
    { zipCode: '92656', city: 'Aliso Viejo', area: 'Growing' },
    { zipCode: '92691', city: 'Mission Viejo', area: 'Growing' },
    { zipCode: '92692', city: 'Mission Viejo', area: 'Growing' },
    { zipCode: '92688', city: 'Rancho Santa Margarita', area: 'Growing' }
  ]

  for (const loc of locations) {
    await prisma.targetLocation.upsert({
      where: { zipCode: loc.zipCode },
      update: {},
      create: loc
    })
  }

  console.log(`Created ${locations.length} target locations`)

  // Create Email Templates
  const templates = [
    {
      id: 'tpl-realestate',
      name: 'Real Estate Agent Partnership',
      subject: 'Partner With SNew Roof - Fast Roof Certs for Your Clients',
      body: `Dear [Agent Name],

I hope this email finds you well. I'm reaching out from SNew Roof, a trusted roofing company serving Orange County and Los Angeles County.

As a real estate professional, you know that roof issues can derail transactions. We specialize in:
• Fast roof certifications for property sales
• Comprehensive roof inspections within 24 hours
• Emergency repairs to keep deals on track
• Competitive pricing with transparent quotes

We'd love to partner with you to provide your clients with reliable roofing services. Our referral partners receive priority scheduling and exclusive rates.

Would you be open to a quick call to discuss how we can support your business?

Best regards,
SNew Roof Team
snewroof.com`,
      categoryId: 'cat-realestate'
    },
    {
      id: 'tpl-homeinspectors',
      name: 'Home Inspector Referral',
      subject: 'Roof Referral Partnership - SNew Roof',
      body: `Dear [Inspector Name],

I'm reaching out from SNew Roof regarding a potential referral partnership.

As a home inspector, you frequently identify roofing issues that require professional attention. We'd like to be your trusted partner for:
• Detailed roof assessments
• Repair estimates for your clients
• Emergency roof services
• New roof installations

Our team is licensed, insured, and committed to honest assessments. We never recommend unnecessary work.

Let's discuss how we can work together to serve your clients better.

Best regards,
SNew Roof Team
snewroof.com`,
      categoryId: 'cat-homeinspectors'
    },
    {
      id: 'tpl-propertymanagers',
      name: 'Property Manager Partnership',
      subject: 'Reliable Roofing Partner for Your Properties',
      body: `Dear [Manager Name],

I'm contacting you from SNew Roof to propose a partnership for your property management needs.

We understand the unique challenges property managers face with roofing:
• Multiple properties requiring regular maintenance
• Emergency repairs that need immediate attention
• Budget-friendly solutions for rental properties
• Long-term maintenance planning

We offer:
• Priority response for your properties
• Volume discounts for multiple properties
• 24/7 emergency services
• Detailed documentation for property records

Let's discuss how we can become your go-to roofing partner.

Best regards,
SNew Roof Team
snewroof.com`,
      categoryId: 'cat-propertymanagers'
    },
    {
      id: 'tpl-insurance',
      name: 'Insurance Agent Storm Damage',
      subject: 'Storm Damage Roof Specialists - Referral Partnership',
      body: `Dear [Agent Name],

I'm reaching out from SNew Roof regarding a partnership opportunity.

When storms hit Orange County and LA County, homeowners turn to their insurance agents for guidance. We specialize in:
• Storm damage assessments
• Insurance claim documentation
• Emergency tarping and repairs
• Full roof replacements

We work directly with insurance companies and provide detailed documentation to streamline claims. Our process:
1. Free damage inspection
2. Comprehensive documentation with photos
3. Detailed estimate for insurance filing
4. Quality repairs with warranty

Let's discuss how we can support your policyholders when they need it most.

Best regards,
SNew Roof Team
snewroof.com`,
      categoryId: 'cat-insurance'
    }
  ]

  for (const tpl of templates) {
    await prisma.emailTemplate.upsert({
      where: { id: tpl.id },
      update: {},
      create: tpl
    })
  }

  console.log(`Created ${templates.length} email templates`)

  // Create Monthly Goals for current month
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  const goals = [
    { categoryId: 'cat-realestate', contactGoal: 200, partnershipGoal: 10 },
    { categoryId: 'cat-homeinspectors', contactGoal: 50, partnershipGoal: 5 },
    { categoryId: 'cat-propertymanagers', contactGoal: 100, partnershipGoal: 8 },
    { categoryId: 'cat-insurance', contactGoal: 75, partnershipGoal: 5 }
  ]

  for (const goal of goals) {
    await prisma.monthlyGoal.upsert({
      where: {
        categoryId_month_year: {
          categoryId: goal.categoryId,
          month: currentMonth,
          year: currentYear
        }
      },
      update: {},
      create: {
        ...goal,
        month: currentMonth,
        year: currentYear
      }
    })
  }

  console.log(`Created ${goals.length} monthly goals`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
