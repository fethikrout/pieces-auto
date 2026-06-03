import { NextRequest } from 'next/server'
import { adminProxy } from '@/lib/backend'

export const PATCH = (req: NextRequest, { params }: { params: { id: string } }) =>
  adminProxy('PATCH', `/users/${params.id}/validate-pro`, req)
