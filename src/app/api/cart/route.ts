import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

async function getUserId(req: NextRequest): Promise<string | null> {
  const session = await getServerSession(authOptions)
  return (session?.user as any)?.id ?? null
}

// GET /api/cart — load cart for logged-in user
export async function GET(req: NextRequest) {
  const userId = await getUserId(req)
  if (!userId) return NextResponse.json([])

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: { product: true } } },
  })

  if (!cart) return NextResponse.json([])

  const items = cart.items.map((item) => ({
    productId: item.productId,
    qty: item.qty,
    name: item.product.name,
    slug: item.product.slug,
    priceTtc: parseFloat(item.product.priceTtc.toString()),
    image: item.product.images[0] ?? null,
    refOem: item.product.refOem ?? null,
  }))

  return NextResponse.json(items)
}

// POST /api/cart — sync items (replaces all cart items)
export async function POST(req: NextRequest) {
  const userId = await getUserId(req)
  if (!userId) return NextResponse.json({ ok: false }, { status: 401 })

  const { items } = await req.json() as { items: { productId: string; qty: number }[] }

  await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
    })
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } })
    if (items.length > 0) {
      await tx.cartItem.createMany({
        data: items.map((i) => ({ cartId: cart.id, productId: i.productId, qty: i.qty })),
      })
    }
  })

  return NextResponse.json({ ok: true })
}

// DELETE /api/cart — clear cart
export async function DELETE(req: NextRequest) {
  const userId = await getUserId(req)
  if (!userId) return NextResponse.json({ ok: false }, { status: 401 })

  await prisma.cart.deleteMany({ where: { userId } })
  return NextResponse.json({ ok: true })
}
