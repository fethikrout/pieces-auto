import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_req: Request, { params }: { params: { modelId: string } }) {
  try {
    const years = await prisma.vehicleYear.findMany({
      where: { modelId: params.modelId },
      orderBy: { year: 'desc' },
    })
    return NextResponse.json(years)
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
