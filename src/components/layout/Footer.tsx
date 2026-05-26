import Link from 'next/link'
import Image from 'next/image'
import { Phone, Mail, MapPin, Facebook, Instagram } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-black text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div>
          <div className="mb-4">
            <div className="relative h-16 w-44">
              <Image
                src="/images/logo.png"
                alt="TAXI 86 — Vente Pièce De Rechange Automobile"
                fill
                className="object-contain object-left"
              />
            </div>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            Votre spécialiste en pièces détachées automobiles. Livraison partout en Tunisie.
          </p>
          <div className="flex gap-3 mt-4">
            <a href="#" className="hover:text-[#f5c200] transition-colors">
              <Facebook className="h-5 w-5" />
            </a>
            <a href="#" className="hover:text-[#f5c200] transition-colors">
              <Instagram className="h-5 w-5" />
            </a>
          </div>
        </div>

        {/* Navigation */}
        <div>
          <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Navigation</h3>
          <ul className="space-y-2 text-sm">
            {[
              { href: '/catalogue', label: 'Catalogue' },
              { href: '/recherche', label: 'Recherche par plaque' },
              { href: '/pro', label: 'Espace professionnel' },
              { href: '/contact', label: 'Contact' },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-[#f5c200] transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer */}
        <div>
          <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Mon compte</h3>
          <ul className="space-y-2 text-sm">
            {[
              { href: '/compte', label: 'Mon espace client' },
              { href: '/compte/commandes', label: 'Mes commandes' },
              { href: '/panier', label: 'Mon panier' },
              { href: '/mentions-legales', label: 'Mentions légales' },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-[#f5c200] transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-[#f5c200] flex-shrink-0 mt-0.5" />
              <span>Votre adresse, Ville, Tunisie</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#f5c200] flex-shrink-0" />
              <a href="tel:+21671000000" className="hover:text-[#f5c200] transition-colors">
                71 000 000
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#f5c200] flex-shrink-0" />
              <a href="mailto:contact@taxi86.tn" className="hover:text-[#f5c200] transition-colors">
                contact@taxi86.tn
              </a>
            </li>
          </ul>
          <div className="mt-4 text-xs text-gray-500">
            Lun – Sam : 8h00 – 18h00
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800 py-4 px-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} TAXI 86 — Vente Pièce De Rechange Automobile. Tous droits réservés.
      </div>
    </footer>
  )
}
