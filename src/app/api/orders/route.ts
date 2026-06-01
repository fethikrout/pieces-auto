import { NextRequest, NextResponse } from 'next/server'
import { sessionProxy } from '@/lib/backend'

export async function POST(req: NextRequest) {
  try {
    return await sessionProxy('POST', '/orders', req)
  } catch (err: any) {
    console.error('[POST /api/orders]', err?.message)
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 })
  }
}
