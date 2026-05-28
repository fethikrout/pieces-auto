import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { slugify } from '../common/slugify'

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.category.findMany({
      include: { parent: true, _count: { select: { products: true } } },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    })
  }

  async create(data: { name: string; description?: string; imageUrl?: string; parentId?: string; sortOrder?: number }) {
    const baseSlug = slugify(data.name)
    let slug = baseSlug
    let i = 1
    while (await this.prisma.category.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${i++}`
    }
    return this.prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description || null,
        imageUrl: data.imageUrl || null,
        parentId: data.parentId || null,
        sortOrder: data.sortOrder ?? 0,
      },
    })
  }

  async update(id: string, data: { name?: string; description?: string; imageUrl?: string; parentId?: string; sortOrder?: number; slug?: string }) {
    const existing = await this.prisma.category.findUnique({ where: { id } })
    if (!existing) throw new NotFoundException(`Category ${id} not found`)
    return this.prisma.category.update({ where: { id }, data: data as any })
  }

  async remove(id: string) {
    const existing = await this.prisma.category.findUnique({ where: { id } })
    if (!existing) throw new NotFoundException(`Category ${id} not found`)
    await this.prisma.category.delete({ where: { id } })
    return { ok: true }
  }
}
