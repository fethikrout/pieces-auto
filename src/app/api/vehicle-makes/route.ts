import { NextRequest } from 'next/server'
import { publicProxy } from '@/lib/backend'

export const GET = (req: NextRequest) => publicProxy('GET', '/vehicles/makes', req, '')
