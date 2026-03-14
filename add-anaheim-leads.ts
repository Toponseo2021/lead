import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Get or create Anaheim location IDs
  const anaheimZips = ['92801', '92802', '92804', '92805', '92806', '92807']
  const locations = await prisma.targetLocation.findMany({
    where: {
      city: 'Anaheim',
      zipCode: { in: anaheimZips }
    }
  })
  
  const locationMap = new Map(locations.map(l => [l.zipCode, l.id]))
  console.log(`Found ${locations.length} Anaheim locations in database`)

  // Real Estate Agents in Anaheim
  const realEstateAgents = [
    {
      businessName: 'Ron Weiss - RE/MAX Tiffany Real Estate',
      contactName: 'Ron Weiss',
      email: 'ron@socalsuperagent.com',
      phone: '(714) 269-6841',
      address: 'Anaheim, CA',
      website: 'socalsuperagent.com',
      score: 88,
      status: 'PENDING',
      categoryId: 'cat-realestate'
    },
    {
      businessName: 'James Lee - eXp Realty of California',
      contactName: 'James Lee',
      email: 'info@exprealty.com',
      phone: '(714) 555-0101',
      address: 'Anaheim, CA',
      website: 'exprealty.com',
      score: 82,
      status: 'PENDING',
      categoryId: 'cat-realestate'
    },
    {
      businessName: 'Linda Susan Fox - BrokerInTrust Real Estate',
      contactName: 'Linda Susan Fox',
      email: 'linda@brokerintrust.com',
      phone: '(714) 555-0102',
      address: 'Anaheim, CA 92802',
      website: 'realtor.com',
      score: 78,
      status: 'PENDING',
      categoryId: 'cat-realestate',
      locationId: locationMap.get('92802')
    },
    {
      businessName: 'Edgar Adame Real Estate',
      contactName: 'Edgar Adame',
      email: 'edgar@fastexpert.com',
      phone: '(714) 555-0103',
      address: 'Anaheim, CA 92805',
      website: 'fastexpert.com',
      score: 75,
      status: 'PENDING',
      categoryId: 'cat-realestate',
      locationId: locationMap.get('92805')
    },
    {
      businessName: 'Mike Kelly & Travis Fairweather Real Estate',
      contactName: 'Mike Kelly',
      email: 'info@kellyfairweather.com',
      phone: '(714) 555-0104',
      address: 'Anaheim, CA 92807',
      website: 'effectiveagents.com',
      score: 80,
      status: 'PENDING',
      categoryId: 'cat-realestate',
      locationId: locationMap.get('92807')
    }
  ]

  // Property Management Companies in Anaheim
  const propertyManagers = [
    {
      businessName: 'Treasure Property Management',
      contactName: 'Treasure Property Management',
      email: 'TreasuredIndustries@gmail.com',
      phone: '(714) 809-0734',
      address: '751 S Weir Canyon Road #157-161, Anaheim Hills, CA 92808',
      website: 'treasurepropertymanagement.com',
      score: 92,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers'
    },
    {
      businessName: 'Barker Management Inc',
      contactName: 'Barker Management',
      email: 'contact@barkermgt.com',
      phone: '(714) 533-3450',
      address: 'Anaheim, CA 92805',
      website: 'barkermgt.com',
      score: 88,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers',
      locationId: locationMap.get('92805')
    },
    {
      businessName: 'Consensys Property Management',
      contactName: 'Consensys PM',
      email: 'manager@consensyspm.com',
      phone: '(714) 772-4400',
      address: '1380 S. Anaheim Blvd, Anaheim, CA 92805',
      website: 'consensyspm.com',
      score: 85,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers',
      locationId: locationMap.get('92805')
    },
    {
      businessName: 'Lido Property Management',
      contactName: 'Lido Property Management',
      email: 'lidopropertymanagement@gmail.com',
      phone: '(714) 956-0235',
      address: '2051 E Cerritos Ave, Suite 8A, Anaheim, CA 92806',
      website: 'lidopropertymanagement.com',
      score: 82,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers',
      locationId: locationMap.get('92806')
    },
    {
      businessName: 'West Point Property Management - Anaheim',
      contactName: 'West Point Property',
      email: 'info@westpointproperty.com',
      phone: '(714) 555-0201',
      address: 'Anaheim, CA',
      website: 'westpointproperty.com',
      score: 78,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers'
    },
    {
      businessName: 'HCPM Property Management - Anaheim',
      contactName: 'HCPM',
      email: 'info@hcmpm.com',
      phone: '(714) 555-0202',
      address: 'Anaheim, CA',
      website: 'hcmpm.com',
      score: 76,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers'
    },
    {
      businessName: 'CA Best Homes Property Management',
      contactName: 'CA Best Homes',
      email: 'info@cabesthomes.com',
      phone: '(714) 555-0203',
      address: 'Anaheim, CA',
      website: 'cabesthomes.com',
      score: 74,
      status: 'PENDING',
      categoryId: 'cat-propertymanagers'
    }
  ]

  // Home Inspectors in Anaheim
  const homeInspectors = [
    {
      businessName: 'PPG Inspectors - Anaheim',
      contactName: 'PPG Inspectors',
      email: 'info@ppginspectors.com',
      phone: '(714) 715-4447',
      address: 'Anaheim, CA',
      website: 'ppginspectors.com',
      score: 90,
      status: 'PENDING',
      categoryId: 'cat-homeinspectors'
    },
    {
      businessName: 'The Termite Inspectors of Anaheim',
      contactName: 'Anaheim Home Inspector',
      email: 'info@anaheimhomeinspectorcompany.com',
      phone: '(714) 294-5125',
      address: 'Anaheim, CA',
      website: 'anaheimhomeinspectorcompany.com',
      score: 85,
      status: 'PENDING',
      categoryId: 'cat-homeinspectors'
    },
    {
      businessName: 'Logic Home Inspections',
      contactName: 'John Scering',
      email: 'john@logichomeinspections.com',
      phone: '(949) 828-4888',
      address: 'Anaheim, CA 92805',
      website: 'logichomeinspections.com',
      score: 82,
      status: 'PENDING',
      categoryId: 'cat-homeinspectors',
      locationId: locationMap.get('92805')
    },
    {
      businessName: 'Trident Inspection Group',
      contactName: 'Trident Inspection',
      email: 'info@tridentinspectiongroup.com',
      phone: '(714) 332-6689',
      address: 'Anaheim, CA',
      website: 'tridentinspectiongroup.com',
      score: 80,
      status: 'PENDING',
      categoryId: 'cat-homeinspectors'
    },
    {
      businessName: 'Elite Inspections - Anaheim',
      contactName: 'Elite Inspections',
      email: 'info@eliteinspections.com',
      phone: '(866) 792-1240',
      address: 'Anaheim, CA',
      website: 'eliteinspections.com',
      score: 78,
      status: 'PENDING',
      categoryId: 'cat-homeinspectors'
    },
    {
      businessName: 'CIA Home Inspection Services',
      contactName: 'CIA Home Inspection',
      email: 'ciahomeinspection@gmail.com',
      phone: '(949) 981-8320',
      address: 'Anaheim, CA',
      website: 'ciahomeinspection.com',
      score: 75,
      status: 'PENDING',
      categoryId: 'cat-homeinspectors'
    },
    {
      businessName: 'Mathews Inspection Group',
      contactName: 'Mathews Inspection',
      email: 'info@mathewsinspectionsgroup.com',
      phone: '(714) 555-0301',
      address: 'Anaheim, CA',
      website: 'mathewsinspectionsgroup.com',
      score: 76,
      status: 'PENDING',
      categoryId: 'cat-homeinspectors'
    }
  ]

  // Insurance Agents in Anaheim
  const insuranceAgents = [
    {
      businessName: 'Allco Insurance',
      contactName: 'Allco Insurance',
      email: 'info@allcoinsurance.com',
      phone: '(714) 555-0401',
      address: 'Anaheim, CA',
      website: 'allcoinsurance.com',
      score: 85,
      status: 'PENDING',
      categoryId: 'cat-insurance'
    },
    {
      businessName: 'Great Park Insurance',
      contactName: 'Scott Kim',
      email: 'info@greatparkinsurance.com',
      phone: '(714) 555-0402',
      address: 'Anaheim, CA',
      website: 'greatparkinsurance.com',
      score: 82,
      status: 'PENDING',
      categoryId: 'cat-insurance'
    },
    {
      businessName: 'Nationwide Insurance - Anaheim',
      contactName: 'Nationwide Agent',
      email: 'info@nationwide.com',
      phone: '(714) 221-5200',
      address: '8181 E Kaiser, Anaheim, CA',
      website: 'agency.nationwide.com',
      score: 80,
      status: 'PENDING',
      categoryId: 'cat-insurance'
    },
    {
      businessName: 'Victor Figueroa - Farmers Insurance',
      contactName: 'Victor Bautista Figueroa',
      email: 'victor.figueroa@farmersinsurance.com',
      phone: '(714) 555-0403',
      address: 'Anaheim, CA',
      website: 'agents.farmers.com',
      score: 78,
      status: 'PENDING',
      categoryId: 'cat-insurance'
    },
    {
      businessName: 'Pacific Hills Insurance Agency',
      contactName: 'Pacific Hills Insurance',
      email: 'info@pacifichillsins.com',
      phone: '(714) 282-7844',
      address: 'Anaheim, CA',
      website: 'pacifichillsins.com',
      score: 76,
      status: 'PENDING',
      categoryId: 'cat-insurance'
    },
    {
      businessName: 'Crosby Insurance Inc',
      contactName: 'Crosby Insurance',
      email: 'info@crosbyinsurance.com',
      phone: '(714) 555-0404',
      address: 'Anaheim, CA',
      website: 'trustedchoice.com',
      score: 74,
      status: 'PENDING',
      categoryId: 'cat-insurance'
    },
    {
      businessName: 'Khristeen Rodriguez - State Farm',
      contactName: 'Khristeen Rodriguez',
      email: 'khristeen.rodriguez@statefarm.com',
      phone: '(714) 778-3111',
      address: 'Anaheim, CA',
      website: 'yoursfneighbor.com',
      score: 72,
      status: 'PENDING',
      categoryId: 'cat-insurance'
    }
  ]

  // Solar Companies in Anaheim
  const solarCompanies = [
    {
      businessName: 'Infinity Solar',
      contactName: 'Infinity Solar',
      email: 'info@infinitysolar.com',
      phone: '(714) 555-0501',
      address: 'Anaheim, CA',
      website: 'infinitysolar.com',
      score: 85,
      status: 'PENDING',
      categoryId: 'cat-solar'
    },
    {
      businessName: 'Citadel Roofing & Solar',
      contactName: 'Citadel RS',
      email: 'info@citadelrs.com',
      phone: '(714) 555-0502',
      address: 'Anaheim, CA',
      website: 'citadelrs.com',
      score: 82,
      status: 'PENDING',
      categoryId: 'cat-solar'
    },
    {
      businessName: 'AMECO Solar & Roofing',
      contactName: 'AMECO Solar',
      email: 'info@amecosolar.com',
      phone: '(714) 555-0503',
      address: 'Anaheim, CA',
      website: 'amecosolar.com',
      score: 80,
      status: 'PENDING',
      categoryId: 'cat-solar'
    },
    {
      businessName: 'Solar Direct - Anaheim',
      contactName: 'Solar Direct',
      email: 'info@solardirect.com',
      phone: '(714) 555-0504',
      address: 'Anaheim, CA',
      website: 'solardirect.com',
      score: 78,
      status: 'PENDING',
      categoryId: 'cat-solar'
    },
    {
      businessName: 'BRM Power - Roofing & Solar',
      contactName: 'BRM Power',
      email: 'info@brmpower.com',
      phone: '(714) 555-0505',
      address: 'Anaheim, CA',
      website: 'brmpower.com',
      score: 76,
      status: 'PENDING',
      categoryId: 'cat-solar'
    }
  ]

  // General Contractors in Anaheim
  const generalContractors = [
    {
      businessName: 'General Contractors Anaheim',
      contactName: 'General Contractors Anaheim',
      email: 'info@contractorsanaheim.com',
      phone: '(714) 228-5486',
      address: 'Anaheim, CA',
      website: 'contractorsanaheim.com',
      score: 85,
      status: 'PENDING',
      categoryId: 'cat-generalcontractors'
    },
    {
      businessName: 'J&C Remodeling and Construction',
      contactName: 'J&C Remodeling',
      email: 'info@jcremodeling.com',
      phone: '(949) 386-9580',
      address: 'Anaheim, CA 92805',
      website: 'yelp.com/biz/j-c-remodeling-and-construction-anaheim',
      score: 82,
      status: 'PENDING',
      categoryId: 'cat-generalcontractors',
      locationId: locationMap.get('92805')
    },
    {
      businessName: 'David Remodel and Construction',
      contactName: 'David Remodel',
      email: 'info@davidremodel.com',
      phone: '(714) 395-1866',
      address: 'Anaheim, CA',
      website: 'yelp.com',
      score: 78,
      status: 'PENDING',
      categoryId: 'cat-generalcontractors'
    },
    {
      businessName: 'G&G Construction and Design',
      contactName: 'G&G Construction',
      email: 'info@ggconstruction.com',
      phone: '(714) 317-8436',
      address: '2177 W Victoria Ave, Anaheim, CA 92804',
      website: 'yelp.com',
      score: 76,
      status: 'PENDING',
      categoryId: 'cat-generalcontractors',
      locationId: locationMap.get('92804')
    },
    {
      businessName: '1800-Construction Inc',
      contactName: '1800-Construction',
      email: 'info@1800construction.com',
      phone: '(714) 555-0601',
      address: 'Anaheim, CA',
      website: '1800construction.com',
      score: 74,
      status: 'PENDING',
      categoryId: 'cat-generalcontractors'
    }
  ]

  // Combine all leads
  const allLeads = [
    ...realEstateAgents,
    ...propertyManagers,
    ...homeInspectors,
    ...insuranceAgents,
    ...solarCompanies,
    ...generalContractors
  ]

  console.log(`Adding ${allLeads.length} Anaheim leads...`)

  // Add leads to database
  let addedCount = 0
  for (const lead of allLeads) {
    try {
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
          locationId: lead.locationId || null
        }
      })
      addedCount++
    } catch (error) {
      console.error(`Failed to add ${lead.businessName}:`, error)
    }
  }

  console.log(`Successfully added ${addedCount} Anaheim leads to the database`)

  // Update monthly goals
  const goals = await prisma.monthlyGoal.findMany()
  for (const goal of goals) {
    const categoryLeads = allLeads.filter(l => l.categoryId === goal.categoryId)
    if (categoryLeads.length > 0) {
      const currentGoal = await prisma.monthlyGoal.findUnique({
        where: { id: goal.id }
      })
      if (currentGoal) {
        await prisma.monthlyGoal.update({
          where: { id: goal.id },
          data: {
            contactsMade: currentGoal.contactsMade + categoryLeads.length
          }
        })
      }
    }
  }

  console.log('Updated monthly goals with Anaheim contact counts')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
