import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') return false
  return true
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { category: true, brand: true, vehicleCompatibility: true },
  })
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(product)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { name, refOem, refInternal, brandId, categoryId, priceHt, priceTtc, priceProHt,
    stockQty, description, images, isActive, isFeatured } = body

  const product = await prisma.product.update({
    where: { id: params.id },
    data: {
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

  return NextResponse.json(product)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.product.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
