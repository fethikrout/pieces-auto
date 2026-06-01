import TecDocLookup from '@/components/tecdoc/TecDocLookup'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Recherche TecDoc — Pièces par référence constructeur',
}

export default function TecDocPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-2">Catalogue TecDoc</h1>
        <p className="text-gray-500">
          Recherchez les pièces compatibles avec votre véhicule par référence constructeur (OEM).
          Sélectionnez la marque, le modèle et l&apos;année pour voir les références disponibles.
        </p>
      </div>

      <TecDocLookup />

      <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
        <strong>Mode démonstration</strong> — Les données affichées sont générées par un mock TecDoc.
        Les références et caractéristiques techniques sont représentatives mais non contractuelles.
        La connexion avec le vrai TecDoc TAPI activera les données officielles.
      </div>
    </div>
  )
}
