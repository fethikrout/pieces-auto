import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const makes = await prisma.vehicleMake.findMany({
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(makes)
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
