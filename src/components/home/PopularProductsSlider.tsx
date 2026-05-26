'use client'

import { useRef, useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Package, Flame, Star, Tag, Zap, Shield, Wrench } from 'lucide-react'

const iconMap = {
  package: Package,
  flame: Flame,
  star: Star,
  tag: Tag,
  zap: Zap,
  shield: Shield,
  wrench: Wrench,
} as const

type IconName = keyof typeof iconMap

type Product = {
  id: string
  name: string
  slug: string
  priceTtc: number
  stockQty: number
  refOem: string | null
  brand: { name: string } | null
  category: { name: string } | null
  imageUrl?: string | null
}

interface PopularProductsSliderProps {
  products: Product[]
  title: string
  subtitle?: string
  icon: IconName
  iconBg?: string
  catalogueHref?: string
  showRank?: boolean
}

export default function PopularProductsSlider({
  products,
  title,
  subtitle,
  icon,
  iconBg = '#f5c200',
  catalogueHref = '/catalogue',
  showRank = false,
}: PopularProductsSliderProps) {
  const Icon = iconMap[icon] ?? Package
  const trackRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)

  const SCROLL_AMOUNT = 320

  const updateButtons = () => {
    const el = trackRef.current
    if (!el) return
    setCanPrev(el.scrollLeft > 4)
    setCanNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 4)
  }

  useEffect(() => {
    const el = trackRef.current
    if (el) {
      el.addEventListener('scroll', updateButtons, { passive: true })
      updateButtons()
      return () => el.removeEventListener('scroll', updateButtons)
    }
  }, [])

  const scrollPrev = () => trackRef.current?.scrollBy({ left: -SCROLL_AMOUNT, behavior: 'smooth' })
  const scrollNext = () => trackRef.current?.scrollBy({ left: SCROLL_AMOUNT, behavior: 'smooth' })

  if (products.length === 0) return null

  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl p-2.5" style={{ background: iconBg }}>
            <Icon className="h-5 w-5 text-black" />
          </div>
          <div>
            <h2 className="text-xl font-black text-gray-900">{title}</h2>
            {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={scrollPrev}
            disabled={!canPrev}
            className="p-2 rounded-full border border-gray-200 hover:border-[#f5c200] hover:bg-[#f5c200] transition-all disabled:opacity-30 disabled:cursor-not-allowed group"
            aria-label="Précédent"
          >
            <ChevronLeft className="h-4 w-4 text-gray-600 group-hover:text-black" />
          </button>
          <button
            onClick={scrollNext}
            disabled={!canNext}
            className="p-2 rounded-full border border-gray-200 hover:border-[#f5c200] hover:bg-[#f5c200] transition-all disabled:opacity-30 disabled:cursor-not-allowed group"
            aria-label="Suivant"
          >
            <ChevronRight className="h-4 w-4 text-gray-600 group-hover:text-black" />
          </button>
          <Link
            href={catalogueHref}
            className="ml-1 text-sm font-medium text-[#f5c200] hover:underline flex items-center gap-1"
          >
            Tout voir <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Track */}
      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto pb-2 scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {products.map((product, index) => (
          <Link
            key={product.id}
            href={`/catalogue/${product.slug}`}
            className="flex-shrink-0 w-48 bg-white rounded-xl border border-gray-100 hover:border-[#f5c200] hover:shadow-lg transition-all group"
          >
            <div className="relative">
              <div className="bg-gray-50 rounded-t-xl h-36 flex items-center justify-center overflow-hidden">
                {product.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Package className="h-14 w-14 text-gray-200 group-hover:text-gray-300 transition-colors" />
                )}
              </div>
              {showRank && index < 3 && (
                <div className="absolute top-2 left-2 text-black text-xs font-black px-2 py-0.5 rounded-full bg-[#f5c200]">
                  #{index + 1}
                </div>
              )}
              {product.stockQty > 0 ? (
                <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-medium px-2 py-0.5 rounded-full">
                  Stock
                </div>
              ) : (
                <div className="absolute top-2 right-2 bg-red-400 text-white text-xs font-medium px-2 py-0.5 rounded-full">
                  Épuisé
                </div>
              )}
            </div>
            <div className="p-3">
              <div className="text-xs text-gray-400 mb-0.5">{product.brand?.name}</div>
              <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-tight mb-1 group-hover:text-[#f5c200] transition-colors">
                {product.name}
              </h3>
              {product.refOem && (
                <div className="text-xs text-gray-400 mb-2 font-mono">{product.refOem}</div>
              )}
              <div className="font-black text-[#f5c200] text-base">
                {parseFloat(product.priceTtc.toString()).toFixed(3)}
                <span className="text-xs font-normal text-gray-500 ml-1">TND</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <style jsx>{`
        div::-webkit-scrollbar { display: none; }
      `}</style>
    </section>
  )
}
