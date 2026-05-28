import { Injectable, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { ConfigService } from '@nestjs/config'
import axios from 'axios'

const REGCHECK_URL = 'https://www.regcheck.org.uk/api/reg.asmx'
const REGCHECK_NS  = 'https://www.regcheck.org.uk/'

// Tunisian plate format: 1-3 digits + space + TU/RS/GV/... + space + 1-4 digits
const PLATE_REGEX = /^\d{1,3}\s?[A-Z]{2,3}\s?\d{1,4}$/i
const VIN_REGEX   = /^[A-HJ-NPR-Z0-9]{17}$/i

function extractXmlTag(xml: string, tag: string): string | null {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'))
  return m ? m[1].trim() : null
}

function parseVehicleJson(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null
  try { return JSON.parse(raw) } catch { return null }
}

function textValue(field: unknown): string {
  if (!field) return ''
  if (typeof field === 'string') return field
  const f = field as Record<string, unknown>
  return (f.CurrentTextValue as string) || ''
}

@Injectable()
export class VehiclesService {
  constructor(private prisma: PrismaService, private config: ConfigService) {}

  // ─── Cascade manuelle ─────────────────────────────────────────────────────

  getMakes() {
    return this.prisma.vehicleMake.findMany({ orderBy: { name: 'asc' } })
  }

  getModels(makeId: string) {
    return this.prisma.vehicleModel.findMany({
      where: { makeId },
      orderBy: { name: 'asc' },
    })
  }

  getYears(modelId: string) {
    return this.prisma.vehicleYear.findMany({
      where: { modelId },
      orderBy: { year: 'asc' },
    })
  }

  getEngines(yearId: string) {
    return this.prisma.$queryRaw<unknown[]>`
      SELECT id, "yearId", code, displacement, fuel, power, kw, gearbox
      FROM vehicle_engines
      WHERE "yearId" = ${yearId}
      ORDER BY fuel ASC, power ASC NULLS LAST
    `
  }

  // ─── Lookup par immatriculation ────────────────────────────────────────────

  async lookup(plate: string) {
    const cleaned = plate?.trim().toUpperCase().replace(/\s+/g, ' ')
    if (!cleaned || !PLATE_REGEX.test(cleaned)) {
      throw new BadRequestException('Format de plaque invalide (ex: 123 TU 4567)')
    }

    const username = this.config.get<string>('vehicle.apiUsername')
    if (!username) {
      return this.demoVehicle(cleaned)
    }

    const raw = await this.soapCall('CheckTunisia', {
      RegistrationNumber: cleaned,
      username,
    })

    const vehicleJson = extractXmlTag(raw, 'vehicleJson')
    const data = parseVehicleJson(vehicleJson)

    if (!data || (data as Record<string, unknown>).Error) {
      return { error: 'Véhicule non trouvé dans notre base', plate: cleaned }
    }

    return this.mapVehicleData(data, 'plate')
  }

  // ─── Lookup par VIN ───────────────────────────────────────────────────────

  async lookupVin(vin: string) {
    const cleaned = vin?.trim().toUpperCase()
    if (!cleaned || !VIN_REGEX.test(cleaned)) {
      throw new BadRequestException('VIN invalide (17 caractères alphanumériques, sans I/O/Q)')
    }

    const username = this.config.get<string>('vehicle.apiUsername')
    if (!username) {
      return this.demoVehicle(cleaned)
    }

    const raw = await this.soapCall('VinCheck', { Vin: cleaned, username })

    const vehicleJson = extractXmlTag(raw, 'vehicleJson')
    const data = parseVehicleJson(vehicleJson)

    if (!data || (data as Record<string, unknown>).Error) {
      return { error: 'VIN non reconnu', vin: cleaned }
    }

    return this.mapVehicleData(data, 'vin')
  }

  // ─── Privé ────────────────────────────────────────────────────────────────

  private async soapCall(method: string, params: Record<string, string>): Promise<string> {
    const paramsXml = Object.entries(params)
      .map(([k, v]) => `<${k}>${v}</${k}>`)
      .join('\n      ')

    const body = `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
               xmlns:xsd="http://www.w3.org/2001/XMLSchema"
               xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <${method} xmlns="${REGCHECK_NS}">
      ${paramsXml}
    </${method}>
  </soap:Body>
</soap:Envelope>`

    try {
      const { data } = await axios.post<string>(REGCHECK_URL, body, {
        headers: {
          'Content-Type': 'text/xml; charset=utf-8',
          'SOAPAction': `"${REGCHECK_NS}${method}"`,
        },
        timeout: 8000,
      })
      return data
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      throw new BadRequestException(`Erreur API immatriculation : ${msg}`)
    }
  }

  private mapVehicleData(data: Record<string, unknown>, source: 'plate' | 'vin' | 'manual') {
    const make  = textValue(data.CarMake)
    const model = textValue(data.CarModel)
    const year  = parseInt(String(data.RegistrationYear || data.ModelYear || ''), 10) || null
    const fuel  = textValue(data.FuelType)
    const engineSize = textValue(data.EngineSize)    // ex: "1598 cc"
    const description = String(data.Description || '')

    // Construire le label moteur "1.6 HDi" à partir de la cylindrée + carburant
    const ccMatch = engineSize.match(/(\d+)/)?.[1]
    const displacement = ccMatch ? parseInt(ccMatch, 10) : null
    const engineLabel = displacement
      ? `${(displacement / 1000).toFixed(1)} ${fuel}`
      : (description || '')

    return {
      make,
      model,
      year,
      engineLabel: engineLabel.trim(),
      displacement,
      fuel,
      description,
      source,
    }
  }

  private demoVehicle(identifier: string) {
    return {
      make: 'Peugeot',
      model: '308',
      year: 2012,
      engineLabel: '1.6 HDi',
      displacement: 1560,
      fuel: 'Diesel',
      description: 'Peugeot 308 1.6 HDi 112 (démo)',
      source: 'plate',
      _demo: true,
      _identifier: identifier,
    }
  }
}
