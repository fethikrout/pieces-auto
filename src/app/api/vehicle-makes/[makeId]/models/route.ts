import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_req: Request, { params }: { params: { makeId: string } }) {
  try {
    const models = await prisma.vehicleModel.findMany({
      where: { makeId: params.makeId },
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(models)
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
