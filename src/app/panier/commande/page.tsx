'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useCart } from '@/components/cart/CartProvider'
import { ChevronRight, CheckCircle, Package, Truck, CreditCard, User } from 'lucide-react'

type Step = 'infos' | 'livraison' | 'recap'

export default function CommandePage() {
  const { items, total, clearCart } = useCart()
  const router = useRouter()
  const [step, setStep] = useState<Step>('infos')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    codePostal: '',
    deliveryMode: 'STANDARD',
    paymentMethod: 'CASH_ON_DELIVERY',
  })

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <Package className="h-12 w-12 text-gray-200 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-700 mb-2">Votre panier est vide</h2>
        <Link href="/catalogue" className="text-[#f5c200] font-medium hover:underline">Retour au catalogue</Link>
      </div>
    )
  }

  async function submitOrder() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({ productId: i.productId, qty: i.qty })),
          paymentMethod: form.paymentMethod,
          deliveryMode: form.deliveryMode,
          shippingAddress: `${form.adresse}, ${form.codePostal} ${form.ville}`,
          guestName: `${form.prenom} ${form.nom}`,
          guestEmail: form.email,
          guestPhone: form.telephone,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message ?? data.error ?? 'Erreur lors de la commande')
      clearCart()
      router.push(`/panier/confirmation?id=${data.orderId}`)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const steps = [
    { key: 'infos', label: 'Coordonnées', icon: User },
    { key: 'livraison', label: 'Livraison', icon: Truck },
    { key: 'recap', label: 'Confirmation', icon: CreditCard },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-black text-gray-900 mb-6">Commander</h1>

      {/* Steps indicator */}
      <div className="flex items-center gap-2 mb-8">
        {steps.map((s, i) => {
          const isActive = s.key === step
          const isDone = steps.findIndex(x => x.key === step) > i
          return (
            <div key={s.key} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                isActive ? 'bg-[#f5c200] text-black' :
                isDone ? 'bg-green-100 text-green-700' :
                'bg-gray-100 text-gray-400'
              }`}>
                {isDone ? <CheckCircle className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
                {s.label}
              </div>
              {i < steps.length - 1 && <ChevronRight className="h-4 w-4 text-gray-300 flex-shrink-0" />}
            </div>
          )
        })}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Form */}
        <div className="flex-1">
          {step === 'infos' && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-[#f5c200]" /> Vos coordonnées
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Prénom *</label>
                  <input value={form.prenom} onChange={e => set('prenom', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Nom *</label>
                  <input value={form.nom} onChange={e => set('nom', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Email *</label>
                  <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Téléphone *</label>
                  <input type="tel" value={form.telephone} onChange={e => set('telephone', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Adresse *</label>
                  <input value={form.adresse} onChange={e => set('adresse', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Ville *</label>
                  <input value={form.ville} onChange={e => set('ville', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Code postal</label>
                  <input value={form.codePostal} onChange={e => set('codePostal', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
                </div>
              </div>
              <button
                onClick={() => {
                  if (!form.prenom || !form.nom || !form.email || !form.telephone || !form.adresse || !form.ville) {
                    setError('Veuillez remplir tous les champs obligatoires.')
                    return
                  }
                  setError('')
                  setStep('livraison')
                }}
                className="mt-6 w-full bg-[#f5c200] text-black py-3 rounded-xl font-bold hover:bg-yellow-500 transition-colors flex items-center justify-center gap-2"
              >
                Continuer <ChevronRight className="h-4 w-4" />
              </button>
              {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
            </div>
          )}

          {step === 'livraison' && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Truck className="h-5 w-5 text-[#f5c200]" /> Mode de livraison
              </h2>
              <div className="space-y-3 mb-6">
                {[
                  { value: 'STANDARD', label: 'Livraison standard', desc: '2 à 4 jours ouvrés · Gratuite', badge: 'Gratuit' },
                  { value: 'EXPRESS', label: 'Livraison express', desc: '24h · 8 TND', badge: '8 TND' },
                  { value: 'CLICK_COLLECT', label: 'Click & Collect', desc: 'Retrait en boutique · Gratuit', badge: 'Gratuit' },
                ].map(opt => (
                  <label key={opt.value} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    form.deliveryMode === opt.value ? 'border-[#f5c200] bg-yellow-50' : 'border-gray-100 hover:border-gray-200'
                  }`}>
                    <input type="radio" name="delivery" value={opt.value} checked={form.deliveryMode === opt.value}
                      onChange={() => set('deliveryMode', opt.value)} className="accent-[#f5c200]" />
                    <div className="flex-1">
                      <div className="font-semibold text-sm text-gray-900">{opt.label}</div>
                      <div className="text-xs text-gray-400">{opt.desc}</div>
                    </div>
                    <span className="text-xs font-bold text-[#f5c200]">{opt.badge}</span>
                  </label>
                ))}
              </div>

              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-[#f5c200]" /> Mode de paiement
              </h2>
              <div className="space-y-3 mb-6">
                {[
                  { value: 'CASH_ON_DELIVERY', label: 'Paiement à la livraison', desc: 'Payez en espèces à la réception' },
                  { value: 'BANK_TRANSFER', label: 'Virement bancaire', desc: 'Paiement par virement · Commande traitée après réception' },
                ].map(opt => (
                  <label key={opt.value} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    form.paymentMethod === opt.value ? 'border-[#f5c200] bg-yellow-50' : 'border-gray-100 hover:border-gray-200'
                  }`}>
                    <input type="radio" name="payment" value={opt.value} checked={form.paymentMethod === opt.value}
                      onChange={() => set('paymentMethod', opt.value)} className="accent-[#f5c200]" />
                    <div>
                      <div className="font-semibold text-sm text-gray-900">{opt.label}</div>
                      <div className="text-xs text-gray-400">{opt.desc}</div>
                    </div>
                  </label>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep('infos')} className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:border-gray-300 transition-colors">
                  Retour
                </button>
                <button onClick={() => setStep('recap')} className="flex-1 bg-[#f5c200] text-black py-3 rounded-xl font-bold hover:bg-yellow-500 transition-colors flex items-center justify-center gap-2">
                  Récapitulatif <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 'recap' && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 mb-4">Récapitulatif de votre commande</h2>

              <div className="bg-gray-50 rounded-lg p-4 mb-4 text-sm">
                <div className="font-semibold text-gray-700 mb-2">Livraison à :</div>
                <div className="text-gray-600">{form.prenom} {form.nom}</div>
                <div className="text-gray-600">{form.adresse}, {form.codePostal} {form.ville}</div>
                <div className="text-gray-600">{form.telephone} · {form.email}</div>
              </div>

              <div className="space-y-2 mb-4">
                {items.map(item => (
                  <div key={item.productId} className="flex justify-between text-sm text-gray-600 py-1 border-b border-gray-50">
                    <span className="line-clamp-1 flex-1 mr-2">{item.name} <span className="text-gray-400">×{item.qty}</span></span>
                    <span className="font-medium">{(item.priceTtc * item.qty).toFixed(3)} TND</span>
                  </div>
                ))}
                <div className="flex justify-between font-black text-base text-gray-900 pt-2">
                  <span>Total TTC</span>
                  <span>{total.toFixed(3)} TND</span>
                </div>
              </div>

              {error && <p className="text-red-500 text-sm mb-3 text-center">{error}</p>}

              <div className="flex gap-3">
                <button onClick={() => setStep('livraison')} className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:border-gray-300 transition-colors">
                  Retour
                </button>
                <button
                  onClick={submitOrder}
                  disabled={loading}
                  className="flex-1 bg-[#f5c200] text-black py-3 rounded-xl font-bold hover:bg-yellow-500 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Traitement...' : 'Confirmer la commande'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order summary sidebar */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-100 p-4 sticky top-24">
            <h3 className="font-bold text-gray-900 mb-3 text-sm">Votre panier</h3>
            <div className="space-y-2 mb-3">
              {items.map(item => (
                <div key={item.productId} className="flex justify-between text-xs text-gray-500">
                  <span className="line-clamp-1 flex-1 mr-2">{item.name} ×{item.qty}</span>
                  <span className="font-medium text-gray-700">{(item.priceTtc * item.qty).toFixed(3)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-2 flex justify-between font-black text-gray-900 text-sm">
              <span>Total TTC</span>
              <span>{total.toFixed(3)} TND</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
