import { Injectable, NotFoundException, ForbiddenException, BadRequestException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { MailService } from '../mail/mail.service'
import * as bcrypt from 'bcryptjs'

const ALLOWED_ROLES = ['CLIENT', 'PRO', 'ADMIN', 'WEBMASTER']

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService, private mail: MailService) {}

  async findAll(page = 1, limit = 20, search?: string) {
    const where: any = {}
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ]
    }
    const [customers, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: { _count: { select: { orders: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ])
    return { customers, total, page, pages: Math.ceil(total / limit) }
  }

  async changeRole(id: string, newRole: string, callerRole: string) {
    if (!ALLOWED_ROLES.includes(newRole)) {
      throw new BadRequestException('Rôle invalide')
    }
    if (['ADMIN', 'WEBMASTER'].includes(newRole) && callerRole !== 'WEBMASTER') {
      throw new ForbiddenException('Seul un Webmaster peut attribuer ce rôle')
    }
    const user = await this.prisma.user.findUnique({ where: { id } })
    if (!user) throw new NotFoundException(`User ${id} not found`)
    return this.prisma.user.update({
      where: { id },
      data: { role: newRole as any },
      select: { id: true, name: true, email: true, role: true },
    })
  }

  async validatePro(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } })
    if (!user) throw new NotFoundException(`User ${id} not found`)
    if (user.role !== 'PRO') throw new BadRequestException('L\'utilisateur doit avoir le rôle PRO')

    const updated = await this.prisma.user.update({
      where: { id },
      data: { isProValidated: true },
      select: { id: true, name: true, email: true, role: true, isProValidated: true },
    })

    this.mail.sendProValidated(updated.email, updated.name || 'Professionnel').catch(() => {})
    return updated
  }

  async register(data: { name: string; email: string; password: string; phone?: string; role?: string }) {
    if (!data.name || !data.email || !data.password) {
      throw new BadRequestException('Champs obligatoires manquants')
    }
    const existing = await this.prisma.user.findUnique({ where: { email: data.email } })
    if (existing) throw new ConflictException('Un compte existe déjà avec cet email')
    const hashed = await bcrypt.hash(data.password, 10)
    await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: hashed,
        phone: data.phone || undefined,
        role: data.role === 'PRO' ? 'PRO' : 'CLIENT',
      },
    })
    return { ok: true }
  }
}
