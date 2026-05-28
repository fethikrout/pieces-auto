import { NextRequest } from 'next/server'
import { publicProxy } from '@/lib/backend'

export const GET = (req: NextRequest, { params }: { params: { makeId: string } }) =>
  publicProxy('GET', `/vehicles/makes/${params.makeId}/models`, req, '')
