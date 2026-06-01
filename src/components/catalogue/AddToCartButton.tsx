'use client'

import { useState } from 'react'
import { ShoppingCart, Check } from 'lucide-react'
import { useCart } from '@/components/cart/CartProvider'

interface Props {
  productId: string
  name: string
  slug: string
  priceTtc: number
  priceProTtc?: number   // prix TTC PRO — utilisé si l'utilisateur est PRO
  image?: string
  refOem?: string
  disabled?: boolean
}

export default function AddToCartButton({
  productId, name, slug, priceTtc, priceProTtc, image, refOem, disabled,
}: Props) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  function handleAdd() {
    // Si un prix PRO est fourni, l'utiliser (le parent a déjà vérifié le rôle)
    const effectivePrice = priceProTtc ?? priceTtc
    addItem({ productId, name, slug, priceTtc: effectivePrice, image, refOem })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (disabled) {
    return (
      <button disabled className="flex items-center justify-center gap-2 bg-gray-200 text-gray-400 py-4 px-6 rounded-xl font-bold text-base cursor-not-allowed w-full">
        <ShoppingCart className="h-5 w-5" />
        Rupture de stock
      </button>
    )
  }

  return (
    <button
      onClick={handleAdd}
      className={`flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-bold text-base transition-all w-full ${
        added ? 'bg-green-500 text-white' : 'bg-[#f5c200] text-black hover:bg-yellow-500'
      }`}
    >
      {added ? (
        <><Check className="h-5 w-5" />Ajouté au panier !</>
      ) : (
        <><ShoppingCart className="h-5 w-5" />Ajouter au panier</>
      )}
    </button>
  )
}
