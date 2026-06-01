import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { Prisma } from '@prisma/client'

export interface CreateOrderDto {
  items: { productId: string; qty: number }[]
  paymentMethod: string
  deliveryMode?: string
  shippingAddress?: any
  userId?: string
  guestEmail?: string
  guestName?: string
  guestPhone?: string
  promoCode?: string
}

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async findAll(page = 1, limit = 20, status?: string, search?: string) {
    const where: Prisma.OrderWhereInput = {}
    if (status) where.status = status as any
    if (search) {
      where.OR = [
        { guestName: { contains: search, mode: 'insensitive' } },
        { guestEmail: { contains: search, mode: 'insensitive' } },
        { user: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }
    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: { user: true, items: { include: { product: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.order.count({ where }),
    ])
    return { orders, total, page, pages: Math.ceil(total / limit) }
  }

  async findById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { user: true, address: true, items: { include: { product: true } } },
    })
    if (!order) throw new NotFoundException(`Order ${id} not found`)
    return order
  }

  async create(dto: CreateOrderDto) {
    if (!dto.items?.length) throw new BadRequestException('Panier vide')

    // Vérifier si l'utilisateur est PRO
    let isPro = false
    if (dto.userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: dto.userId },
        select: { role: true },
      })
      isPro = user?.role === 'PRO' || user?.role === 'ADMIN' || user?.role === 'WEBMASTER'
    }

    const productIds = dto.items.map((i) => i.productId)
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    })

    const VAT = 1.19
    const orderItems = dto.items.map((item) => {
      const product = products.find((p) => p.id === item.productId)
      if (!product) throw new BadRequestException(`Produit introuvable: ${item.productId}`)
      if (product.stockQty < item.qty) throw new BadRequestException(`Stock insuffisant: ${product.name}`)

      // Priorité : tarif PRO > promo particuliers > prix normal
      const useProPrice   = isPro && product.isProPromo && product.priceProHt
      const usePromoPrice = !useProPrice && (product as any).isPromo && (product as any).promoPriceHt

      const unitPriceHt = useProPrice
        ? product.priceProHt!
        : usePromoPrice
        ? (product as any).promoPriceHt
        : product.priceHt

      const unitPrice = useProPrice
        ? Number(product.priceProHt) * VAT
        : usePromoPrice
        ? Number((product as any).promoPriceHt) * VAT
        : Number(product.priceTtc)

      return {
        productId: product.id,
        qty: item.qty,
        unitPrice,
        unitPriceHt,
      }
    })

    const totalTtc = orderItems.reduce((s, i) => s + Number(i.unitPrice) * i.qty, 0)
    const totalHt = orderItems.reduce((s, i) => s + Number(i.unitPriceHt) * i.qty, 0)

    const order = await this.prisma.order.create({
      data: {
        userId: dto.userId || undefined,
        guestEmail: !dto.userId ? dto.guestEmail : undefined,
        guestName: !dto.userId ? dto.guestName : undefined,
        guestPhone: !dto.userId ? dto.guestPhone : undefined,
        paymentMethod: dto.paymentMethod as any,
        deliveryMode: (dto.deliveryMode as any) ?? 'STANDARD',
        shippingAddress: dto.shippingAddress,
        totalHt,
        totalTtc,
        items: { create: orderItems },
      },
      include: { items: true },
    })

    await Promise.all(
      orderItems.map((item) =>
        this.prisma.product.update({
          where: { id: item.productId },
          data: { stockQty: { decrement: item.qty } },
        }),
      ),
    )

    return { orderId: order.id }
  }

  async update(id: string, data: any) {
    await this.findById(id)
    return this.prisma.order.update({ where: { id }, data })
  }

  async remove(id: string) {
    await this.findById(id)
    await this.prisma.order.delete({ where: { id } })
    return { ok: true }
  }
}
