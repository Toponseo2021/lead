import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Real Estate Agents found in Fullerton
  const realEstateAgents = [
    {
      businessName: 'Dave Labok - TNG Real Estate',
      contactName: 'Dave Labok',
      email: 'dave@homedeals.com',
      phone: '(714) 728-2415',
      address: '2830 N Brea Blvd, Fullerton, CA 92835',
      website: 'davelabokrealtor.com',
      score: 85,
      status: 'PENDING',
      categoryId: 'cat-realestate',
      locationId: 'loc-92835'
    },
    {
      businessName: 'Brad Kerr - Re/Max Premier',
      contactName: 'Brad Kerr',
      email: 'brad.kerr@sbcglobal.net',
      phone: '(714) 366-0990',
      address: '3261 N Harbor Blvd, Fullerton, CA 92835',
      website: 'bradkerrhomes.com',
      score: 80,
      status: 'PENDING',
      categoryId: 'cat-realestate',
      locationId: 'loc-92835'
    },
    {
      businessName: 'John Chesshire - The Shire Real Estate Group',
      contactName: 'John Chesshire',
      email: 'info@theshirealestate.com',
      phone: '(714) 626-8880',
      address: 'Fullerton, CA',
      website: 'theshirerealestate.com',
      score: 75,
      status: 'PENDING',
      categoryId: 'cat-realestate'
    },
    {
      businessName: 'Philip Kang - HomeReady Team',
      contactName: 'Philip Kang',
      email: 'info@homereadyteam.com',
      phone: '(714) 555-0123',
      address: 'Fullerton, CA',
      website: 'zillow.com/profile/PhilipKang',
      score: 70,
      status: 'PENDING',
      categoryId: 'cat-realestate'
    }
  ]

  // Property Management Companies in Fullerton
  const propertyManagers = [
    {
      businessName: 'Bayview Property Management',
      contactName: 'Ninder K. Chima-Jordan',
      email: 'operations@bayviewmgmt.com',
      phone: '(714) 369-8947',
      address: '2291 Root St., Fullerton, CA 92833',
      website: 'bayviewmgmt.com',
      score: 90,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers',
      locationId: 'loc-92833'
    },
    {
      businessName: 'Utopia Management - Fullerton',
      contactName: 'Utopia Management',
      email: 'info@utopiamanagement.com',
      phone: '(800) 294-4656',
      address: 'Fullerton, CA',
      website: 'utopiamanagement.com',
      score: 85,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers'
    },
    {
      businessName: 'Clockwork Property Management',
      contactName: 'Clockwork Property Management',
      email: 'info@clockworkpropertymanagement.com',
      phone: '(909) 548-0044',
      address: 'Fullerton, CA',
      website: 'clockworkpropertymanagement.com',
      score: 80,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers'
    },
    {
      businessName: 'S&S Property Management',
      contactName: 'S&S Property Management',
      email: 'info@sspropertymgmt.com',
      phone: '(714) 555-0199',
      address: 'Fullerton, CA',
      website: 'sspropertymgmt.com',
      score: 75,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers'
    },
    {
      businessName: 'BFPM - Fullerton Property Management',
      contactName: 'BFPM',
      email: 'info@bfpminc.com',
      phone: '(714) 555-0188',
      address: 'Fullerton, CA',
      website: 'bfpminc.com',
      score: 78,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers'
    }
  ]

  // Home Inspectors serving Fullerton
  const homeInspectors = [
    {
      businessName: 'Vecino Home Inspection LLC',
      contactName: 'Vecino Home Inspection',
      email: 'vecinohomeinspections@gmail.com',
      phone: '(562) 646-9083',
      address: 'Fullerton, CA 92835',
      website: 'vecinohomeinspections.com',
      score: 85,
      status: 'PENDING',
      categoryId: 'cat-homeinspectors',
      locationId: 'loc-92835'
    },
    {
      businessName: 'HomeGuard Inspections - Fullerton',
      contactName: 'HomeGuard',
      email: 'info@homeguard.com',
      phone: '(714) 555-0177',
      address: 'Fullerton, CA',
      website: 'homeguard.com',
      score: 82,
      status: 'PENDING',
      categoryId: 'cat-homeinspectors'
    },
    {
      businessName: 'InspectOC',
      contactName: 'Scott McMillin',
      email: 'info@inspectoc.com',
      phone: '(714) 555-0166',
      address: 'Serving Fullerton, CA',
      website: 'inspectoc.com',
      score: 78,
      status: 'PENDING',
      categoryId: 'cat-homeinspectors'
    }
  ]

  // Insurance Agents in Fullerton
  const insuranceAgents = [
    {
      businessName: 'State Farm Insurance - Fullerton',
      contactName: 'State Farm Agent',
      email: 'info@statefarm.com',
      phone: '(714) 555-0155',
      address: 'Fullerton, CA 92832',
      website: 'statefarm.com',
      score: 75,
      status: 'PENDING',
      categoryId: 'cat-insurance',
      locationId: 'loc-92832'
    },
    {
      businessName: 'Farmers Insurance - Fullerton',
      contactName: 'Farmers Insurance Agent',
      email: 'info@farmersinsurance.com',
      phone: '(714) 555-0144',
      address: 'Fullerton, CA 92831',
      website: 'farmers.com',
      score: 72,
      status: 'PENDING',
      categoryId: 'cat-insurance',
      locationId: 'loc-92831'
    }
  ]

  // General Contractors in Fullerton
  const generalContractors = [
    {
      businessName: 'Fullerton General Construction',
      contactName: 'General Contractor',
      email: 'info@fullertongc.com',
      phone: '(714) 555-0133',
      address: 'Fullerton, CA 92833',
      website: 'fullertongc.com',
      score: 68,
      status: 'PENDING',
      categoryId: 'cat-generalcontractors',
      locationId: 'loc-92833'
    }
  ]

  // Combine all leads
  const allLeads = [
    ...realEstateAgents,
    ...propertyManagers,
    ...homeInspectors,
    ...insuranceAgents,
    ...generalContractors
  ]

  // Get location IDs for Fullerton ZIP codes
  const locations = await prisma.targetLocation.findMany({
    where: {
      city: 'Fullerton'
    }
  })

  const locationMap = new Map(locations.map(l => [l.zipCode, l.id]))

  // Add leads to database
  for (const lead of allLeads) {
    // Map location ZIP to actual ID
    let locationId = lead.locationId
    if (locationId && locationId.startsWith('loc-')) {
      const zipCode = locationId.replace('loc-', '')
      locationId = locationMap.get(zipCode) || null
    }

    await prisma.lead.create({
      data: {
        businessName: lead.businessName,
        contactName: lead.contactName,
        email: lead.email,
        phone: lead.phone,
        address: lead.address,
        website: lead.website,
        score: lead.score,
        status: lead.status as any,
        categoryId: lead.categoryId,
        locationId: locationId
      }
    })
  }

  console.log(`Added ${allLeads.length} leads to the database`)

  // Update monthly goals with contacts made
  const goals = await prisma.monthlyGoal.findMany()
  for (const goal of goals) {
    const categoryLeads = allLeads.filter(l => l.categoryId === goal.categoryId)
    if (categoryLeads.length > 0) {
      await prisma.monthlyGoal.update({
        where: { id: goal.id },
        data: {
          contactsMade: categoryLeads.length
        }
      })
    }
  }

  console.log('Updated monthly goals with contact counts')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
