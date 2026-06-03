import { Injectable, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { MailService } from '../mail/mail.service'

@Injectable()
export class QuotesService {
  constructor(private prisma: PrismaService, private mail: MailService) {}

  async create(data: {
    societe?: string
    contact: string
    email: string
    telephone: string
    message?: string
    userId?: string
    lignes: { designation?: string; refOem?: string; qty?: number; vehicule?: string }[]
  }) {
    if (!data.contact || !data.email || !data.telephone) {
      throw new BadRequestException('Champs obligatoires manquants')
    }
    const validLignes = (data.lignes ?? []).filter((l) => l.designation || l.refOem)
    if (!validLignes.length) throw new BadRequestException('Aucune pièce renseignée')

    const quote = await this.prisma.quote.create({
      data: {
        userId: data.userId || null,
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

    const ref = quote.id.slice(-8).toUpperCase()
    this.mail.sendQuoteReceived(data.email, data.contact, ref).catch(() => {})

    return { ok: true }
  }

  findByUser(userId: string) {
    return this.prisma.quote.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    })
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
