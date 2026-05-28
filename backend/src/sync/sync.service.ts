import { Injectable, Logger } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import { StockService } from '../stock/stock.service'

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name)

  constructor(private readonly stock: StockService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async syncStockCron() {
    this.logger.log('Cron — starting stock sync')
    const result = await this.stock.syncAll()
    this.logger.log(`Cron — stock sync complete: ${JSON.stringify(result)}`)
  }
}
