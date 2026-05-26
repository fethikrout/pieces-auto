import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { ShoppingBag, ArrowLeft, Eye } from 'lucide-react'
import { formatPrice, getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils'

export const metadata = { title: 'Mes commandes' }

export default async function CommandesPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/compte/connexion')

  const userId = (session.user as any).id

  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { items: { include: { product: true } } },
  })

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/compte" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-black text-gray-900">Mes commandes</h1>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-16 text-center">
          <ShoppingBag className="h-12 w-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 mb-2">Aucune commande pour le moment</p>
          <Link
            href="/catalogue"
            className="inline-block bg-[#f5c200] text-black px-6 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500 mt-4"
          >
            Voir le catalogue
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="font-mono font-bold text-gray-800 text-sm">
                    #{order.id.slice(-8).toUpperCase()}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                      day: '2-digit', month: 'long', year: 'numeric'
                    })}
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                    {getOrderStatusLabel(order.status)}
                  </span>
                  <div className="font-bold text-gray-900 mt-1">
                    {formatPrice(order.totalTtc.toString())}
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-gray-50 pt-3">
                {order.items.slice(0, 3).map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600 truncate max-w-xs">{item.product.name}</span>
                    <span className="text-gray-500 ml-2 flex-shrink-0">x{item.qty} · {formatPrice((Number(item.unitPrice) * item.qty).toString())}</span>
                  </div>
                ))}
                {order.items.length > 3 && (
                  <div className="text-xs text-gray-400">
                    +{order.items.length - 3} autre(s) article(s)
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
