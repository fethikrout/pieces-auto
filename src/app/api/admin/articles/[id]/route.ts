import { NextRequest } from 'next/server'
import { adminProxy } from '@/lib/backend'

export const GET = (req: NextRequest, { params }: { params: { id: string } }) =>
  adminProxy('GET', `/articles/${params.id}`, req)
export const PUT = (req: NextRequest, { params }: { params: { id: string } }) =>
  adminProxy('PUT', `/articles/${params.id}`, req)
export const DELETE = (req: NextRequest, { params }: { params: { id: string } }) =>
  adminProxy('DELETE', `/articles/${params.id}`, req)
