import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { ShoppingBag, MapPin, Car, User, ChevronRight } from 'lucide-react'
import { getOrderStatusLabel, getOrderStatusColor, formatPrice } from '@/lib/utils'

export const metadata = { title: 'Mon compte' }

export default async function ComptePage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/compte/connexion')
  const role = (session.user as any).role
  if (role === 'ADMIN' || role === 'WEBMASTER') redirect('/admin')

  const userId = (session.user as any).id

  const [recentOrders, savedVehicles] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { items: true },
    }),
    prisma.savedVehicle.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-gray-900 mb-1">
        Bonjour, {session.user?.name ?? 'Client'} 👋
      </h1>
      <p className="text-gray-500 text-sm mb-8">{session.user?.email}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { href: '/compte/commandes', icon: ShoppingBag, label: 'Mes commandes', count: recentOrders.length },
          { href: '/compte/adresses', icon: MapPin, label: 'Mes adresses', count: null },
          { href: '/compte/vehicules', icon: Car, label: 'Mes véhicules', count: savedVehicles.length },
        ].map(({ href, icon: Icon, label, count }) => (
          <Link
            key={href}
            href={href}
            className="bg-white rounded-xl border border-gray-100 hover:border-[#f5c200] p-5 flex items-center gap-4 transition-colors group"
          >
            <div className="bg-yellow-50 text-[#f5c200] rounded-lg p-3">
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-gray-800">{label}</div>
              {count !== null && (
                <div className="text-sm text-gray-400">{count} enregistré{count !== 1 ? 's' : ''}</div>
              )}
            </div>
            <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-[#f5c200]" />
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-800">Commandes récentes</h2>
          <Link href="/compte/commandes" className="text-[#f5c200] text-sm hover:underline">
            Voir tout
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            Vous n'avez pas encore de commandes.{' '}
            <Link href="/catalogue" className="text-[#f5c200] hover:underline">
              Commencer vos achats
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between py-3 border-b border-gray-50">
                <div>
                  <div className="text-sm font-medium text-gray-800">
                    Commande #{order.id.slice(-8).toUpperCase()}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString('fr-FR')} · {order.items.length} article{order.items.length > 1 ? 's' : ''}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${getOrderStatusColor(order.status)}`}>
                    {getOrderStatusLabel(order.status)}
                  </span>
                  <span className="font-bold text-sm text-gray-900">
                    {formatPrice(order.totalTtc.toString())}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
