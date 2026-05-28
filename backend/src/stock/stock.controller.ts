import { Controller, Post, Body, Headers, UnauthorizedException, UseGuards } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiSecurity } from '@nestjs/swagger'
import { ConfigService } from '@nestjs/config'
import { StockService, StockItem } from './stock.service'
import { ApiKeyGuard } from '../auth/guards/api-key.guard'

@ApiTags('Stock')
@Controller('stock')
export class StockController {
  constructor(
    private readonly service: StockService,
    private readonly config: ConfigService,
  ) {}

  @Post('sync')
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  @ApiOperation({ summary: 'Trigger full stock sync from external API' })
  sync() {
    return this.service.syncAll()
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Receive stock update webhook (HMAC signature)' })
  async webhook(
    @Headers('x-webhook-secret') secret: string,
    @Body() items: StockItem[],
  ) {
    const expected = this.config.get<string>('stock.webhookSecret')
    if (expected && secret !== expected) {
      throw new UnauthorizedException('Invalid webhook secret')
    }
    return this.service.applyWebhook(items)
  }
}
