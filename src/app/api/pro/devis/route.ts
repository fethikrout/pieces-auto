import { NextRequest } from 'next/server'
import { sessionProxy } from '@/lib/backend'

export const POST = (req: NextRequest) => sessionProxy('POST', '/quotes', req)
