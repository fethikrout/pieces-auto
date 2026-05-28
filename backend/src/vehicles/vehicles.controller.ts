import { Controller, Get, Query, Param } from '@nestjs/common'
import { ApiTags, ApiQuery } from '@nestjs/swagger'
import { VehiclesService } from './vehicles.service'

@ApiTags('Vehicles')
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly service: VehiclesService) {}

  // ─── Cascade manuelle ─────────────────────────────────────────────────────

  @Get('makes')
  getMakes() {
    return this.service.getMakes()
  }

  @Get('makes/:makeId/models')
  getModels(@Param('makeId') makeId: string) {
    return this.service.getModels(makeId)
  }

  @Get('models/:modelId/years')
  getYears(@Param('modelId') modelId: string) {
    return this.service.getYears(modelId)
  }

  @Get('years/:yearId/engines')
  getEngines(@Param('yearId') yearId: string) {
    return this.service.getEngines(yearId)
  }

  // ─── Identification ───────────────────────────────────────────────────────

  @Get('lookup')
  @ApiQuery({ name: 'plate', required: true, example: '123 TU 4567' })
  lookup(@Query('plate') plate: string) {
    return this.service.lookup(plate)
  }

  @Get('vin')
  @ApiQuery({ name: 'vin', required: true, example: 'VF3LBBHZB9S123456' })
  lookupVin(@Query('vin') vin: string) {
    return this.service.lookupVin(vin)
  }
}
