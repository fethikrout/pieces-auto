import { Module } from '@nestjs/common'
import { HttpModule } from '@nestjs/axios'
import { TecdocService } from './tecdoc.service'
import { TecdocController } from './tecdoc.controller'

@Module({
  imports: [HttpModule],
  controllers: [TecdocController],
  providers: [TecdocService],
  exports: [TecdocService],
})
export class TecdocModule {}
