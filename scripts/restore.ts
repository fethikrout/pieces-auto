/**
 * Restore depuis un backup JSON + images
 * Usage : npm run db:restore           → dernier backup
 *         npm run db:restore 2026-05-28_14-30  → backup spécifique
 *
 * ⚠️  EFFACE toutes les données avant de restaurer.
 */
import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()
const BACKUPS_DIR = path.join(__dirname, '..', 'backups')
const PUBLIC_IMAGES = path.join(__dirname, '..', 'public', 'images')

function read<T>(dir: string, name: string): T[] {
  const file = path.join(dir, `${name}.json`)
  if (!fs.existsSync(file)) return []
  return JSON.parse(fs.readFileSync(file, 'utf-8'))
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

function latestBackup(): string | null {
  if (!fs.existsSync(BACKUPS_DIR)) return null
  const dirs = fs.readdirSync(BACKUPS_DIR)
    .filter(d => fs.statSync(path.join(BACKUPS_DIR, d)).isDirectory())
    .filter(d => fs.existsSync(path.join(BACKUPS_DIR, d, 'meta.json')))
    .sort()
  return dirs.length ? dirs[dirs.length - 1] : null
}

async function main() {
  const tag = process.argv[2] ?? latestBackup()
  if (!tag) {
    console.error('❌ Aucun backup trouvé dans backups/')
    process.exit(1)
  }

  const backupDir = path.join(BACKUPS_DIR, tag)
  if (!fs.existsSync(backupDir)) {
    console.error(`❌ Backup introuvable : backups/${tag}/`)
    process.exit(1)
  }

  const meta = JSON.parse(fs.readFileSync(path.join(backupDir, 'meta.json'), 'utf-8'))
  console.log(`🔄 Restauration du backup : ${tag}`)
  console.log(`   Créé le ${new Date(meta.createdAt).toLocaleString('fr-FR')}`)
  console.log(`   ${meta.totalRows} enregistrements, ${meta.imageCount} images\n`)

  // ── 1. Purge dans l'ordre inverse des dépendances ─────────────────────────
  console.log('🗑️  Suppression des données existantes...')
  await prisma.quoteItem.deleteMany()
  await prisma.quote.deleteMany()
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.vehicleCompatibility.deleteMany()
  await prisma.savedVehicle.deleteMany()
  await prisma.address.deleteMany()
  await prisma.product.deleteMany()
  await prisma.vehicleEngine.deleteMany()
  await prisma.vehicleYear.deleteMany()
  await prisma.vehicleModel.deleteMany()
  await prisma.vehicleMake.deleteMany()
  await prisma.category.deleteMany()
  await prisma.brand.deleteMany()
  await prisma.article.deleteMany()
  await prisma.slide.deleteMany()
  await prisma.promoCode.deleteMany()
  await prisma.session.deleteMany()
  await prisma.account.deleteMany()
  await prisma.user.deleteMany()

  // ── 2. Restauration dans l'ordre des dépendances ──────────────────────────
  const insert = async (label: string, data: any[], fn: (rows: any[]) => Promise<any>) => {
    if (!data.length) return
    await fn(data)
    console.log(`  ✓ ${label.padEnd(25)} ${data.length} enregistrements`)
  }

  await insert('users',                 read(backupDir, 'users'),
    rows => prisma.user.createMany({ data: rows, skipDuplicates: true }))

  await insert('categories',            read(backupDir, 'categories'),
    rows => prisma.category.createMany({ data: rows, skipDuplicates: true }))

  await insert('brands',                read(backupDir, 'brands'),
    rows => prisma.brand.createMany({ data: rows, skipDuplicates: true }))

  await insert('vehicle_makes',         read(backupDir, 'vehicle_makes'),
    rows => prisma.vehicleMake.createMany({ data: rows, skipDuplicates: true }))

  await insert('vehicle_models',        read(backupDir, 'vehicle_models'),
    rows => prisma.vehicleModel.createMany({ data: rows, skipDuplicates: true }))

  await insert('vehicle_years',         read(backupDir, 'vehicle_years'),
    rows => prisma.vehicleYear.createMany({ data: rows, skipDuplicates: true }))

  await insert('vehicle_engines',       read(backupDir, 'vehicle_engines'),
    rows => prisma.vehicleEngine.createMany({ data: rows, skipDuplicates: true }))

  await insert('products',              read(backupDir, 'products'),
    rows => prisma.product.createMany({ data: rows, skipDuplicates: true }))

  await insert('vehicle_compatibility', read(backupDir, 'vehicle_compatibility'),
    rows => prisma.vehicleCompatibility.createMany({ data: rows, skipDuplicates: true }))

  await insert('slides',                read(backupDir, 'slides'),
    rows => prisma.slide.createMany({ data: rows, skipDuplicates: true }))

  await insert('promo_codes',           read(backupDir, 'promo_codes'),
    rows => prisma.promoCode.createMany({ data: rows, skipDuplicates: true }))

  // Articles : parents d'abord, enfants ensuite (self-relation)
  const articles: any[] = read(backupDir, 'articles')
  const parents = articles.filter(a => !a.parentId)
  const children = articles.filter(a => a.parentId)
  await insert('articles (parents)',    parents,
    rows => prisma.article.createMany({ data: rows, skipDuplicates: true }))
  await insert('articles (enfants)',    children,
    rows => prisma.article.createMany({ data: rows, skipDuplicates: true }))

  await insert('addresses',            read(backupDir, 'addresses'),
    rows => prisma.address.createMany({ data: rows, skipDuplicates: true }))

  await insert('saved_vehicles',       read(backupDir, 'saved_vehicles'),
    rows => prisma.savedVehicle.createMany({ data: rows, skipDuplicates: true }))

  await insert('orders',               read(backupDir, 'orders'),
    rows => prisma.order.createMany({ data: rows, skipDuplicates: true }))

  await insert('order_items',          read(backupDir, 'order_items'),
    rows => prisma.orderItem.createMany({ data: rows, skipDuplicates: true }))

  await insert('quotes',               read(backupDir, 'quotes'),
    rows => prisma.quote.createMany({ data: rows, skipDuplicates: true }))

  await insert('quote_items',          read(backupDir, 'quote_items'),
    rows => prisma.quoteItem.createMany({ data: rows, skipDuplicates: true }))

  // ── 3. Restauration des images ────────────────────────────────────────────
  const imagesBackupDir = path.join(backupDir, 'images')
  if (fs.existsSync(imagesBackupDir)) {
    copyDirRecursive(imagesBackupDir, PUBLIC_IMAGES)
    console.log(`  ✓ ${'images'.padEnd(25)} ${meta.imageCount} fichiers restaurés`)
  }

  console.log(`\n✅ Restauration terminée depuis backups/${tag}/`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
