import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET — liste tous les slides
export async function GET() {
  try {
    const slides = await prisma.slide.findMany({
      orderBy: { sortOrder: 'asc' },
    })
    return NextResponse.json(slides)
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST — créer un slide
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const slide = await prisma.slide.create({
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
    return NextResponse.json(slide, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Erreur création' }, { status: 500 })
  }
}
