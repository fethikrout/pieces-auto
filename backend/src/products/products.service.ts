import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateProductDto } from './dto/create-product.dto'
import { UpdateProductDto } from './dto/update-product.dto'
import { SearchProductDto } from './dto/search-product.dto'
import { Prisma } from '@prisma/client'

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async search(dto: SearchProductDto) {
    const { q, categoryId, brandId, refOem, make, model, year, isActive, isFeatured, page = 1, limit = 20 } = dto

    const where: Prisma.ProductWhereInput = {
      ...(isActive !== undefined && { isActive }),
      ...(isFeatured !== undefined && { isFeatured }),
      ...(categoryId && { categoryId }),
      ...(brandId && { brandId }),
      ...(refOem && { refOem: { contains: refOem, mode: 'insensitive' } }),
      ...(q && {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { refOem: { contains: q, mode: 'insensitive' } },
          { refInternal: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
        ],
      }),
      ...(make || model || year
        ? {
            vehicleCompatibility: {
              some: {
                ...(make && { make: { contains: make, mode: 'insensitive' } }),
                ...(model && { model: { contains: model, mode: 'insensitive' } }),
                ...(year && { yearFrom: { lte: year }, yearTo: { gte: year } }),
              },
            },
          }
        : {}),
    }

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: { brand: true, category: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.product.count({ where }),
    ])

    return { items, total, page, pages: Math.ceil(total / limit) }
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { brand: true, category: true, vehicleCompatibility: true },
    })
    if (!product) throw new NotFoundException(`Product ${id} not found`)
    return product
  }

  async findBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: { brand: true, category: true, vehicleCompatibility: true },
    })
    if (!product) throw new NotFoundException(`Product ${slug} not found`)
    return product
  }

  async create(dto: CreateProductDto) {
    const exists = await this.prisma.product.findUnique({ where: { slug: dto.slug } })
    if (exists) throw new ConflictException(`Slug "${dto.slug}" already in use`)

    return this.prisma.product.create({
      data: {
        ...dto,
        priceHt: dto.priceHt,
        priceTtc: dto.priceTtc,
        priceProHt: dto.priceProHt ?? null,
        stockQty: dto.stockQty ?? 0,
        images: dto.images ?? [],
        isActive: dto.isActive ?? true,
        isFeatured: dto.isFeatured ?? false,
      },
    })
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.findById(id)
    if (dto.slug) {
      const conflict = await this.prisma.product.findFirst({
        where: { slug: dto.slug, NOT: { id } },
      })
      if (conflict) throw new ConflictException(`Slug "${dto.slug}" already in use`)
    }
    return this.prisma.product.update({ where: { id }, data: dto as any })
  }

  async updateStock(id: string, qty: number) {
    await this.findById(id)
    return this.prisma.product.update({ where: { id }, data: { stockQty: qty } })
  }

  async remove(id: string) {
    await this.findById(id)
    await this.prisma.product.delete({ where: { id } })
    return { ok: true }
  }
}
