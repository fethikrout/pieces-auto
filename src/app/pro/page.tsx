import Link from 'next/link'
import { Users, Tag, FileText, Package, ChevronRight, CheckCircle } from 'lucide-react'

export const metadata = { title: 'Espace Professionnel' }

export default function ProPage() {
  const avantages = [
    'Prix remisés sur tout le catalogue',
    'Commandes en grande quantité',
    'Devis personnalisés sous 24h',
    'Factures avec numéro de TVA',
    'Contact dédié (email + WhatsApp)',
    'Historique complet des commandes',
  ]

  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-br from-gray-900 to-black text-white py-14 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[#f5c200] text-black text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wider">
            <Users className="h-3 w-3" /> Espace Professionnel
          </div>
          <h1 className="text-3xl md:text-4xl font-black mb-4">
            Garages, revendeurs, professionnels de l&apos;auto
          </h1>
          <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
            Accédez à des prix professionnels, passez des commandes en volume et gérez vos devis en ligne.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/compte/inscription?type=pro"
              className="inline-flex items-center justify-center gap-2 bg-[#f5c200] text-black px-8 py-3 rounded-lg font-bold hover:bg-yellow-500 transition-colors"
            >
              Créer un compte pro <ChevronRight className="h-4 w-4" />
            </Link>
            <Link
              href="/compte/connexion"
              className="inline-flex items-center justify-center gap-2 border-2 border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-black transition-colors"
            >
              Me connecter
            </Link>
          </div>
        </div>
      </div>

      {/* Avantages */}
      <div className="max-w-5xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-black text-gray-900 mb-8 text-center">Vos avantages pro</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: Tag, title: 'Prix remisés', desc: "Tarifs professionnels sur l'ensemble du catalogue, adaptés à votre volume d'achats." },
            { icon: Package, title: 'Commandes en volume', desc: 'Commandez en grandes quantités avec des délais de livraison optimisés.' },
            { icon: FileText, title: 'Devis personnalisés', desc: 'Soumettez votre liste de pièces, recevez un devis sous 24h avec prix pro.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-xl border border-gray-100 p-6 text-center">
              <div className="bg-yellow-50 text-[#f5c200] rounded-xl p-4 w-fit mx-auto mb-4">
                <Icon className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-gray-50 rounded-2xl p-8">
          <h3 className="font-bold text-gray-900 mb-4">Tout ce qui est inclus :</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {avantages.map((a) => (
              <div key={a} className="flex items-center gap-2 text-gray-700">
                <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                {a}
              </div>
            ))}
          </div>
        </div>

        {/* CTA devis */}
        <div className="mt-10 bg-black text-white rounded-2xl p-8 text-center">
          <h3 className="text-xl font-black mb-2">Besoin d&apos;un devis immédiat ?</h3>
          <p className="text-gray-300 text-sm mb-5">
            Remplissez notre formulaire avec la liste de pièces souhaitées et nous vous répondons rapidement.
          </p>
          <Link
            href="/pro/devis"
            className="inline-flex items-center gap-2 bg-[#f5c200] text-black px-6 py-3 rounded-lg font-bold hover:bg-yellow-500 transition-colors"
          >
            <FileText className="h-4 w-4" />
            Demander un devis
          </Link>
        </div>
      </div>
    </div>
  )
}
