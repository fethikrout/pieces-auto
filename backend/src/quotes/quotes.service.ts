import { Injectable, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class QuotesService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    societe?: string
    contact: string
    email: string
    telephone: string
    message?: string
    lignes: { designation?: string; refOem?: string; qty?: number; vehicule?: string }[]
  }) {
    if (!data.contact || !data.email || !data.telephone) {
      throw new BadRequestException('Champs obligatoires manquants')
    }
    const validLignes = (data.lignes ?? []).filter((l) => l.designation || l.refOem)
    if (!validLignes.length) throw new BadRequestException('Aucune pièce renseignée')

    await this.prisma.quote.create({
      data: {
        companyName: data.societe || null,
        contactName: data.contact,
        email: data.email,
        phone: data.telephone,
        message: data.message || null,
        status: 'PENDING',
        items: {
          create: validLignes.map((l) => ({
            name: l.designation || l.refOem || 'Pièce',
            reference: l.refOem || null,
            qty: parseInt(String(l.qty)) || 1,
            vehicule: l.vehicule || null,
          })),
        },
      },
    })
    return { ok: true }
  }

  findAll(page = 1, limit = 20) {
    return this.prisma.quote.findMany({
      include: { items: true, user: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    })
  }
}
