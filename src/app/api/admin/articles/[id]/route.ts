import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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
  const { title, excerpt, content, imageUrl, isPublished } = body

  const existing = await prisma.article.findUnique({ where: { id: params.id } })
  const publishedAt = isPublished && !existing?.publishedAt ? new Date() : existing?.publishedAt ?? null

  const article = await prisma.article.update({
    where: { id: params.id },
    data: {
      title,
      excerpt: excerpt || null,
      content,
      imageUrl: imageUrl || null,
      isPublished: isPublished ?? false,
      publishedAt: isPublished ? publishedAt : null,
    },
  })

  return NextResponse.json(article)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.article.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
