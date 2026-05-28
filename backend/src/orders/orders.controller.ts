import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiSecurity } from '@nestjs/swagger'
import { OrdersService } from './orders.service'
import { ApiKeyGuard } from '../auth/guards/api-key.guard'

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  @Get()
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  findAll(
    @Query('page') page?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.service.findAll(page ? parseInt(page) : 1, 20, status, search)
  }

  @Get(':id')
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  findById(@Param('id') id: string) {
    return this.service.findById(id)
  }

  @Post()
  create(@Body() body: any) {
    return this.service.create(body)
  }

  @Put(':id')
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(id, body)
  }

  @Delete(':id')
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  remove(@Param('id') id: string) {
    return this.service.remove(id)
  }
}
