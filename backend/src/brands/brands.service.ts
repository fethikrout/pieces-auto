import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class BrandsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.brand.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    })
  }

  async create(name: string, logoUrl?: string) {
    if (!name) throw new ConflictException('Nom requis')
    return this.prisma.brand.create({ data: { name, logoUrl: logoUrl || null } })
  }

  async update(id: string, name?: string, logoUrl?: string) {
    const existing = await this.prisma.brand.findUnique({ where: { id } })
    if (!existing) throw new NotFoundException(`Brand ${id} not found`)
    return this.prisma.brand.update({
      where: { id },
      data: { ...(name && { name }), logoUrl: logoUrl !== undefined ? logoUrl || null : existing.logoUrl },
    })
  }

  async remove(id: string) {
    const existing = await this.prisma.brand.findUnique({ where: { id } })
    if (!existing) throw new NotFoundException(`Brand ${id} not found`)
    await this.prisma.brand.delete({ where: { id } })
    return { ok: true }
  }
}
