import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common'
import { ApiTags, ApiSecurity } from '@nestjs/swagger'
import { CategoriesService } from './categories.service'
import { ApiKeyGuard } from '../auth/guards/api-key.guard'

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}

  @Get()
  findAll() {
    return this.service.findAll()
  }

  @Post()
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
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
