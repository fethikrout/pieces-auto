import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { formatPrice, getOrderStatusLabel } from '@/lib/utils'
import OrderStatusUpdate from './OrderStatusUpdate'

export const metadata = { title: 'Détail commande — Admin' }

const DELIVERY_LABELS: Record<string, string> = {
  STANDARD: 'Livraison standard',
  EXPRESS: 'Livraison express',
  CLICK_COLLECT: 'Click & Collect',
}

const PAYMENT_LABELS: Record<string, string> = {
  CARD_ONLINE: 'Carte en ligne',
  CASH_ON_DELIVERY: 'Paiement à la livraison',
  BANK_TRANSFER: 'Virement bancaire',
  CLICK_COLLECT: 'Click & Collect',
}

export default async function CommandeDetailPage({ params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      user: true,
      address: true,
      items: { include: { product: true } },
    },
  })

  if (!order) notFound()

  const shipping = order.shippingAddress as any

  return (
    <div className="p-6 max-w-4xl">
      {/* En-tête */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/commandes" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-black text-gray-900">
            Commande #{order.id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-sm text-gray-500">
            {new Date(order.createdAt).toLocaleDateString('fr-FR', {
              day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
            })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="md:col-span-2 space-y-6">

          {/* Articles */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-bold text-gray-800 mb-4">Articles commandés</h2>
            <div className="space-y-3">
              {order.items.map(item => (
                <div key={item.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{item.product.name}</div>
                    <div className="text-xs text-gray-400">{item.product.refOem || ''}</div>
                  </div>
                  <div className="text-sm text-gray-500 mx-4">x{item.qty}</div>
                  <div className="text-sm font-bold text-gray-900">
                    {formatPrice((Number(item.unitPrice) * item.qty).toString())}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 space-y-1">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Sous-total HT</span>
                <span>{formatPrice(order.totalHt.toString())}</span>
              </div>
              {Number(order.shippingCost) > 0 && (
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Livraison</span>
                  <span>{formatPrice(order.shippingCost.toString())}</span>
                </div>
              )}
              {Number(order.promoDiscount) > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Réduction ({order.promoCode})</span>
                  <span>-{formatPrice(order.promoDiscount.toString())}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-gray-900 text-base pt-1 border-t border-gray-100">
                <span>Total TTC</span>
                <span>{formatPrice(order.totalTtc.toString())}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {order.notes && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <h2 className="font-bold text-yellow-800 mb-1 text-sm">Note du client</h2>
              <p className="text-sm text-yellow-700">{order.notes}</p>
            </div>
          )}
        </div>

        {/* Colonne latérale */}
        <div className="space-y-4">

          {/* Statut & actions */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-bold text-gray-800 mb-3">Statut</h2>
            <OrderStatusUpdate
              orderId={order.id}
              currentStatus={order.status}
              currentPaymentStatus={order.paymentStatus}
            />
          </div>

          {/* Infos client */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-bold text-gray-800 mb-3">Client</h2>
            <div className="space-y-1 text-sm text-gray-600">
              <div className="font-medium text-gray-900">
                {order.user?.name ?? order.guestName ?? 'Invité'}
              </div>
              <div>{order.user?.email ?? order.guestEmail ?? '—'}</div>
              <div>{order.user?.phone ?? order.guestPhone ?? ''}</div>
              {order.user && (
                <Link href={`/admin/clients`} className="text-xs text-blue-500 hover:underline">
                  Voir le profil →
                </Link>
              )}
            </div>
          </div>

          {/* Livraison */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-bold text-gray-800 mb-3">Livraison</h2>
            <div className="space-y-1 text-sm text-gray-600">
              <div className="font-medium">{DELIVERY_LABELS[order.deliveryMode] || order.deliveryMode}</div>
              {(order.address || shipping) && (
                <div className="text-xs text-gray-500 mt-2">
                  <div>{order.address?.fullName ?? shipping?.fullName}</div>
                  <div>{order.address?.address ?? shipping?.address}</div>
                  <div>{order.address?.city ?? shipping?.city}</div>
                  <div>{order.address?.phone ?? shipping?.phone}</div>
                </div>
              )}
            </div>
          </div>

          {/* Paiement */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-bold text-gray-800 mb-2">Paiement</h2>
            <div className="text-sm text-gray-600">
              {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
