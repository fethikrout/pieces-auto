import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class SlidesService {
  constructor(private prisma: PrismaService) {}

  findAll(activeOnly = false) {
    return this.prisma.slide.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: { sortOrder: 'asc' },
    })
  }

  async create(data: any) {
    return this.prisma.slide.create({
      data: {
        title: data.title,
        subtitle: data.subtitle || null,
        description: data.description || null,
        badge: data.badge || null,
        bigText: data.bigText || null,
        ctaLabel: data.ctaLabel || 'Voir plus',
        ctaHref: data.ctaHref || '/catalogue',
        image: data.image || null,
        overlayDark: data.overlayDark ?? true,
        sortOrder: data.sortOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    })
  }

  async update(id: string, data: any) {
    const existing = await this.prisma.slide.findUnique({ where: { id } })
    if (!existing) throw new NotFoundException(`Slide ${id} not found`)
    return this.prisma.slide.update({
      where: { id },
      data: {
        title: data.title ?? existing.title,
        subtitle: data.subtitle !== undefined ? data.subtitle || null : existing.subtitle,
        description: data.description !== undefined ? data.description || null : existing.description,
        badge: data.badge !== undefined ? data.badge || null : existing.badge,
        bigText: data.bigText !== undefined ? data.bigText || null : existing.bigText,
        ctaLabel: data.ctaLabel || existing.ctaLabel,
        ctaHref: data.ctaHref || existing.ctaHref,
        image: data.image !== undefined ? data.image || null : existing.image,
        overlayDark: data.overlayDark ?? existing.overlayDark,
        sortOrder: data.sortOrder ?? existing.sortOrder,
        isActive: data.isActive ?? existing.isActive,
      },
    })
  }

  async remove(id: string) {
    const existing = await this.prisma.slide.findUnique({ where: { id } })
    if (!existing) throw new NotFoundException(`Slide ${id} not found`)
    await this.prisma.slide.delete({ where: { id } })
    return { ok: true }
  }
}
