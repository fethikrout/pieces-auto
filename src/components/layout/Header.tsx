'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ShoppingCart, User, Search, Menu, X, Phone } from 'lucide-react'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useCart } from '@/components/cart/CartProvider'

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { data: session } = useSession()
  const { count } = useCart()

  const serviceLinks = [
    { href: '/services/entretien-moto-scooter', label: 'Entretien moto/scooter' },
    { href: '/services/revision-voiture', label: 'Révision voiture' },
    { href: '/services/vidange', label: 'Vidange' },
    { href: '/services/climatisation', label: 'Climatisation' },
    { href: '/services/freinage', label: 'Freinage' },
    { href: '/services/courroies', label: 'Courroies' },
    { href: '/services/batterie', label: 'Batterie' },
    { href: '/services/depollution', label: 'Dépollution' },
    { href: '/services/echappement', label: 'Echappement' },
    { href: '/services/amortisseurs', label: 'Amortisseurs' },
    { href: '/services/forfaits-controles', label: 'Forfaits contrôles' },
  ]

  const navLinks = [
    { href: '/catalogue', label: 'Catalogue' },
    { href: '/recherche', label: 'Recherche véhicule' },
    { href: '/services', label: 'Nos services', submenu: serviceLinks },
    { href: '/pro', label: 'Espace Pro' },
    { href: '/contact', label: 'Contact' },
  ]

  return (
    <header className="bg-white text-black sticky top-0 z-50 shadow-lg">
      {/* Top bar */}
      <div className="bg-[#f5c200] text-black py-1 px-4 text-center text-xs font-medium">
        <span>Livraison partout en Tunisie · Paiement à la livraison disponible · </span>
        <a href="tel:+21671000000" className="font-bold hover:underline inline-flex items-center gap-1">
          <Phone className="inline h-3 w-3" /> 71 000 000
        </a>
      </div>

      {/* Main header */}
      <div className="logo max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex-shrink-0">
          <div className="relative h-14 w-40">
            <Image
              src="/images/logo.png"
              alt="TAXI 86 — Vente Pièce De Rechange Automobile"
              fill
              className="object-contain object-left"
              priority
            />
          </div>
        </Link>

        {/* Search bar - desktop */}
        <div className="hidden md:flex flex-1 max-w-xl">
          <form action="/catalogue" method="get" className="flex w-full">
            <input
              type="text"
              name="q"
              placeholder="Référence, désignation, marque..."
              className="flex-1 px-4 py-2 text-black rounded-l-lg text-sm outline-none border border-gray-300"
            />
            <button
              type="submit"
              className="bg-[#f5c200] text-black px-4 py-2 rounded-r-lg hover:bg-yellow-400 transition-colors font-medium"
            >
              <Search className="h-5 w-5" />
            </button>
          </form>
        </div>

        {/* Nav icons */}
        <div className="flex items-center gap-3">
          <Link
            href={session ? '/compte' : '/compte/connexion'}
            className="flex items-center gap-1 text-black hover:text-[#f5c200] transition-colors text-sm"
          >
            <User className="h-5 w-5" />
            <span className="hidden md:block">
              {session ? session.user?.name?.split(' ')[0] : 'Compte'}
            </span>
          </Link>

          <Link href="/panier" className="flex items-center gap-1 text-black hover:text-[#f5c200] transition-colors relative">
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden md:block text-sm">Panier</span>
            {count > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#f5c200] text-black text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold">
                {count > 9 ? '9+' : count}
              </span>
            )}
          </Link>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-1"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Desktop nav */}
      <nav className="hidden md:block border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 flex gap-6">
          {navLinks.map((link) => (
            link.submenu ? (
              <div key={link.href} className="relative group flex items-center">
                <Link
                  href={link.href}
                  className="py-3 text-sm font-medium hover:text-[#f5c200] transition-colors border-b-2 border-transparent hover:border-[#f5c200]"
                >
                  {link.label}
                </Link>

                <div className="absolute left-0 top-full z-20 mt-0 hidden min-w-[220px] border border-gray-800 bg-black p-3 shadow-2xl group-hover:block">
                  {link.submenu.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block px-3 py-2 text-sm text-gray-200 hover:bg-gray-900 hover:text-[#f5c200] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="py-3 text-sm font-medium hover:text-[#f5c200] transition-colors border-b-2 border-transparent hover:border-[#f5c200]"
              >
                {link.label}
              </Link>
            )
          ))}
        </div>
      </nav>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-800 bg-black">
          {/* Mobile search */}
          <div className="px-4 py-3">
            <form action="/catalogue" method="get" className="flex">
              <input
                type="text"
                name="q"
                placeholder="Rechercher..."
                className="flex-1 px-3 py-2 text-black rounded-l text-sm outline-none"
              />
              <button type="submit" className="bg-[#f5c200] text-black px-3 py-2 rounded-r">
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>
          <nav className="pb-3">
            {navLinks.map((link) => (
              <div key={link.href}>
                <Link
                  href={link.href}
                  className="block px-4 py-3 text-sm hover:bg-gray-900 hover:text-[#f5c200] border-b border-gray-800"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
                {link.submenu?.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block px-8 py-3 text-sm text-gray-400 hover:bg-gray-900 hover:text-[#f5c200] border-b border-gray-800"
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
