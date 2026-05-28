import { NextRequest } from 'next/server'
import { adminProxy } from '@/lib/backend'

export const GET = (req: NextRequest, { params }: { params: { id: string } }) =>
  adminProxy('GET', `/orders/${params.id}`, req)
export const PUT = (req: NextRequest, { params }: { params: { id: string } }) =>
  adminProxy('PUT', `/orders/${params.id}`, req)
export const DELETE = (req: NextRequest, { params }: { params: { id: string } }) =>
  adminProxy('DELETE', `/orders/${params.id}`, req)
