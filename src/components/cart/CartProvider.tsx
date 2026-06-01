'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useSession } from 'next-auth/react'

export interface CartItem {
  productId: string
  name: string
  slug: string
  priceTtc: number
  qty: number
  image?: string
  refOem?: string
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'qty'> & { qty?: number }) => void
  removeItem: (productId: string) => void
  updateQty: (productId: string, qty: number) => void
  clearCart: () => void
  total: number
  count: number
}

const CartContext = createContext<CartContextType | null>(null)
const CART_KEY = 'taxi86_cart'

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [loaded, setLoaded] = useState(false)
  const [merged, setMerged] = useState(false)
  const { data: session } = useSession()
  const userId = (session?.user as any)?.id as string | undefined

  // 1. Charger depuis localStorage au montage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_KEY)
      if (stored) setItems(JSON.parse(stored))
    } catch {}
    setLoaded(true)
  }, [])

  // 2. Persister dans localStorage à chaque changement
  useEffect(() => {
    if (!loaded) return
    localStorage.setItem(CART_KEY, JSON.stringify(items))
  }, [items, loaded])

  // 3. Fusionner le panier serveur quand l'utilisateur se connecte
  useEffect(() => {
    if (!loaded || !userId || merged) return
    fetch('/api/cart')
      .then(r => r.ok ? r.json() : [])
      .then((serverItems: CartItem[]) => {
        if (serverItems.length > 0) {
          setItems(prev => {
            const result = [...prev]
            for (const si of serverItems) {
              if (!result.find(i => i.productId === si.productId)) {
                result.push(si)
              }
            }
            return result
          })
        }
        setMerged(true)
      })
      .catch(() => setMerged(true))
  }, [loaded, userId, merged])

  // Réinitialiser merged à la déconnexion
  useEffect(() => {
    if (!userId) setMerged(false)
  }, [userId])

  // 4. Synchroniser le panier vers le serveur (debounce 800ms)
  useEffect(() => {
    if (!userId || !merged) return
    const timer = setTimeout(() => {
      fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: items.map(i => ({ productId: i.productId, qty: i.qty })) }),
      }).catch(() => {})
    }, 800)
    return () => clearTimeout(timer)
  }, [items, userId, merged])

  const addItem = useCallback((item: Omit<CartItem, 'qty'> & { qty?: number }) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === item.productId)
      if (existing) {
        return prev.map(i =>
          i.productId === item.productId ? { ...i, qty: i.qty + (item.qty ?? 1) } : i
        )
      }
      return [...prev, { ...item, qty: item.qty ?? 1 }]
    })
  }, [])

  const removeItem = useCallback((productId: string) => {
    setItems(prev => prev.filter(i => i.productId !== productId))
  }, [])

  const updateQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setItems(prev => prev.filter(i => i.productId !== productId))
    } else {
      setItems(prev => prev.map(i => (i.productId === productId ? { ...i, qty } : i)))
    }
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
    if (userId) {
      fetch('/api/cart', { method: 'DELETE' }).catch(() => {})
    }
  }, [userId])

  const total = items.reduce((sum, i) => sum + i.priceTtc * i.qty, 0)
  const count = items.reduce((sum, i) => sum + i.qty, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
