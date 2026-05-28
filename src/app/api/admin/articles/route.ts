import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { slugify } from '@/lib/utils'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') return false
  return true
}

export async function GET(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = 20

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.article.count(),
  ])

  return NextResponse.json({ articles, total, page, pages: Math.ceil(total / limit) })
}

export async function POST(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { title, slug: rawSlug, excerpt, content, imageUrl, isPublished, parentId } = body

  if (!title || !content) {
    return NextResponse.json({ error: 'Titre et contenu requis' }, { status: 400 })
  }

  const baseSlug = rawSlug ? slugify(rawSlug) : slugify(title)
  let slug = baseSlug
  let i = 1
  while (await prisma.article.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${i++}`
  }

  if (parentId) {
    const parent = await prisma.article.findUnique({ where: { id: parentId } })
    if (!parent) return NextResponse.json({ error: 'Page parente introuvable' }, { status: 400 })
  }

  const article = await prisma.article.create({
    data: {
      slug,
      title,
      excerpt: excerpt || null,
      content,
      imageUrl: imageUrl || null,
      isPublished: isPublished ?? false,
      publishedAt: isPublished ? new Date() : null,
      parentId: parentId || null,
    },
  })

  return NextResponse.json(article, { status: 201 })
}
