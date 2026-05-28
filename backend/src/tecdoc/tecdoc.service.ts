import { Injectable, Logger } from '@nestjs/common'
import { HttpService } from '@nestjs/axios'
import { ConfigService } from '@nestjs/config'
import { firstValueFrom } from 'rxjs'

@Injectable()
export class TecdocService {
  private readonly logger = new Logger(TecdocService.name)
  private readonly cache = new Map<string, { data: any; expiresAt: number }>()
  private readonly cacheTtlMs = 3600_000 // 1 hour

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  private getCached(key: string) {
    const entry = this.cache.get(key)
    if (entry && Date.now() < entry.expiresAt) return entry.data
    this.cache.delete(key)
    return null
  }

  private setCached(key: string, data: any) {
    this.cache.set(key, { data, expiresAt: Date.now() + this.cacheTtlMs })
  }

  private get baseUrl() {
    return this.config.get<string>('tecdoc.apiUrl')
  }

  private get headers() {
    return { 'x-api-key': this.config.get<string>('tecdoc.apiKey') }
  }

  async getMakes() {
    const cacheKey = 'makes'
    const cached = this.getCached(cacheKey)
    if (cached) return cached

    if (!this.baseUrl) {
      this.logger.warn('TecDoc API URL not configured — returning empty makes')
      return []
    }

    try {
      const res = await firstValueFrom(
        this.http.get(`${this.baseUrl}/makes`, { headers: this.headers }),
      )
      this.setCached(cacheKey, res.data)
      return res.data
    } catch (err) {
      this.logger.error('TecDoc getMakes error', err?.message)
      return []
    }
  }

  async getModels(makeId: string) {
    const cacheKey = `models:${makeId}`
    const cached = this.getCached(cacheKey)
    if (cached) return cached

    if (!this.baseUrl) return []

    try {
      const res = await firstValueFrom(
        this.http.get(`${this.baseUrl}/makes/${makeId}/models`, { headers: this.headers }),
      )
      this.setCached(cacheKey, res.data)
      return res.data
    } catch (err) {
      this.logger.error(`TecDoc getModels(${makeId}) error`, err?.message)
      return []
    }
  }

  async searchParts(params: { refOem?: string; makeId?: string; modelId?: string; categoryId?: string }) {
    const cacheKey = `parts:${JSON.stringify(params)}`
    const cached = this.getCached(cacheKey)
    if (cached) return cached

    if (!this.baseUrl) return []

    try {
      const res = await firstValueFrom(
        this.http.get(`${this.baseUrl}/parts`, { headers: this.headers, params }),
      )
      this.setCached(cacheKey, res.data)
      return res.data
    } catch (err) {
      this.logger.error('TecDoc searchParts error', err?.message)
      return []
    }
  }

  clearCache() {
    this.cache.clear()
  }
}
