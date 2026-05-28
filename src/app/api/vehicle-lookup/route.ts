import { NextRequest } from 'next/server'
import { publicProxy } from '@/lib/backend'

export const POST = (req: NextRequest) => publicProxy('POST', '/vehicles/lookup', req)
