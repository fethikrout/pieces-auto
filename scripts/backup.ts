/**
 * Backup complet : DB (JSON) + images
 * Usage : npm run db:backup
 * Crée : backups/YYYY-MM-DD_HH-mm/  avec un fichier JSON par modèle + dossier images/
 */
import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()

const BACKUPS_DIR = path.join(__dirname, '..', 'backups')
const PUBLIC_IMAGES = path.join(__dirname, '..', 'public', 'images')

function timestamp() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}_${String(d.getHours()).padStart(2, '0')}-${String(d.getMinutes()).padStart(2, '0')}`
}

function copyDirRecursive(src: string, dest: string) {
  if (!fs.existsSync(src)) return
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name)
    const d = path.join(dest, entry.name)
    if (entry.isDirectory()) copyDirRecursive(s, d)
    else fs.copyFileSync(s, d)
  }
}

async function main() {
  const tag = timestamp()
  const outDir = path.join(BACKUPS_DIR, tag)
  fs.mkdirSync(outDir, { recursive: true })

  const models: { name: string; fetch: () => Promise<any> }[] = [
    { name: 'users',                  fetch: () => prisma.user.findMany() },
    { name: 'categories',             fetch: () => prisma.category.findMany() },
    { name: 'brands',                 fetch: () => prisma.brand.findMany() },
    { name: 'vehicle_makes',          fetch: () => prisma.vehicleMake.findMany() },
    { name: 'vehicle_models',         fetch: () => prisma.vehicleModel.findMany() },
    { name: 'vehicle_years',          fetch: () => prisma.vehicleYear.findMany() },
    { name: 'vehicle_engines',        fetch: () => prisma.vehicleEngine.findMany() },
    { name: 'products',               fetch: () => prisma.product.findMany() },
    { name: 'vehicle_compatibility',  fetch: () => prisma.vehicleCompatibility.findMany() },
    { name: 'slides',                 fetch: () => prisma.slide.findMany() },
    { name: 'promo_codes',            fetch: () => prisma.promoCode.findMany() },
    { name: 'articles',               fetch: () => prisma.article.findMany() },
    { name: 'addresses',              fetch: () => prisma.address.findMany() },
    { name: 'saved_vehicles',         fetch: () => prisma.savedVehicle.findMany() },
    { name: 'orders',                 fetch: () => prisma.order.findMany() },
    { name: 'order_items',            fetch: () => prisma.orderItem.findMany() },
    { name: 'quotes',                 fetch: () => prisma.quote.findMany() },
    { name: 'quote_items',            fetch: () => prisma.quoteItem.findMany() },
  ]

  let totalRows = 0
  for (const { name, fetch } of models) {
    const data = await fetch()
    fs.writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(data, null, 2))
    console.log(`  ✓ ${name.padEnd(25)} ${data.length} enregistrements`)
    totalRows += data.length
  }

  // Backup images
  const imagesBackupDir = path.join(outDir, 'images')
  copyDirRecursive(PUBLIC_IMAGES, imagesBackupDir)
  const imageCount = countFiles(imagesBackupDir)

  // Metadata
  fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify({
    createdAt: new Date().toISOString(),
    tag,
    totalRows,
    imageCount,
  }, null, 2))

  console.log(`\n✅ Backup créé : backups/${tag}/`)
  console.log(`   ${totalRows} enregistrements, ${imageCount} images`)
}

function countFiles(dir: string): number {
  if (!fs.existsSync(dir)) return 0
  let count = 0
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) count += countFiles(path.join(dir, entry.name))
    else count++
  }
  return count
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
