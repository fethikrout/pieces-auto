import { prisma } from '@/lib/prisma'
import { ShoppingBag, Users, Package, AlertTriangle } from 'lucide-react'
import { formatPrice, getOrderStatusLabel } from '@/lib/utils'

export const metadata = { title: 'Administration' }

export default async function AdminPage() {
  const [orderCount, userCount, productCount, lowStockProducts, recentOrders] = await Promise.all([
    prisma.order.count({ where: { status: { not: 'CANCELLED' } } }),
    prisma.user.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.findMany({
      where: { isActive: true, stockQty: { lte: 5 } },
      orderBy: { stockQty: 'asc' },
      take: 10,
    }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { user: true },
    }),
  ])

  const stats = [
    { label: 'Commandes', value: orderCount, icon: ShoppingBag, color: 'bg-blue-50 text-blue-600' },
    { label: 'Clients', value: userCount, icon: Users, color: 'bg-green-50 text-green-600' },
    { label: 'Produits actifs', value: productCount, icon: Package, color: 'bg-purple-50 text-purple-600' },
    { label: 'Stock critique', value: lowStockProducts.length, icon: AlertTriangle, color: 'bg-red-50 text-red-600' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-gray-900 mb-8">Tableau de bord</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className={`${color} rounded-lg p-2 w-fit mb-3`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="text-2xl font-black text-gray-900">{value}</div>
            <div className="text-sm text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent orders */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="font-bold text-gray-800 mb-4">Commandes récentes</h2>
          {recentOrders.length === 0 ? (
            <p className="text-gray-400 text-sm">Aucune commande</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-50">
                  <div>
                    <div className="text-sm font-medium text-gray-800">
                      #{order.id.slice(-8).toUpperCase()}
                    </div>
                    <div className="text-xs text-gray-400">
                      {order.user?.name ?? order.guestName ?? 'Client invité'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900">
                      {formatPrice(order.totalTtc.toString())}
                    </div>
                    <div className="text-xs text-gray-400">{getOrderStatusLabel(order.status)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low stock */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-orange-500" />
            Stock critique
          </h2>
          {lowStockProducts.length === 0 ? (
            <p className="text-gray-400 text-sm">Aucun produit en stock critique</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between py-2 border-b border-gray-50">
                  <div>
                    <div className="text-sm font-medium text-gray-800 line-clamp-1">{product.name}</div>
                    <div className="text-xs text-gray-400">{product.refOem}</div>
                  </div>
                  <div className={`text-sm font-bold ${product.stockQty === 0 ? 'text-red-500' : 'text-orange-500'}`}>
                    {product.stockQty === 0 ? 'Rupture' : `${product.stockQty} restant${product.stockQty > 1 ? 's' : ''}`}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
