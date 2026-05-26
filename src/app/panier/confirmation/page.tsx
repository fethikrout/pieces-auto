import Link from 'next/link'
import { CheckCircle, ShoppingBag, Home } from 'lucide-react'

export default function ConfirmationPage({ searchParams }: { searchParams: { id?: string } }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="bg-white rounded-2xl border border-gray-100 p-10">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="h-8 w-8 text-green-500" />
        </div>
        <h1 className="text-2xl font-black text-gray-900 mb-2">Commande confirmée !</h1>
        <p className="text-gray-500 mb-1">Merci pour votre confiance.</p>
        {searchParams.id && (
          <p className="text-xs text-gray-400 mb-6">
            Référence commande : <span className="font-mono font-semibold text-gray-600">{searchParams.id.slice(-8).toUpperCase()}</span>
          </p>
        )}
        <p className="text-sm text-gray-500 bg-yellow-50 border border-yellow-100 rounded-lg p-4 mb-8">
          Vous serez contacté(e) sous 24h pour confirmer les détails de livraison. En cas de question, appelez-nous au <a href="tel:+21671000000" className="font-bold text-[#f5c200]">71 000 000</a>.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/" className="flex items-center gap-2 border-2 border-gray-200 text-gray-600 px-5 py-2.5 rounded-lg font-bold hover:border-gray-300 transition-colors text-sm">
            <Home className="h-4 w-4" /> Accueil
          </Link>
          <Link href="/catalogue" className="flex items-center gap-2 bg-[#f5c200] text-black px-5 py-2.5 rounded-lg font-bold hover:bg-yellow-500 transition-colors text-sm">
            <ShoppingBag className="h-4 w-4" /> Continuer mes achats
          </Link>
        </div>
      </div>
    </div>
  )
}
