import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiSecurity } from '@nestjs/swagger'
import { SlidesService } from './slides.service'
import { ApiKeyGuard } from '../auth/guards/api-key.guard'

@ApiTags('Slides')
@Controller('slides')
export class SlidesController {
  constructor(private readonly service: SlidesService) {}

  @Get()
  findAll(@Query('activeOnly') activeOnly?: string) {
    return this.service.findAll(activeOnly === 'true')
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
