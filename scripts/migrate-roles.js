const { PrismaClient } = require('../node_modules/@prisma/client')
const p = new PrismaClient()

async function run() {
  await p.$executeRawUnsafe(`ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'CLIENT'`)
  await p.$executeRawUnsafe(`ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'WEBMASTER'`)
  const count = await p.$executeRawUnsafe(`UPDATE users SET role = 'CLIENT' WHERE role = 'CUSTOMER'`)
  console.log('Utilisateurs migrés CUSTOMER → CLIENT :', count)
}

run()
  .then(() => { console.log('OK'); process.exit(0) })
  .catch(e => { console.error(e.message); process.exit(1) })
  .finally(() => p.$disconnect())
