import { NextRequest } from 'next/server'
import { adminProxy } from '@/lib/backend'

export const GET = (req: NextRequest) => adminProxy('GET', '/articles', req)
export const POST = (req: NextRequest) => adminProxy('POST', '/articles', req)
