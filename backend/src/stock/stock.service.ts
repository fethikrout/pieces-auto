import { Injectable, Logger } from '@nestjs/common'
import { HttpService } from '@nestjs/axios'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '../prisma/prisma.service'
import { firstValueFrom } from 'rxjs'

export interface StockItem {
  refOem: string
  refInternal?: string
  qty: number
}

@Injectable()
export class StockService {
  private readonly logger = new Logger(StockService.name)

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  private get baseUrl() {
    return this.config.get<string>('stock.apiUrl')
  }

  private get headers() {
    return { 'x-api-key': this.config.get<string>('stock.apiKey') }
  }

  async fetchAll(): Promise<StockItem[]> {
    if (!this.baseUrl) {
      this.logger.warn('Stock API URL not configured')
      return []
    }

    try {
      const res = await firstValueFrom(
        this.http.get<StockItem[]>(`${this.baseUrl}/stock`, { headers: this.headers }),
      )
      return res.data
    } catch (err) {
      this.logger.error('Stock fetchAll error', err?.message)
      return []
    }
  }

  async syncAll() {
    const items = await this.fetchAll()
    if (!items.length) return { synced: 0, notFound: 0 }

    let synced = 0
    let notFound = 0

    for (const item of items) {
      const product = await this.prisma.product.findFirst({
        where: {
          OR: [
            ...(item.refOem ? [{ refOem: item.refOem }] : []),
            ...(item.refInternal ? [{ refInternal: item.refInternal }] : []),
          ],
        },
      })

      if (!product) {
        notFound++
        continue
      }

      await this.prisma.product.update({
        where: { id: product.id },
        data: { stockQty: item.qty },
      })
      synced++
    }

    this.logger.log(`Stock sync done — synced: ${synced}, not found: ${notFound}`)
    return { synced, notFound }
  }

  applyWebhook(items: StockItem[]) {
    return this.applyUpdates(items)
  }

  private async applyUpdates(items: StockItem[]) {
    let synced = 0
    for (const item of items) {
      const product = await this.prisma.product.findFirst({
        where: {
          OR: [
            ...(item.refOem ? [{ refOem: item.refOem }] : []),
            ...(item.refInternal ? [{ refInternal: item.refInternal }] : []),
          ],
        },
      })
      if (!product) continue
      await this.prisma.product.update({ where: { id: product.id }, data: { stockQty: item.qty } })
      synced++
    }
    return { synced }
  }
}
