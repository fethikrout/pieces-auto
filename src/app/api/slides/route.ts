import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const slides = await prisma.slide.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: {
        id: true,
        title: true,
        subtitle: true,
        description: true,
        badge: true,
        bigText: true,
        ctaLabel: true,
        ctaHref: true,
        image: true,
        overlayDark: true,
      },
    })
    return NextResponse.json(slides)
  } catch {
    return NextResponse.json([], { status: 200 })
  }
}
