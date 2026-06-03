import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, Headers } from '@nestjs/common'
import { ApiTags, ApiSecurity } from '@nestjs/swagger'
import { UsersService } from './users.service'
import { ApiKeyGuard } from '../auth/guards/api-key.guard'

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Get()
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  findAll(@Query('page') page?: string, @Query('search') search?: string) {
    return this.service.findAll(page ? parseInt(page) : 1, 20, search)
  }

  @Patch(':id/role')
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  changeRole(
    @Param('id') id: string,
    @Body('role') role: string,
    @Headers('x-user-role') callerRole: string,
  ) {
    return this.service.changeRole(id, role, callerRole || 'CLIENT')
  }

  @Patch(':id/validate-pro')
  @ApiSecurity('api-key')
  @UseGuards(ApiKeyGuard)
  validatePro(@Param('id') id: string) {
    return this.service.validatePro(id)
  }

  @Post('register')
  register(@Body() body: any) {
    return this.service.register(body)
  }
}
