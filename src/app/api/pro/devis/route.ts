import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { societe, contact, email, telephone, message, lignes } = body

    if (!contact || !email || !telephone) {
      return NextResponse.json({ error: 'Champs obligatoires manquants' }, { status: 400 })
    }

    const validLignes = (lignes ?? []).filter((l: any) => l.designation || l.refOem)
    if (validLignes.length === 0) {
      return NextResponse.json({ error: 'Aucune pièce renseignée' }, { status: 400 })
    }

    await prisma.quote.create({
      data: {
        companyName: societe || null,
        contactName: contact,
        email,
        phone: telephone,
        message: message || null,
        status: 'PENDING',
        items: {
          create: validLignes.map((l: any) => ({
            name: l.designation || l.refOem || 'Pièce',
            reference: l.refOem || null,
            qty: parseInt(l.qty) || 1,
            vehicule: l.vehicule || null,
          })),
        },
      },
    })

    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Erreur serveur' }, { status: 500 })
  }
}
