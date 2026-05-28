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

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const article = await prisma.article.findUnique({ where: { id: params.id } })
  if (!article) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(article)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { title, slug: rawSlug, excerpt, content, imageUrl, isPublished, parentId } = body

  const existing = await prisma.article.findUnique({ where: { id: params.id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const newSlug = rawSlug ? slugify(rawSlug) : existing.slug

  if (newSlug !== existing.slug) {
    const conflict = await prisma.article.findUnique({ where: { slug: newSlug } })
    if (conflict) return NextResponse.json({ error: `Le slug "${newSlug}" est déjà utilisé` }, { status: 409 })
  }

  if (parentId && parentId !== existing.parentId) {
    if (parentId === params.id) return NextResponse.json({ error: 'Une page ne peut pas être son propre parent' }, { status: 400 })
    const parent = await prisma.article.findUnique({ where: { id: parentId } })
    if (!parent) return NextResponse.json({ error: 'Page parente introuvable' }, { status: 400 })
    if (parent.parentId === params.id) return NextResponse.json({ error: 'Impossible : boucle de parenté détectée' }, { status: 400 })
  }

  const publishedAt = isPublished && !existing.publishedAt ? new Date() : existing.publishedAt ?? null

  const article = await prisma.article.update({
    where: { id: params.id },
    data: {
      title,
      slug: newSlug,
      excerpt: excerpt || null,
      content,
      imageUrl: imageUrl || null,
      isPublished: isPublished ?? false,
      publishedAt: isPublished ? publishedAt : null,
      parentId: parentId ?? null,
    },
  })

  return NextResponse.json(article)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.article.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
