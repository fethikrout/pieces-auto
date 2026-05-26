'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { getOrderStatusLabel } from '@/lib/utils'

const STATUS_FLOW = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED']

const PAYMENT_LABELS: Record<string, string> = {
  PENDING: 'En attente',
  PAID: 'Payé',
  FAILED: 'Échoué',
  REFUNDED: 'Remboursé',
}

export default function OrderStatusUpdate({
  orderId,
  currentStatus,
  currentPaymentStatus,
}: {
  orderId: string
  currentStatus: string
  currentPaymentStatus: string
}) {
  const router = useRouter()
  const [status, setStatus] = useState(currentStatus)
  const [paymentStatus, setPaymentStatus] = useState(currentPaymentStatus)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, paymentStatus }),
    })
    setSaving(false)
    router.refresh()
  }

  const canAdvance = STATUS_FLOW.indexOf(status) < STATUS_FLOW.length - 1 && status !== 'CANCELLED'

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">Statut commande</label>
        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
        >
          {['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(s => (
            <option key={s} value={s}>{getOrderStatusLabel(s)}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">Statut paiement</label>
        <select
          value={paymentStatus}
          onChange={e => setPaymentStatus(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
        >
          {Object.entries(PAYMENT_LABELS).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>

      {canAdvance && (
        <button
          onClick={() => {
            const next = STATUS_FLOW[STATUS_FLOW.indexOf(status) + 1]
            setStatus(next)
          }}
          className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-50 text-gray-600 font-medium"
        >
          → Passer à : {getOrderStatusLabel(STATUS_FLOW[STATUS_FLOW.indexOf(status) + 1])}
        </button>
      )}

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full flex items-center justify-center gap-2 bg-[#f5c200] text-black px-4 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500 disabled:opacity-50"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {saving ? 'Enregistrement...' : 'Mettre à jour'}
      </button>
    </div>
  )
}
