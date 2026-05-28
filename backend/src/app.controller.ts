import { Controller, Get } from '@nestjs/common'

@Controller()
export class AppController {
  @Get()
  health() {
    return { status: 'ok', backend: 'TAXI 86 Pièces Auto API', version: '1.0' }
  }
}
