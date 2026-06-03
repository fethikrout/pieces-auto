import { prisma } from '@/lib/prisma'
import { ShoppingBag, Users, Package, AlertTriangle, TrendingUp, Star } from 'lucide-react'
import { formatPrice, getOrderStatusLabel } from '@/lib/utils'
import RevenueChart from './RevenueChart'

export const metadata = { title: 'Administration' }

function getMonthLabel(date: Date) {
  return date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })
}

export default async function AdminPage() {
  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
  sixMonthsAgo.setDate(1)
  sixMonthsAgo.setHours(0, 0, 0, 0)

  const [orderCount, userCount, productCount, lowStockProducts, recentOrders, revenueOrders, topItems] =
    await Promise.all([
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
      // CA sur les 6 derniers mois
      prisma.order.findMany({
        where: { createdAt: { gte: sixMonthsAgo }, status: { not: 'CANCELLED' } },
        select: { createdAt: true, totalTtc: true },
      }),
      // Top 5 produits par quantité commandée
      prisma.orderItem.groupBy({
        by: ['productId'],
        _sum: { qty: true },
        orderBy: { _sum: { qty: 'desc' } },
        take: 5,
      }),
    ])

  // Calcul du CA total
  const caTotal = revenueOrders.reduce((s, o) => s + Number(o.totalTtc), 0)

  // Groupement mensuel du CA
  const monthMap = new Map<string, number>()
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    monthMap.set(getMonthLabel(d), 0)
  }
  for (const o of revenueOrders) {
    const key = getMonthLabel(new Date(o.createdAt))
    if (monthMap.has(key)) monthMap.set(key, (monthMap.get(key) ?? 0) + Number(o.totalTtc))
  }
  const monthlyData = Array.from(monthMap.entries()).map(([month, ca]) => ({ month, ca: Math.round(ca * 1000) / 1000 }))

  // Top produits — récupérer les noms
  const productIds = topItems.map((t) => t.productId)
  const topProducts = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, name: true, refOem: true },
  })
  const topProductsRanked = topItems.map((t) => ({
    ...topProducts.find((p) => p.id === t.productId),
    qty: t._sum.qty ?? 0,
  }))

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

      {/* CA total + graphique */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#f5c200]" />
            Chiffre d&apos;affaires — 6 derniers mois
          </h2>
          <div className="text-right">
            <div className="text-lg font-black text-gray-900">{formatPrice(caTotal.toString())}</div>
            <div className="text-xs text-gray-400">CA TTC total</div>
          </div>
        </div>
        <RevenueChart data={monthlyData} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="md:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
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

        <div className="space-y-6">
          {/* Top produits */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Star className="h-4 w-4 text-[#f5c200]" />
              Top produits
            </h2>
            {topProductsRanked.length === 0 ? (
              <p className="text-gray-400 text-sm">Pas encore de données</p>
            ) : (
              <div className="space-y-3">
                {topProductsRanked.map((p, i) => (
                  <div key={p.id ?? i} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-300 w-4">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">{p.name}</div>
                      <div className="text-xs text-gray-400">{p.refOem ?? '—'}</div>
                    </div>
                    <span className="text-xs font-bold text-gray-700 shrink-0">{p.qty} vendus</span>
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
    </div>
  )
}
