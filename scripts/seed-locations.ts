import { db } from '../src/lib/db'

// All target locations from user's request
const LOCATIONS = [
  // Orange County
  { zipCode: '92831', city: 'Fullerton', area: 'High-Volume', description: 'North Orange County' },
  { zipCode: '92832', city: 'Fullerton', area: 'High-Volume', description: 'Downtown Fullerton' },
  { zipCode: '92833', city: 'Fullerton', area: 'High-Volume', description: 'West Fullerton' },
  { zipCode: '92834', city: 'Fullerton', area: 'High-Volume', description: 'Fullerton' },
  { zipCode: '92835', city: 'Fullerton', area: 'High-Volume', description: 'Fullerton' },
  { zipCode: '92836', city: 'Fullerton', area: 'High-Volume', description: 'Fullerton' },
  { zipCode: '92837', city: 'Fullerton', area: 'High-Volume', description: 'Fullerton' },
  { zipCode: '92838', city: 'Fullerton', area: 'High-Volume', description: 'Fullerton' },
  
  { zipCode: '92801', city: 'Anaheim', area: 'High-Volume', description: 'North Anaheim' },
  { zipCode: '92802', city: 'Anaheim', area: 'High-Volume', description: 'Anaheim' },
  { zipCode: '92804', city: 'Anaheim', area: 'High-Volume', description: 'West Anaheim' },
  { zipCode: '92805', city: 'Anaheim', area: 'High-Volume', description: 'Central Anaheim' },
  { zipCode: '92806', city: 'Anaheim', area: 'High-Volume', description: 'Anaheim' },
  { zipCode: '92807', city: 'Anaheim', area: 'High-Volume', description: 'East Anaheim' },
  
  { zipCode: '92821', city: 'Brea', area: 'Affluent', description: 'Brea' },
  { zipCode: '92822', city: 'Brea', area: 'Affluent', description: 'Brea' },
  { zipCode: '92823', city: 'Brea', area: 'Affluent', description: 'Brea' },
  
  { zipCode: '92870', city: 'Placentia', area: 'Affluent', description: 'Placentia' },
  { zipCode: '92871', city: 'Placentia', area: 'Affluent', description: 'Placentia' },
  
  { zipCode: '92885', city: 'Yorba Linda', area: 'Affluent', description: 'Yorba Linda' },
  { zipCode: '92886', city: 'Yorba Linda', area: 'Affluent', description: 'Yorba Linda' },
  { zipCode: '92887', city: 'Yorba Linda', area: 'Affluent', description: 'Yorba Linda' },
  
  { zipCode: '90631', city: 'La Habra', area: 'High-Volume', description: 'La Habra' },
  { zipCode: '90632', city: 'La Habra', area: 'High-Volume', description: 'La Habra' },
  { zipCode: '90633', city: 'La Habra', area: 'High-Volume', description: 'La Habra' },
  
  { zipCode: '90620', city: 'Buena Park', area: 'High-Volume', description: 'Buena Park' },
  { zipCode: '90621', city: 'Buena Park', area: 'High-Volume', description: 'Buena Park' },
  { zipCode: '90622', city: 'Buena Park', area: 'High-Volume', description: 'Buena Park' },
  { zipCode: '90623', city: 'Buena Park', area: 'High-Volume', description: 'Buena Park' },
  { zipCode: '90624', city: 'Buena Park', area: 'High-Volume', description: 'Buena Park' },
  
  { zipCode: '92865', city: 'Orange', area: 'Affluent', description: 'Orange' },
  { zipCode: '92866', city: 'Orange', area: 'Affluent', description: 'Orange' },
  { zipCode: '92867', city: 'Orange', area: 'Affluent', description: 'Orange' },
  { zipCode: '92868', city: 'Orange', area: 'Affluent', description: 'Orange' },
  { zipCode: '92869', city: 'Orange', area: 'Affluent', description: 'Orange' },
  
  { zipCode: '90680', city: 'Stanton', area: 'High-Volume', description: 'Stanton' },
  { zipCode: '90630', city: 'Cypress', area: 'Affluent', description: 'Cypress' },
  { zipCode: '92861', city: 'Villa Park', area: 'Affluent', description: 'Villa Park' },
  
  // Los Angeles County
  { zipCode: '90637', city: 'La Mirada', area: 'High-Volume', description: 'La Mirada - LA County' },
  { zipCode: '90638', city: 'La Mirada', area: 'High-Volume', description: 'La Mirada - LA County' },
  { zipCode: '90639', city: 'La Mirada', area: 'High-Volume', description: 'La Mirada - LA County' },
  
  { zipCode: '90601', city: 'Whittier', area: 'High-Volume', description: 'Whittier - LA County' },
  { zipCode: '90602', city: 'Whittier', area: 'High-Volume', description: 'Whittier - LA County' },
  { zipCode: '90603', city: 'Whittier', area: 'High-Volume', description: 'Whittier - LA County' },
  { zipCode: '90604', city: 'Whittier', area: 'High-Volume', description: 'Whittier - LA County' },
  { zipCode: '90605', city: 'Whittier', area: 'High-Volume', description: 'Whittier - LA County' },
  
  { zipCode: '90607', city: 'Santa Fe Springs', area: 'High-Volume', description: 'Santa Fe Springs - LA County' },
  { zipCode: '90670', city: 'Santa Fe Springs', area: 'High-Volume', description: 'Santa Fe Springs - LA County' },
  { zipCode: '90671', city: 'Santa Fe Springs', area: 'High-Volume', description: 'Santa Fe Springs - LA County' },
  
  { zipCode: '90650', city: 'Norwalk', area: 'High-Volume', description: 'Norwalk - LA County' },
  { zipCode: '90651', city: 'Norwalk', area: 'High-Volume', description: 'Norwalk - LA County' },
  { zipCode: '90652', city: 'Norwalk', area: 'High-Volume', description: 'Norwalk - LA County' },
  
  { zipCode: '90701', city: 'Cerritos', area: 'Affluent', description: 'Cerritos - LA County' },
  { zipCode: '90703', city: 'Cerritos', area: 'Affluent', description: 'Cerritos - LA County' },
  
  { zipCode: '91745', city: 'Hacienda Heights', area: 'Affluent', description: 'Hacienda Heights - LA County' },
  { zipCode: '91748', city: 'Rowland Heights', area: 'Affluent', description: 'Rowland Heights - LA County' },
  { zipCode: '91765', city: 'Diamond Bar', area: 'Affluent', description: 'Diamond Bar - LA County' },
]

async function main() {
  console.log('Seeding locations...')
  
  let created = 0
  let existing = 0
  
  for (const location of LOCATIONS) {
    try {
      const existingLocation = await db.targetLocation.findUnique({
        where: { zipCode: location.zipCode }
      })
      
      if (!existingLocation) {
        await db.targetLocation.create({
          data: location
        })
        created++
        console.log(`✓ Created: ${location.city} - ${location.zipCode}`)
      } else {
        existing++
        console.log(`- Exists: ${location.city} - ${location.zipCode}`)
      }
    } catch (error) {
      console.error(`Error processing ${location.zipCode}:`, error)
    }
  }
  
  console.log(`\nDone! Created: ${created}, Existing: ${existing}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
