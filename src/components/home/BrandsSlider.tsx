'use client'

import { useRef, useCallback } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type Brand = { name: string; logoUrl: string | null; productCount: number }

const BRAND_COLORS: Record<string, { bg: string; text: string }> = {
  BOSCH:       { bg: '#C8102E', text: '#fff' },
  VALEO:       { bg: '#003087', text: '#fff' },
  BREMBO:      { bg: '#C8102E', text: '#fff' },
  MANN:        { bg: '#C8102E', text: '#fff' },
  SACHS:       { bg: '#1A1A2E', text: '#fff' },
  GATES:       { bg: '#E05C00', text: '#fff' },
  NGK:         { bg: '#003087', text: '#fff' },
  FEBI:        { bg: '#003087', text: '#fff' },
  TRW:         { bg: '#003087', text: '#fff' },
  SKF:         { bg: '#002B5C', text: '#fff' },
  FAG:         { bg: '#002B5C', text: '#fff' },
  VARTA:       { bg: '#1E3A5F', text: '#fff' },
  MONROE:      { bg: '#C8102E', text: '#fff' },
  KYB:         { bg: '#C8102E', text: '#fff' },
  MEYLE:       { bg: '#003087', text: '#fff' },
  TEXTAR:      { bg: '#222', text: '#fff' },
  FERODO:      { bg: '#1A1A2E', text: '#fff' },
  ATE:         { bg: '#C8102E', text: '#fff' },
  MAHLE:       { bg: '#003087', text: '#fff' },
  CONTINENTAL: { bg: '#F90', text: '#000' },
  LUK:         { bg: '#C8102E', text: '#fff' },
  INA:         { bg: '#003087', text: '#fff' },
  DENSO:       { bg: '#003087', text: '#fff' },
  HELLA:       { bg: '#FFED00', text: '#000' },
  PURFLUX:     { bg: '#003087', text: '#fff' },
}

function getColors(name: string) {
  const key = Object.keys(BRAND_COLORS).find(k => name.toUpperCase().includes(k))
  return key ? BRAND_COLORS[key] : { bg: '#1f2937', text: '#fff' }
}

function initials(name: string) {
  return name.split(/[\s\-\/]/).map(w => w[0] ?? '').join('').toUpperCase().slice(0, 4)
}

const SCROLL_AMOUNT = 160 * 3 // 3 cartes

export default function BrandsSlider({ brands }: { brands: Brand[] }) {
  const trackRef = useRef<HTMLDivElement>(null)

  const scroll = useCallback((dir: 'prev' | 'next') => {
    trackRef.current?.scrollBy({
      left: dir === 'next' ? SCROLL_AMOUNT : -SCROLL_AMOUNT,
      behavior: 'smooth',
    })
  }, [])

  if (brands.length === 0) return null

  return (
    <section className="bg-gray-100 py-10">
      <div className="max-w-7xl mx-auto px-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-black text-gray-900">Nos fabricants</h2>
            <p className="text-gray-500 text-sm mt-0.5">
              Marques de pièces disponibles dans notre catalogue
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll('prev')}
              aria-label="Précédent"
              className="w-9 h-9 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:border-[#f5c200] hover:text-black transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scroll('next')}
              aria-label="Suivant"
              className="w-9 h-9 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:border-[#f5c200] hover:text-black transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <Link
              href="/catalogue"
              className="ml-2 text-[#f5c200] text-sm font-medium hover:underline hidden sm:flex items-center gap-1"
            >
              Tout voir <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Piste */}
        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto pb-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <style>{`div::-webkit-scrollbar { display: none; }`}</style>

          {brands.map((brand) => {
            const { bg, text } = getColors(brand.name)
            return (
              <Link
                key={brand.name}
                href={`/catalogue?fabricant=${encodeURIComponent(brand.name)}`}
                className="flex-shrink-0 w-36 rounded-2xl overflow-hidden border-2 border-transparent hover:border-[#f5c200] transition-all group"
              >
                <div
                  className="h-20 flex items-center justify-center"
                  style={{ background: bg }}
                >
                  {brand.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      className="h-12 w-full object-contain px-3 group-hover:scale-110 transition-transform"
                    />
                  ) : (
                    <span
                      className="font-black text-2xl tracking-tight px-2 text-center group-hover:scale-110 transition-transform inline-block select-none"
                      style={{ color: text }}
                    >
                      {initials(brand.name)}
                    </span>
                  )}
                </div>
                <div className="bg-[#181818] px-3 py-2">
                  <p className="text-white text-xs font-bold truncate">{brand.name}</p>
                  <p className="text-gray-500 text-[10px] mt-0.5">{brand.productCount} réf.</p>
                </div>
              </Link>
            )
          })}
        </div>

      </div>
    </section>
  )
}
