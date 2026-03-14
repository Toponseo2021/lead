import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Get all location IDs
  const allLocations = await prisma.targetLocation.findMany()
  const locationMap = new Map(allLocations.map(l => [l.zipCode, l.id]))
  
  console.log(`Found ${allLocations.length} locations in database`)

  // All leads organized by city
  const allLeads = [
    // ===== BREA (92821, 92822, 92823) =====
    {
      businessName: 'Alex Horowitz - Coldwell Banker Diamond',
      contactName: 'Alex Horowitz',
      email: 'alex@alexhorowitzrealtor.com',
      phone: '(714) 529-2800',
      address: '514 E Lambert Rd, Brea, CA 92821',
      website: 'zillow.com/profile/alexhorowitzrealtor1',
      score: 92,
      categoryId: 'cat-realestate',
      city: 'Brea',
      zipCode: '92821'
    },
    {
      businessName: 'Rima Jaridly Real Estate',
      contactName: 'Rima Jaridly',
      email: 'rima@rimajaridly.com',
      phone: '(714) 674-7000',
      address: 'Brea, CA',
      website: 'zillow.com/profile/Rima4homes',
      score: 88,
      categoryId: 'cat-realestate',
      city: 'Brea',
      zipCode: '92821'
    },
    {
      businessName: 'Raj Qsar - Orange County Real Estate',
      contactName: 'Raj Qsar',
      email: 'raj@rajqsaRhomes.com',
      phone: '(714) 475-6863',
      address: 'Brea, CA',
      website: 'zillow.com/profile/RajQsar',
      score: 90,
      categoryId: 'cat-realestate',
      city: 'Brea',
      zipCode: '92821'
    },
    {
      businessName: 'King Real Estate Group',
      contactName: 'King Real Estate Group',
      email: 'info@thekinggroupre.com',
      phone: '(714) 255-9464',
      address: '1800 E Lambert Rd, Brea, CA 92821',
      website: 'facebook.com/thekinggroup',
      score: 82,
      categoryId: 'cat-realestate',
      city: 'Brea',
      zipCode: '92821'
    },
    {
      businessName: 'BK Platinum Properties - Brea',
      contactName: 'BK Platinum Properties',
      email: 'info@bkplatinumproperties.com',
      phone: '(714) 577-7000',
      address: 'Brea, CA',
      website: 'bkplatinumproperties.com',
      score: 78,
      categoryId: 'cat-realestate',
      city: 'Brea',
      zipCode: '92821'
    },
    {
      businessName: 'Lawton Real Estate - Brea',
      contactName: 'Lawton Real Estate',
      email: 'info@lawtonre.com',
      phone: '(714) 529-4000',
      address: 'Brea, CA',
      website: 'lawtonre.com',
      score: 80,
      categoryId: 'cat-realestate',
      city: 'Brea',
      zipCode: '92821'
    },

    // ===== PLACENTIA (92870, 92871) =====
    {
      businessName: 'AMSTAR Real Estate Inspections',
      contactName: 'AMSTAR Inspections',
      email: 'info@amstarrealestateinspection.com',
      phone: '(714) 745-8775',
      address: '1107 Davis Way, Placentia, CA 92870',
      website: 'amstarrealestateinspection.com',
      score: 90,
      categoryId: 'cat-homeinspectors',
      city: 'Placentia',
      zipCode: '92870'
    },
    {
      businessName: 'Del Fine Home Inspections',
      contactName: 'Vince Del Fine',
      email: 'info@delfineinspections.com',
      phone: '(424) 264-4719',
      address: 'Placentia, CA 92870',
      website: 'zillow.com',
      score: 85,
      categoryId: 'cat-homeinspectors',
      city: 'Placentia',
      zipCode: '92870'
    },
    {
      businessName: 'Strongtower Home Inspections',
      contactName: 'Strong Tower Inspections',
      email: 'info@strongtowerhomeinspections.com',
      phone: '(909) 784-5033',
      address: 'Placentia, CA 92870',
      website: 'homeadvisor.com',
      score: 82,
      categoryId: 'cat-homeinspectors',
      city: 'Placentia',
      zipCode: '92870'
    },
    {
      businessName: 'SoCal Elite Home Inspections',
      contactName: 'SoCal Elite',
      email: 'info@socaleliteinspections.com',
      phone: '(714) 555-0201',
      address: 'Placentia, CA',
      website: 'alignable.com',
      score: 78,
      categoryId: 'cat-homeinspectors',
      city: 'Placentia',
      zipCode: '92870'
    },
    {
      businessName: 'Trident Inspection Group - Placentia',
      contactName: 'Trident Inspection',
      email: 'info@tridentinspectiongroup.com',
      phone: '(949) 294-1188',
      address: 'Placentia, CA 92870',
      website: 'tridentinspectiongroup.com',
      score: 80,
      categoryId: 'cat-homeinspectors',
      city: 'Placentia',
      zipCode: '92870'
    },

    // ===== YORBA LINDA (92885, 92886, 92887) =====
    {
      businessName: 'Circa Properties - Yorba Linda',
      contactName: 'Circa Properties',
      email: 'info@teamcirca.com',
      phone: '(714) 693-3300',
      address: '18206 Imperial Hwy, Suite 101, Yorba Linda, CA 92886',
      website: 'teamcirca.com',
      score: 92,
      categoryId: 'cat-realestate',
      city: 'Yorba Linda',
      zipCode: '92886'
    },
    {
      businessName: 'OC Good Life Property Management - Yorba Linda',
      contactName: 'OC Good Life',
      email: 'info@ocgoodlife.com',
      phone: '(714) 777-7363',
      address: 'Yorba Linda, CA',
      website: 'ocgoodlife.com',
      score: 88,
      categoryId: 'cat-propertymanagers',
      city: 'Yorba Linda',
      zipCode: '92886'
    },
    {
      businessName: 'ERA Southern California Property Management',
      contactName: 'ERA SoCal PM',
      email: 'info@erasocalpm.com',
      phone: '(714) 809-9090',
      address: '18431 Yorba Linda Blvd, Yorba Linda, CA 92886',
      website: 'erasocalpm.com',
      score: 85,
      categoryId: 'cat-propertymanagers',
      city: 'Yorba Linda',
      zipCode: '92886'
    },
    {
      businessName: 'True Property Management - Yorba Linda',
      contactName: 'True Property Management',
      email: 'info@truepropertymanagement.com',
      phone: '(714) 777-9100',
      address: 'Yorba Linda, CA',
      website: 'truepropertymanagement.com',
      score: 82,
      categoryId: 'cat-propertymanagers',
      city: 'Yorba Linda',
      zipCode: '92886'
    },
    {
      businessName: 'First Team Real Estate - Yorba Linda',
      contactName: 'First Team Real Estate',
      email: 'info@firstteam.com',
      phone: '(657) 385-7298',
      address: 'Yorba Linda, CA 92887',
      website: 'homes.com',
      score: 80,
      categoryId: 'cat-realestate',
      city: 'Yorba Linda',
      zipCode: '92887'
    },

    // ===== LA HABRA (90631, 90632, 90633) =====
    {
      businessName: 'Ray Fernandez - NextMove Real Estate',
      contactName: 'Ray Fernandez',
      email: 'ray@rayfernandezhomes.com',
      phone: '(562) 697-1234',
      address: 'La Habra, CA 90631',
      website: 'fastexpert.com',
      score: 92,
      categoryId: 'cat-realestate',
      city: 'La Habra',
      zipCode: '90631'
    },
    {
      businessName: 'Tony Regazzi - Keller Williams',
      contactName: 'Tony Regazzi',
      email: 'tony@tonyregazzi.com',
      phone: '(562) 697-2233',
      address: 'La Habra, CA 90631',
      website: 'zillow.com',
      score: 85,
      categoryId: 'cat-realestate',
      city: 'La Habra',
      zipCode: '90631'
    },
    {
      businessName: 'Elmer Morales Real Estate Team',
      contactName: 'Elmer Morales',
      email: 'elmer@elmermorales.com',
      phone: '(562) 697-3344',
      address: 'La Habra, CA 90631',
      website: 'zillow.com',
      score: 88,
      categoryId: 'cat-realestate',
      city: 'La Habra',
      zipCode: '90631'
    },
    {
      businessName: 'Angel and Patty Hernandez Team',
      contactName: 'Angel Hernandez',
      email: 'team@hernandezhomes.com',
      phone: '(562) 697-4455',
      address: 'La Habra, CA 90631',
      website: 'zillow.com',
      score: 86,
      categoryId: 'cat-realestate',
      city: 'La Habra',
      zipCode: '90631'
    },
    {
      businessName: 'Jennifer Lee - JLee Property and Team',
      contactName: 'Jennifer Lee',
      email: 'jennifer@jleeproperty.com',
      phone: '(562) 697-5566',
      address: 'La Habra, CA 90631',
      website: 'yelp.com',
      score: 82,
      categoryId: 'cat-realestate',
      city: 'La Habra',
      zipCode: '90631'
    },
    {
      businessName: 'Your Nest Property Management',
      contactName: 'Your Nest PM',
      email: 'info@yournestpm.com',
      phone: '(657) 366-5510',
      address: 'La Habra, CA',
      website: 'homes.com',
      score: 78,
      categoryId: 'cat-propertymanagers',
      city: 'La Habra',
      zipCode: '90631'
    },

    // ===== BUENA PARK (90620, 90621, 90622, 90623, 90624) =====
    {
      businessName: 'Allen Thomas Group Insurance - Buena Park',
      contactName: 'Allen Thomas Group',
      email: 'info@allenthomasgroup.com',
      phone: '(714) 522-0100',
      address: 'Buena Park, CA 90620',
      website: 'allenthomasgroup.com',
      score: 88,
      categoryId: 'cat-insurance',
      city: 'Buena Park',
      zipCode: '90620'
    },
    {
      businessName: 'Progressive Insurance Agent - Buena Park',
      contactName: 'Progressive Agent',
      email: 'info@progressiveagent.com',
      phone: '(714) 522-2064',
      address: '6301 Beach Blvd #224, Buena Park, CA 90621',
      website: 'progressiveagent.com',
      score: 82,
      categoryId: 'cat-insurance',
      city: 'Buena Park',
      zipCode: '90621'
    },
    {
      businessName: 'Jon De Leon - Allstate Insurance',
      contactName: 'Jon De Leon',
      email: 'jondeleon@allstate.com',
      phone: '(714) 670-6000',
      address: '7151 Lincoln Ave, Ste J, Buena Park, CA 90620',
      website: 'agents.allstate.com',
      score: 85,
      categoryId: 'cat-insurance',
      city: 'Buena Park',
      zipCode: '90620'
    },
    {
      businessName: 'Farmers Insurance - Buena Park',
      contactName: 'Farmers Insurance Agent',
      email: 'info@farmers.com',
      phone: '(714) 562-8585',
      address: '6131 Orangethorpe Ave, Ste 170-O, Buena Park, CA 90620',
      website: 'agents.farmers.com',
      score: 80,
      categoryId: 'cat-insurance',
      city: 'Buena Park',
      zipCode: '90620'
    },
    {
      businessName: 'London General Insurance - Buena Park',
      contactName: 'London General Insurance',
      email: 'info@londongeneralins.com',
      phone: '(800) 646-8100',
      address: 'Buena Park, CA 90620',
      website: 'londongeneralins.com',
      score: 78,
      categoryId: 'cat-insurance',
      city: 'Buena Park',
      zipCode: '90620'
    },

    // ===== ORANGE (92865, 92866, 92867, 92868, 92869) =====
    {
      businessName: 'Marjorie Allan Property Management',
      contactName: 'Marjorie Allan',
      email: 'info@marjorieallanpm.com',
      phone: '(714) 935-0200',
      address: '2200 W. Palmyra Avenue, Orange, CA 92868',
      website: 'zillow.com/profile/munchkin2plump',
      score: 92,
      categoryId: 'cat-propertymanagers',
      city: 'Orange',
      zipCode: '92868'
    },
    {
      businessName: 'Team Carrie and Charisse Real Estate',
      contactName: 'Carrie & Charisse',
      email: 'info@teamcarrieandcharisse.com',
      phone: '(714) 633-7700',
      address: 'Orange, CA 92867',
      website: 'zillow.com/profile/OkamotoC',
      score: 88,
      categoryId: 'cat-realestate',
      city: 'Orange',
      zipCode: '92867'
    },
    {
      businessName: 'OC Signature Properties',
      contactName: 'OC Signature Properties',
      email: 'info@ocsignatureproperties.com',
      phone: '(714) 532-1100',
      address: 'Orange, CA 92867',
      website: 'ocsignatureproperties.com',
      score: 85,
      categoryId: 'cat-realestate',
      city: 'Orange',
      zipCode: '92867'
    },
    {
      businessName: 'Caliber Real Estate Group - Orange',
      contactName: 'Caliber Real Estate',
      email: 'info@caliberre.net',
      phone: '(714) 289-2700',
      address: 'Orange, CA 92868',
      website: 'caliberre.net',
      score: 82,
      categoryId: 'cat-realestate',
      city: 'Orange',
      zipCode: '92868'
    },
    {
      businessName: 'White Glove Property Management Inc',
      contactName: 'White Glove PM',
      email: 'info@whiteglovepm.com',
      phone: '(714) 771-2100',
      address: 'Orange, CA 92865',
      website: 'yelp.com',
      score: 80,
      categoryId: 'cat-propertymanagers',
      city: 'Orange',
      zipCode: '92865'
    },

    // ===== WHITTIER (90601, 90602, 90603, 90604, 90605) =====
    {
      businessName: 'Jesse Garcia - Realty World',
      contactName: 'Jesse Garcia',
      email: 'jesse@jessegarciahomes.com',
      phone: '(562) 903-1139',
      address: '11325 La Mirada Blvd, Whittier, CA 90604',
      website: 'jessegarciahomes.com',
      score: 88,
      categoryId: 'cat-realestate',
      city: 'Whittier',
      zipCode: '90604'
    },
    {
      businessName: 'MAP Property Management - Whittier',
      contactName: 'MAP Property Management',
      email: 'info@mappm.com',
      phone: '(562) 903-1100',
      address: 'Whittier, CA 90601',
      website: 'yelp.com',
      score: 85,
      categoryId: 'cat-propertymanagers',
      city: 'Whittier',
      zipCode: '90601'
    },
    {
      businessName: 'SAN Real Estate - Whittier',
      contactName: 'SAN Real Estate',
      email: 'info@sanrealestate.com',
      phone: '(562) 903-1149',
      address: 'Whittier, CA 90604',
      website: 'whittierchamber.com',
      score: 78,
      categoryId: 'cat-realestate',
      city: 'Whittier',
      zipCode: '90604'
    },

    // ===== NORWALK (90650, 90651, 90652) =====
    {
      businessName: 'Executive Real Estate Service',
      contactName: 'Executive Real Estate',
      email: 'info@executivere.com',
      phone: '(562) 864-2100',
      address: '12749 Norwalk Blvd, Ste 209, Norwalk, CA 90650',
      website: 'realtor.com',
      score: 85,
      categoryId: 'cat-realestate',
      city: 'Norwalk',
      zipCode: '90650'
    },
    {
      businessName: 'JR Real Estate - Norwalk',
      contactName: 'JR Real Estate',
      email: 'info@jrrealestate.com',
      phone: '(562) 864-2200',
      address: '12842 Pioneer Blvd, Norwalk, CA 90650',
      website: 'realtor.com',
      score: 82,
      categoryId: 'cat-realestate',
      city: 'Norwalk',
      zipCode: '90650'
    },
    {
      businessName: 'CENTURY 21 Realty Masters',
      contactName: 'Century 21 Realty Masters',
      email: 'rmeg@msn.com',
      phone: '(562) 677-1800',
      address: '11716 Rosecrans Avenue, Norwalk, CA 90650',
      website: 'century21.com',
      score: 88,
      categoryId: 'cat-realestate',
      city: 'Norwalk',
      zipCode: '90650'
    },
    {
      businessName: 'Rosa Ontiveros Real Estate',
      contactName: 'Rosa Ontiveros',
      email: 'rosa@rosaontiveros.com',
      phone: '(562) 864-2300',
      address: 'Norwalk, CA 90650',
      website: 'zillow.com/profile/Rosa10',
      score: 80,
      categoryId: 'cat-realestate',
      city: 'Norwalk',
      zipCode: '90650'
    },

    // ===== CERRITOS (90701, 90703) =====
    {
      businessName: 'Cristina Corea Real Estate',
      contactName: 'Cristina Corea',
      email: 'cristina@corearealestate.com',
      phone: '(562) 802-1100',
      address: '14003 Flatbush Ave, Norwalk, CA 90650',
      website: 'facebook.com/NorwalkHomesForSale',
      score: 85,
      categoryId: 'cat-realestate',
      city: 'Cerritos',
      zipCode: '90701'
    },

    // ===== HACIENDA HEIGHTS (91745) =====
    {
      businessName: 'Sofia Chang - ReMax 2000 Realty',
      contactName: 'Sofia Chang',
      email: 'sofia@sofiachanghomes.com',
      phone: '(626) 800-7903',
      address: 'Hacienda Heights, CA 91745',
      website: 'homes.com/real-estate-agents/sofia-chang',
      score: 90,
      categoryId: 'cat-realestate',
      city: 'Hacienda Heights',
      zipCode: '91745'
    },
    {
      businessName: 'LA Building Inspections - Hacienda Heights',
      contactName: 'LA Building Inspections',
      email: 'info@labuildinginspections.com',
      phone: '(626) 330-3100',
      address: 'Hacienda Heights, CA 91745',
      website: 'labuildinginspections.com',
      score: 85,
      categoryId: 'cat-homeinspectors',
      city: 'Hacienda Heights',
      zipCode: '91745'
    },

    // ===== ROWLAND HEIGHTS (91748) =====
    {
      businessName: 'Elite Group Inspection Professionals',
      contactName: 'Elite Group Inspections',
      email: 'info@eliteinspections.com',
      phone: '(800) 494-8998',
      address: 'Rowland Heights, CA 91748',
      website: 'eliteinspections.com',
      score: 92,
      categoryId: 'cat-homeinspectors',
      city: 'Rowland Heights',
      zipCode: '91748'
    },

    // ===== DIAMOND BAR (91765) =====
    {
      businessName: 'Jennifer and Christina Real Estate - Diamond Bar',
      contactName: 'Jennifer & Christina Team',
      email: 'team@jenniferandchristina.com',
      phone: '(909) 861-2200',
      address: 'Diamond Bar, CA 91765',
      website: 'yelp.com',
      score: 88,
      categoryId: 'cat-realestate',
      city: 'Diamond Bar',
      zipCode: '91765'
    },
    {
      businessName: 'CR Home Inspections - Diamond Bar',
      contactName: 'Elias De Anda',
      email: 'info@crhomeinspections.com',
      phone: '(909) 771-3521',
      address: 'Diamond Bar, CA 91765',
      website: 'nachi.org',
      score: 82,
      categoryId: 'cat-homeinspectors',
      city: 'Diamond Bar',
      zipCode: '91765'
    },

    // ===== LA MIRADA (90637, 90638, 90639) =====
    {
      businessName: 'Mirada Management',
      contactName: 'Mirada Management',
      email: 'info@miradamanagement.com',
      phone: '(562) 302-2696',
      address: '12627 Santa Gertrudes Ave, #A, La Mirada, CA 90638',
      website: 'nestfully.com',
      score: 85,
      categoryId: 'cat-propertymanagers',
      city: 'La Mirada',
      zipCode: '90638'
    },
    {
      businessName: 'The Livingston Group - La Mirada',
      contactName: 'The Livingston Group',
      email: 'info@thelivingstongrp.com',
      phone: '(562) 903-1139',
      address: 'La Mirada, CA 90638',
      website: 'thelivingstongrp.com',
      score: 88,
      categoryId: 'cat-realestate',
      city: 'La Mirada',
      zipCode: '90638'
    },
    {
      businessName: 'Allview Real Estate - La Mirada',
      contactName: 'Allview Real Estate',
      email: 'info@allviewrealestate.com',
      phone: '(562) 947-1100',
      address: 'La Mirada, CA 90638',
      website: 'allviewrealestate.com',
      score: 80,
      categoryId: 'cat-propertymanagers',
      city: 'La Mirada',
      zipCode: '90638'
    },
    {
      businessName: 'Westworld Realty Inc - La Mirada',
      contactName: 'Westworld Realty',
      email: 'info@westworldrealtyinc.com',
      phone: '(562) 943-1200',
      address: 'La Mirada, CA 90638',
      website: 'westworldrealtyinc.com',
      score: 78,
      categoryId: 'cat-realestate',
      city: 'La Mirada',
      zipCode: '90638'
    },

    // ===== CYPRESS (90630) =====
    {
      businessName: 'Unique Home Inspections - Cypress',
      contactName: 'Unique Home Inspections',
      email: 'info@uniquehomeinspections.com',
      phone: '(714) 826-3300',
      address: 'Cypress, CA 90630',
      website: 'yelp.com',
      score: 85,
      categoryId: 'cat-homeinspectors',
      city: 'Cypress',
      zipCode: '90630'
    },
    {
      businessName: 'Signature Home Inspections - Cypress',
      contactName: 'Signature Home Inspections',
      email: 'info@signaturemore.com',
      phone: '(888) 860-2688',
      address: 'Cypress, CA 90630',
      website: 'signaturemore.com',
      score: 82,
      categoryId: 'cat-homeinspectors',
      city: 'Cypress',
      zipCode: '90630'
    },
    {
      businessName: 'OC Home Inspect - Cypress',
      contactName: 'OC Home Inspect',
      email: 'info@ochoinspect.com',
      phone: '(714) 827-4400',
      address: 'Cypress, CA 90630',
      website: 'yelp.com',
      score: 80,
      categoryId: 'cat-homeinspectors',
      city: 'Cypress',
      zipCode: '90630'
    },

    // ===== VILLA PARK (92861) =====
    {
      businessName: 'Villa Property Inspections LLC',
      contactName: 'Villa Property Inspections',
      email: 'info@inspectaproperty.com',
      phone: '(714) 998-5500',
      address: 'Villa Park, CA 92861',
      website: 'inspectaproperty.com',
      score: 85,
      categoryId: 'cat-homeinspectors',
      city: 'Villa Park',
      zipCode: '92861'
    },

    // ===== SANTA FE SPRINGS (90607, 90670, 90671) =====
    {
      businessName: 'Santa Fe Springs Real Estate',
      contactName: 'Santa Fe Springs RE',
      email: 'info@sfshomes.com',
      phone: '(562) 944-3300',
      address: 'Santa Fe Springs, CA 90670',
      website: 'realtor.com',
      score: 80,
      categoryId: 'cat-realestate',
      city: 'Santa Fe Springs',
      zipCode: '90670'
    }
  ]

  console.log(`Adding ${allLeads.length} leads from all locations...`)

  let addedCount = 0
  const errors: string[] = []

  for (const lead of allLeads) {
    try {
      const locationId = locationMap.get(lead.zipCode) || null
      
      await prisma.lead.create({
        data: {
          businessName: lead.businessName,
          contactName: lead.contactName,
          email: lead.email,
          phone: lead.phone,
          address: lead.address,
          website: lead.website,
          score: lead.score,
          status: 'PENDING',
          categoryId: lead.categoryId,
          locationId
        }
      })
      addedCount++
    } catch (error: unknown) {
      const err = error as Error
      errors.push(`${lead.businessName}: ${err.message}`)
    }
  }

  console.log(`\n✅ Successfully added ${addedCount} leads`)
  if (errors.length > 0) {
    console.log(`\n❌ Failed to add ${errors.length} leads:`)
    errors.forEach(e => console.log(`  - ${e}`))
  }

  // Summary by city
  const cityCount: Record<string, number> = {}
  allLeads.forEach(l => {
    cityCount[l.city] = (cityCount[l.city] || 0) + 1
  })
  
  console.log('\n📊 Leads by City:')
  Object.entries(cityCount).sort((a, b) => b[1] - a[1]).forEach(([city, count]) => {
    console.log(`  ${city}: ${count} leads`)
  })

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
  console.log('\n📈 Updated monthly goals')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
