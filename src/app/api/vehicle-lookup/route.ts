import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { plate } = await req.json()

    if (!plate || typeof plate !== 'string') {
      return NextResponse.json({ error: 'Numéro de plaque requis' }, { status: 400 })
    }

    const cleaned = plate.trim()
    if (cleaned.length < 3) {
      return NextResponse.json({ error: 'Plaque invalide' }, { status: 400 })
    }

    // Si vehiculeapi.tn est configuré
    if (process.env.VEHICLE_API_KEY && process.env.VEHICLE_API_URL) {
      // Appel SOAP vehiculeapi.tn — à adapter selon la doc officielle
      // const soapBody = `<soapenv:Envelope ...><plate>${cleaned}</plate></soapenv:Envelope>`
      // const response = await fetch(process.env.VEHICLE_API_URL, { method: 'POST', body: soapBody, headers: {...} })
      // const xml = await response.text()
      // parser XML → JSON ...
      // return NextResponse.json({ make, model, year, engine })
    }

    // Mode démo — retourne des données fictives pour tester
    const demoData: Record<string, any> = {
      demo: { make: 'Peugeot', model: '308', year: 2012, engine: '1.6 HDi', fuel: 'Diesel' },
    }

    return NextResponse.json(
      demoData.demo,
      {
        headers: {
          'X-Demo-Mode': 'true',
          'X-Note': 'Configurez VEHICLE_API_KEY et VEHICLE_API_URL pour une recherche réelle',
        },
      }
    )
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la recherche' }, { status: 500 })
  }
}
