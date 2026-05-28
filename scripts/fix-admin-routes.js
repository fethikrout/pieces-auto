const fs = require('fs')
const path = require('path')

const files = [
  'src/app/api/admin/articles/route.ts',
  'src/app/api/admin/articles/[id]/route.ts',
  'src/app/api/admin/brands/route.ts',
  'src/app/api/admin/brands/[id]/route.ts',
  'src/app/api/admin/categories/route.ts',
  'src/app/api/admin/categories/[id]/route.ts',
  'src/app/api/admin/customers/route.ts',
  'src/app/api/admin/orders/route.ts',
  'src/app/api/admin/orders/[id]/route.ts',
  'src/app/api/admin/products/route.ts',
  'src/app/api/admin/products/[id]/route.ts',
]

const OLD = `async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).!['ADMIN', 'WEBMASTER'].includes(role)) return false
  return true
}`

const NEW = `async function requireAdmin() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || !['ADMIN', 'WEBMASTER'].includes(role)) return false
  return true
}`

for (const f of files) {
  const full = path.join(__dirname, '..', f)
  let content = fs.readFileSync(full, 'utf8')
  if (content.includes(OLD)) {
    content = content.replace(OLD, NEW)
    fs.writeFileSync(full, content)
    console.log('Fixed:', f)
  } else {
    console.log('Already OK or not found:', f)
  }
}
