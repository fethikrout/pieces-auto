import { Controller, Get, Query, UseGuards, Delete } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiSecurity } from '@nestjs/swagger'
import { TecdocService } from './tecdoc.service'
import { ApiKeyGuard } from '../auth/guards/api-key.guard'

@ApiTags('TecDoc')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
@Controller('tecdoc')
export class TecdocController {
  constructor(private readonly service: TecdocService) {}

  @Get('makes')
  @ApiOperation({ summary: 'List vehicle makes from TecDoc' })
  getMakes() {
    return this.service.getMakes()
  }

  @Get('models')
  @ApiOperation({ summary: 'List models for a make' })
  getModels(@Query('makeId') makeId: string) {
    return this.service.getModels(makeId)
  }

  @Get('parts')
  @ApiOperation({ summary: 'Search parts by ref OEM / vehicle' })
  searchParts(
    @Query('refOem') refOem?: string,
    @Query('makeId') makeId?: string,
    @Query('modelId') modelId?: string,
    @Query('categoryId') categoryId?: string,
  ) {
    return this.service.searchParts({ refOem, makeId, modelId, categoryId })
  }

  @Delete('cache')
  @ApiOperation({ summary: 'Purge TecDoc in-memory cache' })
  clearCache() {
    this.service.clearCache()
    return { ok: true }
  }
}
