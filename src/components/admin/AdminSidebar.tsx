'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Package, ShoppingBag, FileText,
  FolderOpen, Tag, Users, Images, LogOut, ExternalLink,
} from 'lucide-react'
import { signOut } from 'next-auth/react'

const nav = [
  { href: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, exact: true },
  { href: '/admin/produits', label: 'Produits', icon: Package },
  { href: '/admin/commandes', label: 'Commandes', icon: ShoppingBag },
  { href: '/admin/articles', label: 'Services', icon: FileText },
  { href: '/admin/categories', label: 'Catégories', icon: FolderOpen },
  { href: '/admin/marques', label: 'Marques', icon: Tag },
  { href: '/admin/clients', label: 'Clients', icon: Users },
  { href: '/admin/slides', label: 'Slides', icon: Images },
]

export default function AdminSidebar() {
  const pathname = usePathname()

  return (
    <div className="w-60 min-h-screen bg-gray-900 flex flex-col flex-shrink-0 sticky top-0 h-screen overflow-y-auto">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="bg-[#f5c200] rounded-lg w-9 h-9 flex items-center justify-center flex-shrink-0">
            <span className="text-black font-black text-xs">T86</span>
          </div>
          <div>
            <div className="text-white font-black text-sm leading-tight">TAXI 86</div>
            <div className="text-gray-500 text-xs">Administration</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map(({ href, label, icon: Icon, exact }) => {
          const isActive = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#f5c200] text-black'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-gray-800 space-y-0.5">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
        >
          <ExternalLink className="h-4 w-4 flex-shrink-0" />
          Voir le site
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/compte/connexion' })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-colors"
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          Déconnexion
        </button>
      </div>
    </div>
  )
}
