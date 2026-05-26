import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { ShoppingBag, Eye } from 'lucide-react'
import { formatPrice, getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils'

export const metadata = { title: 'Commandes — Admin' }

const STATUS_OPTIONS = [
  { value: '', label: 'Toutes' },
  { value: 'PENDING', label: 'En attente' },
  { value: 'CONFIRMED', label: 'Confirmée' },
  { value: 'PREPARING', label: 'En préparation' },
  { value: 'SHIPPED', label: 'Expédiée' },
  { value: 'DELIVERED', label: 'Livrée' },
  { value: 'CANCELLED', label: 'Annulée' },
]

export default async function AdminCommandesPage({
  searchParams,
}: {
  searchParams: { page?: string; status?: string; search?: string }
}) {
  const page = parseInt(searchParams.page || '1')
  const status = searchParams.status || ''
  const search = searchParams.search || ''
  const limit = 20

  const where: any = {}
  if (status) where.status = status
  if (search) where.OR = [
    { guestName: { contains: search, mode: 'insensitive' } },
    { guestEmail: { contains: search, mode: 'insensitive' } },
    { user: { name: { contains: search, mode: 'insensitive' } } },
  ]

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { user: true, items: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ])

  const pages = Math.ceil(total / limit)

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Commandes</h1>
        <p className="text-sm text-gray-500">{total} commande(s)</p>
      </div>

      {/* Filtres statut */}
      <div className="flex flex-wrap gap-2 mb-4">
        {STATUS_OPTIONS.map(opt => (
          <Link
            key={opt.value}
            href={`/admin/commandes?status=${opt.value}&search=${search}`}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              status === opt.value
                ? 'bg-[#f5c200] text-black'
                : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {opt.label}
          </Link>
        ))}
      </div>

      {/* Recherche */}
      <form method="get" className="flex gap-3 mb-6">
        <input type="hidden" name="status" value={status} />
        <input
          name="search"
          defaultValue={search}
          placeholder="Rechercher un client..."
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] w-64"
        />
        <button type="submit" className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700">
          Rechercher
        </button>
      </form>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-20 text-center">
          <ShoppingBag className="h-12 w-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">Aucune commande trouvée</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-left px-4 py-3">N° commande</th>
                <th className="text-left px-4 py-3">Client</th>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-center px-4 py-3">Articles</th>
                <th className="text-right px-4 py-3">Total TTC</th>
                <th className="text-center px-4 py-3">Statut</th>
                <th className="text-center px-4 py-3">Paiement</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-gray-700">
                    #{order.id.slice(-8).toUpperCase()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">
                      {order.user?.name ?? order.guestName ?? 'Invité'}
                    </div>
                    <div className="text-xs text-gray-400">{order.user?.email ?? order.guestEmail ?? ''}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                      day: '2-digit', month: '2-digit', year: 'numeric'
                    })}
                  </td>
                  <td className="px-4 py-3 text-center text-gray-600">{order.items.length}</td>
                  <td className="px-4 py-3 text-right font-bold text-gray-900">
                    {formatPrice(order.totalTtc.toString())}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                      {getOrderStatusLabel(order.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' :
                      order.paymentStatus === 'FAILED' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-500'
                    }`}>
                      {order.paymentStatus === 'PAID' ? 'Payé' :
                       order.paymentStatus === 'FAILED' ? 'Échoué' :
                       order.paymentStatus === 'REFUNDED' ? 'Remboursé' : 'En attente'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/commandes/${order.id}`}
                      className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors inline-flex"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <Link
              key={p}
              href={`/admin/commandes?page=${p}&status=${status}&search=${search}`}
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
