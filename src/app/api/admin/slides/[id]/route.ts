import { NextRequest } from 'next/server'
import { adminProxy } from '@/lib/backend'

export const PUT = (req: NextRequest, { params }: { params: { id: string } }) =>
  adminProxy('PUT', `/slides/${params.id}`, req)
export const DELETE = (req: NextRequest, { params }: { params: { id: string } }) =>
  adminProxy('DELETE', `/slides/${params.id}`, req)
