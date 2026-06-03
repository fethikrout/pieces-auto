import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { backendFetch } from '@/lib/backend'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { FileText, Clock, CheckCircle, XCircle, Eye } from 'lucide-react'

export const metadata = { title: 'Mes devis — Espace PRO' }

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  PENDING:  { label: 'En attente',  color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  REVIEWED: { label: 'En cours',    color: 'bg-blue-100 text-blue-700',     icon: Eye },
  ACCEPTED: { label: 'Accepté',     color: 'bg-green-100 text-green-700',   icon: CheckCircle },
  REJECTED: { label: 'Refusé',      color: 'bg-red-100 text-red-700',       icon: XCircle },
}

export default async function MesDevisPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/compte/connexion?callbackUrl=/pro/mes-devis')

  const userId = (session.user as any).id
  let quotes: any[] = []
  try {
    quotes = await backendFetch(`/quotes/my/${userId}`)
  } catch {
    quotes = []
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Mes demandes de devis</h1>
          <p className="text-sm text-gray-500 mt-1">{quotes.length} demande{quotes.length !== 1 ? 's' : ''}</p>
        </div>
        <Link
          href="/pro/devis"
          className="bg-[#f5c200] text-black font-bold px-4 py-2 rounded-lg text-sm hover:bg-[#e6b800] transition-colors"
        >
          Nouvelle demande
        </Link>
      </div>

      {quotes.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-2xl py-20 text-center">
          <FileText className="h-12 w-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">Aucune demande de devis</p>
          <Link href="/pro/devis" className="mt-4 inline-block text-sm text-[#f5c200] hover:underline font-medium">
            Faire une demande →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {quotes.map((quote: any) => {
            const cfg = STATUS_CONFIG[quote.status] ?? STATUS_CONFIG.PENDING
            const Icon = cfg.icon
            return (
              <div key={quote.id} className="bg-white border border-gray-100 rounded-xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-gray-800">#{quote.id.slice(-8).toUpperCase()}</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>
                        <Icon className="h-3 w-3" />
                        {cfg.label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      {new Date(quote.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    {quote.message && (
                      <p className="text-sm text-gray-600 mt-2 line-clamp-2">{quote.message}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-medium text-gray-700">{quote.items?.length ?? 0} pièce{(quote.items?.length ?? 0) !== 1 ? 's' : ''}</div>
                  </div>
                </div>

                {quote.items?.length > 0 && (
                  <div className="mt-4 border-t border-gray-50 pt-4">
                    <div className="space-y-1">
                      {quote.items.slice(0, 3).map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between text-sm text-gray-600">
                          <span className="truncate">{item.name}{item.reference ? ` — ${item.reference}` : ''}</span>
                          <span className="shrink-0 ml-4 text-gray-400">×{item.qty}</span>
                        </div>
                      ))}
                      {quote.items.length > 3 && (
                        <p className="text-xs text-gray-400">+{quote.items.length - 3} autres pièces</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
