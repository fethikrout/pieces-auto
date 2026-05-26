'use client'

import Link from 'next/link'
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, Package } from 'lucide-react'
import { useCart } from '@/components/cart/CartProvider'

export default function PanierPage() {
  const { items, removeItem, updateQty, total, count } = useCart()

  if (items.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-2">
          <ShoppingCart className="h-6 w-6 text-[#f5c200]" />
          Mon panier
        </h1>
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <ShoppingCart className="h-16 w-16 text-gray-200 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-700 mb-2">Votre panier est vide</h2>
          <p className="text-gray-400 mb-6">Découvrez notre catalogue et ajoutez des produits</p>
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-2 bg-[#f5c200] text-black px-6 py-3 rounded-lg font-bold hover:bg-yellow-500 transition-colors"
          >
            Voir le catalogue <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-2">
        <ShoppingCart className="h-6 w-6 text-[#f5c200]" />
        Mon panier
        <span className="text-base font-normal text-gray-400">({count} article{count > 1 ? 's' : ''})</span>
      </h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Items list */}
        <div className="flex-1 space-y-3">
          {items.map((item) => (
            <div key={item.productId} className="bg-white rounded-xl border border-gray-100 p-4 flex gap-4 items-center">
              <div className="w-16 h-16 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden border border-gray-100">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.name} className="w-full h-full object-contain p-1" />
                ) : (
                  <Package className="h-8 w-8 text-gray-300" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <Link href={`/catalogue/${item.slug}`} className="font-semibold text-gray-900 hover:text-[#f5c200] text-sm line-clamp-2 transition-colors">
                  {item.name}
                </Link>
                {item.refOem && (
                  <div className="text-xs text-gray-400 mt-0.5">Réf: {item.refOem}</div>
                )}
                <div className="text-[#f5c200] font-bold text-sm mt-1">
                  {item.priceTtc.toFixed(3)} TND / unité
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => updateQty(item.productId, item.qty - 1)}
                  className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:border-[#f5c200] hover:text-[#f5c200] transition-colors"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="w-6 text-center font-semibold text-sm">{item.qty}</span>
                <button
                  onClick={() => updateQty(item.productId, item.qty + 1)}
                  className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:border-[#f5c200] hover:text-[#f5c200] transition-colors"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>

              <div className="text-right flex-shrink-0 w-24">
                <div className="font-bold text-gray-900 text-sm">
                  {(item.priceTtc * item.qty).toFixed(3)} TND
                </div>
              </div>

              <button
                onClick={() => removeItem(item.productId)}
                className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0 ml-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:w-72 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-100 p-5 sticky top-24">
            <h2 className="font-black text-gray-900 mb-4">Résumé</h2>

            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between text-gray-500">
                <span>Sous-total TTC</span>
                <span>{total.toFixed(3)} TND</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Livraison</span>
                <span className="text-green-600 font-medium">Gratuite</span>
              </div>
              <div className="border-t border-gray-100 pt-2 flex justify-between font-black text-base text-gray-900">
                <span>Total TTC</span>
                <span>{total.toFixed(3)} TND</span>
              </div>
            </div>

            <Link
              href="/panier/commande"
              className="w-full flex items-center justify-center gap-2 bg-[#f5c200] text-black py-3 rounded-xl font-bold hover:bg-yellow-500 transition-colors"
            >
              Commander <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/catalogue"
              className="w-full flex items-center justify-center mt-3 text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Continuer mes achats
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
