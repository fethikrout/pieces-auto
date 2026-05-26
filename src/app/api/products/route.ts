import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const q = searchParams.get('q')
  const category = searchParams.get('category')
  const page = parseInt(searchParams.get('page') ?? '1')
  const perPage = 24

  const where: any = { isActive: true }
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { refOem: { contains: q, mode: 'insensitive' } },
    ]
  }
  if (category) {
    where.category = { slug: category }
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { brand: true, category: true },
      skip: (page - 1) * perPage,
      take: perPage,
      orderBy: { isFeatured: 'desc' },
    }),
    prisma.product.count({ where }),
  ])

  return NextResponse.json({ products, total, page, perPage })
}
