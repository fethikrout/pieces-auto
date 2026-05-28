import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { slugify } from '../common/slugify'

@Injectable()
export class ArticlesService {
  constructor(private prisma: PrismaService) {}

  async findAll(page = 1, limit = 20) {
    const [articles, total] = await Promise.all([
      this.prisma.article.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.article.count(),
    ])
    return { articles, total, page, pages: Math.ceil(total / limit) }
  }

  findPublished() {
    return this.prisma.article.findMany({
      where: { isPublished: true, parentId: null },
      include: { children: { where: { isPublished: true }, select: { id: true, title: true, slug: true } } },
      orderBy: { publishedAt: 'desc' },
    })
  }

  async findById(id: string) {
    const article = await this.prisma.article.findUnique({ where: { id } })
    if (!article) throw new NotFoundException(`Article ${id} not found`)
    return article
  }

  async findBySlug(slug: string) {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: {
        parent: { select: { id: true, title: true, slug: true } },
        children: { where: { isPublished: true }, select: { id: true, title: true, slug: true } },
      },
    })
    if (!article) throw new NotFoundException(`Article ${slug} not found`)
    return article
  }

  async create(data: { title: string; content: string; slug?: string; excerpt?: string; imageUrl?: string; isPublished?: boolean; parentId?: string }) {
    const baseSlug = data.slug ? slugify(data.slug) : slugify(data.title)
    let slug = baseSlug
    let i = 1
    while (await this.prisma.article.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${i++}`
    }
    if (data.parentId) {
      const parent = await this.prisma.article.findUnique({ where: { id: data.parentId } })
      if (!parent) throw new BadRequestException('Page parente introuvable')
    }
    return this.prisma.article.create({
      data: {
        slug,
        title: data.title,
        excerpt: data.excerpt || null,
        content: data.content,
        imageUrl: data.imageUrl || null,
        isPublished: data.isPublished ?? false,
        publishedAt: data.isPublished ? new Date() : null,
        parentId: data.parentId || null,
      },
    })
  }

  async update(id: string, data: { title?: string; slug?: string; excerpt?: string; content?: string; imageUrl?: string; isPublished?: boolean; parentId?: string }) {
    const existing = await this.findById(id)
    const newSlug = data.slug ? slugify(data.slug) : existing.slug

    if (newSlug !== existing.slug) {
      const conflict = await this.prisma.article.findUnique({ where: { slug: newSlug } })
      if (conflict) throw new ConflictException(`Le slug "${newSlug}" est déjà utilisé`)
    }
    if (data.parentId && data.parentId !== existing.parentId) {
      if (data.parentId === id) throw new BadRequestException('Une page ne peut pas être son propre parent')
      const parent = await this.prisma.article.findUnique({ where: { id: data.parentId } })
      if (!parent) throw new BadRequestException('Page parente introuvable')
      if (parent.parentId === id) throw new BadRequestException('Boucle de parenté détectée')
    }
    const publishedAt = data.isPublished && !existing.publishedAt ? new Date() : existing.publishedAt ?? null
    return this.prisma.article.update({
      where: { id },
      data: {
        title: data.title ?? existing.title,
        slug: newSlug,
        excerpt: data.excerpt !== undefined ? data.excerpt || null : existing.excerpt,
        content: data.content ?? existing.content,
        imageUrl: data.imageUrl !== undefined ? data.imageUrl || null : existing.imageUrl,
        isPublished: data.isPublished ?? existing.isPublished,
        publishedAt: data.isPublished ? publishedAt : null,
        parentId: data.parentId !== undefined ? data.parentId || null : existing.parentId,
      },
    })
  }

  async remove(id: string) {
    await this.findById(id)
    await this.prisma.article.delete({ where: { id } })
    return { ok: true }
  }
}
