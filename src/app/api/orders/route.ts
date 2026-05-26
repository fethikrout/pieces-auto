import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const session = await getServerSession(authOptions)

    const {
      items,
      paymentMethod,
      deliveryMode,
      shippingAddress,
      guestEmail,
      guestName,
      guestPhone,
      promoCode,
    } = body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Panier vide' }, { status: 400 })
    }

    // Fetch products to get current prices
    const productIds = items.map((i: any) => i.productId)
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    })

    const orderItems = items.map((item: any) => {
      const product = products.find((p) => p.id === item.productId)
      if (!product) throw new Error(`Produit introuvable: ${item.productId}`)
      if (product.stockQty < item.qty) throw new Error(`Stock insuffisant: ${product.name}`)
      return {
        productId: product.id,
        qty: item.qty,
        unitPrice: product.priceTtc,
        unitPriceHt: product.priceHt,
      }
    })

    const totalTtc = orderItems.reduce(
      (sum: number, item: any) => sum + parseFloat(item.unitPrice) * item.qty,
      0
    )
    const totalHt = orderItems.reduce(
      (sum: number, item: any) => sum + parseFloat(item.unitPriceHt) * item.qty,
      0
    )

    const order = await prisma.order.create({
      data: {
        userId: session?.user ? (session.user as any).id : undefined,
        guestEmail: !session?.user ? guestEmail : undefined,
        guestName: !session?.user ? guestName : undefined,
        guestPhone: !session?.user ? guestPhone : undefined,
        paymentMethod,
        deliveryMode: deliveryMode ?? 'STANDARD',
        shippingAddress,
        totalHt,
        totalTtc,
        items: { create: orderItems },
      },
      include: { items: true },
    })

    // Decrement stock
    await Promise.all(
      orderItems.map((item: any) =>
        prisma.product.update({
          where: { id: item.productId },
          data: { stockQty: { decrement: item.qty } },
        })
      )
    )

    return NextResponse.json({ orderId: order.id }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Erreur' }, { status: 500 })
  }
}
