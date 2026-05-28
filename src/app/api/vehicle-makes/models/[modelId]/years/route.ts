import { NextRequest } from 'next/server'
import { publicProxy } from '@/lib/backend'

export const GET = (req: NextRequest, { params }: { params: { modelId: string } }) =>
  publicProxy('GET', `/vehicles/models/${params.modelId}/years`, req, '')
