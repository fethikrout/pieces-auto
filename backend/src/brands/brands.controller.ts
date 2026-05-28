import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiSecurity } from '@nestjs/swagger'
import { BrandsService } from './brands.service'
import { ApiKeyGuard } from '../auth/guards/api-key.guard'

@ApiTags('Brands')
@Controller('brands')
export class BrandsController {
  constructor(private readonly service: BrandsService) {}

  @Get()
  @ApiOperation({ summary: 'List all brands with product count' })
  findAll() {
    return this.service.findAll()
  }

  @Post()
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  create(@Body() body: { name: string; logoUrl?: string }) {
    return this.service.create(body.name, body.logoUrl)
  }

  @Put(':id')
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  update(@Param('id') id: string, @Body() body: { name?: string; logoUrl?: string }) {
    return this.service.update(id, body.name, body.logoUrl)
  }

  @Delete(':id')
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  remove(@Param('id') id: string) {
    return this.service.remove(id)
  }
}
