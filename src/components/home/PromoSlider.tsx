'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Tag, Truck, Wrench, Users, Star } from 'lucide-react'

// Slides par défaut si la DB est vide
const DEFAULT_SLIDES = [
  {
    id: 'default-1',
    badge: 'PROMO',
    title: 'Jusqu\'à -25%',
    subtitle: 'Offre spéciale',
    description: 'Profitez de nos meilleures offres sur les pièces auto',
    ctaLabel: 'Voir les offres',
    ctaHref: '/catalogue',
    image: '/images/slides/slide-promo.png',
    overlayDark: false,
    bigText: '-25%',
    icon: Tag,
    bg: 'from-yellow-500/60 to-yellow-700/70',
  },
  {
    id: 'default-2',
    badge: 'LIVRAISON',
    title: 'Livraison rapide',
    subtitle: 'Partenaires de confiance',
    description: 'Commandez avant 14h, expédié le jour même partout en Tunisie',
    ctaLabel: 'Commander',
    ctaHref: '/catalogue',
    image: '/images/slides/slide-livraison.png',
    overlayDark: true,
    bigText: 'EXPRESS',
    icon: Truck,
    bg: 'from-black/60 to-gray-900/70',
  },
  {
    id: 'default-3',
    badge: 'LARGE CHOIX',
    title: '+50 marques',
    subtitle: 'de véhicules référencées',
    description: 'Peugeot, Renault, VW, Toyota, Hyundai et plus',
    ctaLabel: 'Rechercher mon véhicule',
    ctaHref: '/recherche?mode=marque',
    image: '/images/slides/slide-marques.png',
    overlayDark: true,
    bigText: '+50',
    icon: Wrench,
    bg: 'from-black/50 to-gray-900/60',
  },
  {
    id: 'default-4',
    badge: 'ESPACE PRO',
    title: 'Offre Professionnels',
    subtitle: 'Garages & Revendeurs',
    description: 'Prix remisés & devis express — Commandes en volume, facturation B2B',
    ctaLabel: 'Accéder à l\'espace pro',
    ctaHref: '/pro',
    image: '/images/slides/slide-pro.png',
    overlayDark: true,
    bigText: 'PRO',
    icon: Users,
    bg: 'from-black/50 to-gray-900/60',
  },
]

type DbSlide = {
  id: string
  title: string
  subtitle?: string | null
  description?: string | null
  badge?: string | null
  bigText?: string | null
  ctaLabel: string
  ctaHref: string
  image?: string | null
  overlayDark: boolean
}

export default function PromoSlider() {
  const [slides, setSlides] = useState<typeof DEFAULT_SLIDES>(DEFAULT_SLIDES)
  const [current, setCurrent] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  // Charger les slides depuis la DB
  useEffect(() => {
    fetch('/api/slides')
      .then(r => r.json())
      .then((data: DbSlide[]) => {
        if (data.length > 0) {
          setSlides(data.map(s => ({
            id: s.id,
            badge: s.badge || '',
            title: s.title,
            subtitle: s.subtitle || '',
            description: s.description || '',
            ctaLabel: s.ctaLabel,
            ctaHref: s.ctaHref,
            image: s.image || '',
            overlayDark: s.overlayDark,
            bigText: s.bigText || '',
            icon: Star,
            bg: s.overlayDark ? 'from-black/70 to-gray-900/80' : 'from-yellow-400/80 to-yellow-500/80',
          })))
        }
      })
      .catch(() => {}) // garde les slides par défaut
  }, [])

  const goTo = useCallback((index: number) => {
    if (isAnimating) return
    setIsAnimating(true)
    setCurrent(index)
    setTimeout(() => setIsAnimating(false), 350)
  }, [isAnimating])

  const prev = useCallback(() => goTo(current === 0 ? slides.length - 1 : current - 1), [current, slides.length, goTo])
  const next = useCallback(() => goTo(current === slides.length - 1 ? 0 : current + 1), [current, slides.length, goTo])

  useEffect(() => {
    const timer = setInterval(next, 4500)
    return () => clearInterval(timer)
  }, [next])

  const slide = slides[current]
  const dark = slide.overlayDark
  const textColor = dark ? 'text-white' : 'text-black'
  const mutedColor = dark ? 'text-gray-300' : 'text-black/60'
  const accentColor = dark ? '#f5c200' : '#000'
  const btnBg = dark ? '#f5c200' : '#000'
  const btnText = dark ? '#000' : '#fff'
  const Icon = slide.icon

  return (
    <div className="relative rounded-2xl overflow-hidden shadow-2xl h-full min-h-[330px]">

      {/* Image de fond */}
      {slide.image && (
        <Image
          key={slide.id}
          src={slide.image}
          alt={slide.title}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 75vw"
          priority={current === 0}
        />
      )}

      {/* Overlay / fond de couleur */}
      <div className={`absolute inset-0 bg-gradient-to-br ${slide.bg} transition-all duration-300`} />

      {/* Contenu */}
      <div className="relative z-10 flex h-full min-h-[330px] items-center gap-3 sm:gap-7 px-4 sm:px-8 py-8">

        {/* Badge icône */}
        <div
          className="flex-shrink-0 w-16 h-16 sm:w-28 sm:h-28 rounded-2xl flex flex-col items-center justify-center shadow-xl"
          style={{ background: accentColor }}
        >
          <Icon className="h-6 w-6 sm:h-10 sm:w-10 mb-0.5 sm:mb-1" style={{ color: dark ? '#000' : '#fff' }} />
          {slide.bigText && (
            <span className="font-black text-xs sm:text-base leading-none" style={{ color: dark ? '#000' : '#fff' }}>
              {slide.bigText}
            </span>
          )}
        </div>

        {/* Textes */}
        <div className="flex-1 min-w-0">
          {slide.badge && (
            <span
              className="text-xs font-bold uppercase tracking-widest mb-1 sm:mb-2 inline-block px-2 py-0.5 rounded-full border"
              style={{ color: accentColor, borderColor: accentColor }}
            >
              {slide.badge}
            </span>
          )}
          <h3 className={`text-xl sm:text-3xl font-black leading-tight mb-1 ${textColor}`}>{slide.title}</h3>
          {slide.subtitle && <p className={`text-sm sm:text-base font-semibold ${textColor} mb-1`}>{slide.subtitle}</p>}
          {slide.description && <p className={`hidden sm:block text-sm ${mutedColor} mb-4`}>{slide.description}</p>}
          <Link
            href={slide.ctaHref}
            className="inline-flex items-center gap-1 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105 mt-2 sm:mt-0"
            style={{ background: btnBg, color: btnText }}
          >
            {slide.ctaLabel}
            <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
          </Link>
        </div>
      </div>

      {/* Prev / Next */}
      <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/60 text-white rounded-full p-1.5 z-20">
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/60 text-white rounded-full p-1.5 z-20">
        <ChevronRight className="h-4 w-4" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className="rounded-full transition-all"
            style={{
              width: i === current ? '18px' : '7px',
              height: '7px',
              background: i === current ? (dark ? '#f5c200' : '#000') : 'rgba(255,255,255,0.5)',
            }}
          />
        ))}
      </div>
    </div>
  )
}
