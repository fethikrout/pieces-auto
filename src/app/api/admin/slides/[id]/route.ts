import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// PUT — modifier un slide
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const slide = await prisma.slide.update({
      where: { id: params.id },
      data: {
        title: body.title,
        subtitle: body.subtitle || null,
        description: body.description || null,
        badge: body.badge || null,
        bigText: body.bigText || null,
        ctaLabel: body.ctaLabel || 'Voir plus',
        ctaHref: body.ctaHref || '/catalogue',
        image: body.image || null,
        overlayDark: body.overlayDark ?? true,
        sortOrder: body.sortOrder ?? 0,
        isActive: body.isActive ?? true,
      },
    })
    return NextResponse.json(slide)
  } catch {
    return NextResponse.json({ error: 'Erreur modification' }, { status: 500 })
  }
}

// DELETE — supprimer un slide
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.slide.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Erreur suppression' }, { status: 500 })
  }
}
