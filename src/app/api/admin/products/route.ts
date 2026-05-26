import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { slugify } from '@/lib/utils'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') return false
  return true
}

export async function GET(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const search = searchParams.get('search') || ''
  const categoryId = searchParams.get('categoryId') || ''
  const brandId = searchParams.get('brandId') || ''
  const limit = 20

  const where: any = {}
  if (search) where.OR = [
    { name: { contains: search, mode: 'insensitive' } },
    { refOem: { contains: search, mode: 'insensitive' } },
    { refInternal: { contains: search, mode: 'insensitive' } },
  ]
  if (categoryId) where.categoryId = categoryId
  if (brandId) where.brandId = brandId

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true, brand: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ])

  return NextResponse.json({ products, total, page, pages: Math.ceil(total / limit) })
}

export async function POST(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { name, refOem, refInternal, brandId, categoryId, priceHt, priceTtc, priceProHt,
    stockQty, description, images, isActive, isFeatured } = body

  if (!name || !priceHt || !priceTtc) {
    return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 })
  }

  const baseSlug = slugify(name)
  let slug = baseSlug
  let i = 1
  while (await prisma.product.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${i++}`
  }

  const product = await prisma.product.create({
    data: {
      slug,
      name,
      refOem: refOem || null,
      refInternal: refInternal || null,
      brandId: brandId || null,
      categoryId: categoryId || null,
      priceHt,
      priceTtc,
      priceProHt: priceProHt || null,
      stockQty: stockQty ?? 0,
      description: description || null,
      images: images || [],
      isActive: isActive ?? true,
      isFeatured: isFeatured ?? false,
    },
  })

  return NextResponse.json(product, { status: 201 })
}
