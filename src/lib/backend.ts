import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const BACKEND = process.env.BACKEND_URL || 'http://localhost:3001'
const API_KEY = process.env.INTERNAL_API_KEY || 'dev-api-key'

function backendHeaders(extraHeaders?: Record<string, string>) {
  return {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY,
    ...extraHeaders,
  }
}

export async function adminProxy(
  method: string,
  path: string,
  req: NextRequest,
  urlParams?: string,
): Promise<NextResponse> {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || !['ADMIN', 'WEBMASTER'].includes(role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const url = new URL(req.url)
  const qs = urlParams ?? url.search
  const backendUrl = `${BACKEND}/api${path}${qs}`

  const headers = backendHeaders({
    'x-user-id': (session.user as any)?.id ?? '',
    'x-user-role': role,
  })

  let body: string | undefined
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    body = await req.text()
  }

  try {
    const res = await fetch(backendUrl, { method, headers, body })
    const text = await res.text()
    const data = text ? JSON.parse(text) : {}
    return NextResponse.json(data, { status: res.status })
  } catch {
    return NextResponse.json({ error: 'Backend unavailable' }, { status: 502 })
  }
}

export async function publicProxy(
  method: string,
  path: string,
  req: NextRequest,
  urlParams?: string,
): Promise<NextResponse> {
  const url = new URL(req.url)
  const qs = urlParams ?? url.search
  const backendUrl = `${BACKEND}/api${path}${qs}`

  let body: string | undefined
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    body = await req.text()
  }

  try {
    const res = await fetch(backendUrl, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body,
    })
    const text = await res.text()
    const data = text ? JSON.parse(text) : {}
    return NextResponse.json(data, { status: res.status })
  } catch {
    return NextResponse.json({ error: 'Backend unavailable' }, { status: 502 })
  }
}

export async function sessionProxy(
  method: string,
  path: string,
  req: NextRequest,
): Promise<NextResponse> {
  const session = await getServerSession(authOptions)

  const backendUrl = `${BACKEND}/api${path}`

  let bodyObj: any = {}
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    bodyObj = await req.json()
  }

  if (session?.user) {
    bodyObj.userId = (session.user as any).id
  }

  try {
    const res = await fetch(backendUrl, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyObj),
    })
    const text = await res.text()
    const data = text ? JSON.parse(text) : {}
    return NextResponse.json(data, { status: res.status })
  } catch {
    return NextResponse.json({ error: 'Backend unavailable' }, { status: 502 })
  }
}

export async function backendFetch<T = any>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BACKEND}/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      ...(options?.headers as Record<string, string>),
    },
  })
  if (!res.ok) throw new Error(`Backend error ${res.status}`)
  return res.json()
}
