import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Users } from 'lucide-react'

export const metadata = { title: 'Clients — Admin' }

const ROLE_LABELS: Record<string, string> = {
  CUSTOMER: 'Client',
  PRO: 'Professionnel',
  ADMIN: 'Admin',
}

const ROLE_COLORS: Record<string, string> = {
  CUSTOMER: 'bg-blue-100 text-blue-700',
  PRO: 'bg-purple-100 text-purple-700',
  ADMIN: 'bg-yellow-100 text-yellow-700',
}

export default async function AdminClientsPage({
  searchParams,
}: {
  searchParams: { page?: string; search?: string }
}) {
  const page = parseInt(searchParams.page || '1')
  const search = searchParams.search || ''
  const limit = 20

  const where: any = {}
  if (search) where.OR = [
    { name: { contains: search, mode: 'insensitive' } },
    { email: { contains: search, mode: 'insensitive' } },
  ]

  const [customers, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: { _count: { select: { orders: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ])

  const pages = Math.ceil(total / limit)

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Clients</h1>
        <p className="text-sm text-gray-500">{total} client(s) inscrit(s)</p>
      </div>

      {/* Recherche */}
      <form method="get" className="flex gap-3 mb-6">
        <input
          name="search"
          defaultValue={search}
          placeholder="Rechercher par nom ou email..."
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] w-72"
        />
        <button type="submit" className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700">
          Rechercher
        </button>
        {search && (
          <Link href="/admin/clients" className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 hover:bg-gray-50">
            Réinitialiser
          </Link>
        )}
      </form>

      {customers.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-20 text-center">
          <Users className="h-12 w-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">Aucun client trouvé</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-left px-4 py-3">Client</th>
                <th className="text-left px-4 py-3">Email</th>
                <th className="text-left px-4 py-3">Téléphone</th>
                <th className="text-center px-4 py-3">Rôle</th>
                <th className="text-center px-4 py-3">Commandes</th>
                <th className="text-left px-4 py-3">Inscrit le</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {customers.map(customer => (
                <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{customer.name || '—'}</div>
                    {customer.companyName && (
                      <div className="text-xs text-gray-400">{customer.companyName}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{customer.email}</td>
                  <td className="px-4 py-3 text-gray-500">{customer.phone || '—'}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[customer.role] || 'bg-gray-100 text-gray-500'}`}>
                      {ROLE_LABELS[customer.role] || customer.role}
                      {customer.role === 'PRO' && !customer.isProValidated && ' (non validé)'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center font-medium text-gray-700">
                    {customer._count.orders}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(customer.createdAt).toLocaleDateString('fr-FR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <Link
              key={p}
              href={`/admin/clients?page=${p}&search=${search}`}
              className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-[#f5c200] text-black' : 'border border-gray-200 hover:bg-gray-50 text-gray-600'}`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
