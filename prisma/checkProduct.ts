import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const product = await prisma.product.findUnique({
    where: { slug: 'peinture-voiture-maxmayer-rouge-500ml' },
    include: { brand: true, category: true },
  })

  if (!product) {
    console.log('Produit non trouvé')
  } else {
    console.log(JSON.stringify(product, null, 2))
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
