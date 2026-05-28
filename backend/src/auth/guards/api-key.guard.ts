import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Request } from 'express'

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>()
    const key = req.headers['x-api-key']
    if (!key || key !== this.config.get('apiKey')) {
      throw new UnauthorizedException('Invalid API key')
    }
    return true
  }
}
