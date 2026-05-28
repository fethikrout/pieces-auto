import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiSecurity } from '@nestjs/swagger'
import { ArticlesService } from './articles.service'
import { ApiKeyGuard } from '../auth/guards/api-key.guard'

@ApiTags('Articles')
@Controller('articles')
export class ArticlesController {
  constructor(private readonly service: ArticlesService) {}

  @Get()
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  findAll(@Query('page') page?: string) {
    return this.service.findAll(page ? parseInt(page) : 1)
  }

  @Get('public')
  findPublished() {
    return this.service.findPublished()
  }

  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.service.findBySlug(slug)
  }

  @Get(':id')
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  findById(@Param('id') id: string) {
    return this.service.findById(id)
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
