import { Controller, Get, Post, Body, Query, Param, UseGuards } from '@nestjs/common'
import { ApiTags, ApiSecurity } from '@nestjs/swagger'
import { QuotesService } from './quotes.service'
import { ApiKeyGuard } from '../auth/guards/api-key.guard'

@ApiTags('Quotes')
@Controller('quotes')
export class QuotesController {
  constructor(private readonly service: QuotesService) {}

  @Post()
  create(@Body() body: any) {
    return this.service.create(body)
  }

  @Get()
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  findAll(@Query('page') page?: string) {
    return this.service.findAll(page ? parseInt(page) : 1)
  }

  @Get('my/:userId')
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  findByUser(@Param('userId') userId: string) {
    return this.service.findByUser(userId)
  }
}
