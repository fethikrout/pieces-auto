import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import MainLayout from '@/components/layout/MainLayout'
import Header from '@/components/layout/Header'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'TAXI 86 — Vente Pièce De Rechange Automobile',
    template: '%s | TAXI 86',
  },
  description: 'TAXI 86 — Vente de pièces de rechange automobiles en Tunisie. Recherche par plaque ou marque/modèle. Livraison partout en Tunisie.',
  keywords: ['pièces auto Tunisie', 'pièces détachées', 'TAXI 86', 'pièces rechange Tunisie', 'vente pièce auto'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen flex flex-col bg-gray-50">
            <MainLayout header={<Header />}>{children}</MainLayout>
          </div>
        </Providers>
      </body>
    </html>
  )
}
