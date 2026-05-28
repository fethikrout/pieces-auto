import { Module } from '@nestjs/common'
import { ScheduleModule } from '@nestjs/schedule'
import { StockModule } from '../stock/stock.module'
import { SyncService } from './sync.service'

@Module({
  imports: [ScheduleModule.forRoot(), StockModule],
  providers: [SyncService],
})
export class SyncModule {}
