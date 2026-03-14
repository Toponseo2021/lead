import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const locations = [
    // Orange County - Fullerton (already exists, adding more)
    { zipCode: '92836', city: 'Fullerton', area: 'High-Volume' },
    { zipCode: '92837', city: 'Fullerton', area: 'High-Volume' },
    { zipCode: '92838', city: 'Fullerton', area: 'High-Volume' },
    
    // Brea (Affluent)
    { zipCode: '92821', city: 'Brea', area: 'Affluent' },
    { zipCode: '92822', city: 'Brea', area: 'Affluent' },
    { zipCode: '92823', city: 'Brea', area: 'Affluent' },
    
    // Placentia (High-Volume)
    { zipCode: '92870', city: 'Placentia', area: 'High-Volume' },
    { zipCode: '92871', city: 'Placentia', area: 'High-Volume' },
    
    // La Habra (High-Volume)
    { zipCode: '90631', city: 'La Habra', area: 'High-Volume' },
    { zipCode: '90632', city: 'La Habra', area: 'High-Volume' },
    { zipCode: '90633', city: 'La Habra', area: 'High-Volume' },
    
    // Buena Park (High-Volume)
    { zipCode: '90620', city: 'Buena Park', area: 'High-Volume' },
    { zipCode: '90621', city: 'Buena Park', area: 'High-Volume' },
    { zipCode: '90622', city: 'Buena Park', area: 'High-Volume' },
    { zipCode: '90623', city: 'Buena Park', area: 'High-Volume' },
    { zipCode: '90624', city: 'Buena Park', area: 'High-Volume' },
    
    // Orange (Affluent/High-Volume)
    { zipCode: '92868', city: 'Orange', area: 'High-Volume' },
    { zipCode: '92869', city: 'Orange', area: 'High-Volume' },
    
    // Stanton (High-Volume)
    { zipCode: '90680', city: 'Stanton', area: 'High-Volume' },
    
    // Cypress (High-Volume)
    { zipCode: '90630', city: 'Cypress', area: 'High-Volume' },
    
    // Villa Park (Affluent)
    { zipCode: '92861', city: 'Villa Park', area: 'Affluent' },
    
    // Los Angeles County
    // La Mirada (High-Volume)
    { zipCode: '90637', city: 'La Mirada', area: 'High-Volume' },
    { zipCode: '90638', city: 'La Mirada', area: 'High-Volume' },
    { zipCode: '90639', city: 'La Mirada', area: 'High-Volume' },
    
    // Whittier (High-Volume)
    { zipCode: '90601', city: 'Whittier', area: 'High-Volume' },
    { zipCode: '90602', city: 'Whittier', area: 'High-Volume' },
    { zipCode: '90603', city: 'Whittier', area: 'High-Volume' },
    { zipCode: '90604', city: 'Whittier', area: 'High-Volume' },
    { zipCode: '90605', city: 'Whittier', area: 'High-Volume' },
    
    // Santa Fe Springs (High-Volume)
    { zipCode: '90607', city: 'Santa Fe Springs', area: 'High-Volume' },
    { zipCode: '90670', city: 'Santa Fe Springs', area: 'High-Volume' },
    { zipCode: '90671', city: 'Santa Fe Springs', area: 'High-Volume' },
    
    // Norwalk (High-Volume)
    { zipCode: '90650', city: 'Norwalk', area: 'High-Volume' },
    { zipCode: '90651', city: 'Norwalk', area: 'High-Volume' },
    { zipCode: '90652', city: 'Norwalk', area: 'High-Volume' },
    
    // Cerritos (High-Volume)
    { zipCode: '90701', city: 'Cerritos', area: 'High-Volume' },
    { zipCode: '90703', city: 'Cerritos', area: 'High-Volume' },
    
    // Hacienda Heights (Growing)
    { zipCode: '91745', city: 'Hacienda Heights', area: 'Growing' },
    
    // Rowland Heights (Growing)
    { zipCode: '91748', city: 'Rowland Heights', area: 'Growing' },
    
    // Diamond Bar (Growing)
    { zipCode: '91765', city: 'Diamond Bar', area: 'Growing' }
  ]

  let added = 0
  for (const loc of locations) {
    const existing = await prisma.targetLocation.findUnique({
      where: { zipCode: loc.zipCode }
    })
    
    if (!existing) {
      await prisma.targetLocation.create({
        data: loc
      })
      added++
    }
  }

  console.log(`Added ${added} new target locations`)
  
  const total = await prisma.targetLocation.count()
  console.log(`Total locations in database: ${total}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
