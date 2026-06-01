'use client'

import { useState, useEffect, Suspense } from 'react'
import { Search, Car, ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

interface VehicleMake { id: string; name: string }
interface VehicleModel { id: string; name: string }
interface VehicleYear { id: string; year: number }

function RechercheContent() {
  const searchParams = useSearchParams()
  const mode = searchParams.get('mode') ?? 'plaque'

  const [activeTab, setActiveTab] = useState<'plaque' | 'marque'>(
    mode === 'marque' ? 'marque' : 'plaque'
  )

  // Plaque state
  const [plate, setPlate] = useState('')
  const [plateLoading, setPlateLoading] = useState(false)
  const [plateResult, setPlateResult] = useState<any>(null)
  const [plateError, setPlateError] = useState('')

  // Marque/modèle state
  const [makes, setMakes] = useState<VehicleMake[]>([])
  const [models, setModels] = useState<VehicleModel[]>([])
  const [years, setYears] = useState<VehicleYear[]>([])
  const [selectedMake, setSelectedMake] = useState(searchParams.get('marque') ?? '')
  const [selectedModel, setSelectedModel] = useState('')
  const [selectedYear, setSelectedYear] = useState('')

  useEffect(() => {
    fetch('/api/vehicle-makes')
      .then(r => r.json())
      .then(data => setMakes(Array.isArray(data) ? data : []))
      .catch(() => setMakes([]))
  }, [])

  useEffect(() => {
    if (!selectedMake) { setModels([]); setSelectedModel(''); return }
    const make = makes.find(m => m.name === selectedMake)
    if (make) {
      fetch(`/api/vehicle-makes/${make.id}/models`)
        .then(r => r.json())
        .then(data => setModels(Array.isArray(data) ? data : []))
        .catch(() => setModels([]))
    }
    setSelectedModel('')
    setSelectedYear('')
  }, [selectedMake, makes])

  useEffect(() => {
    if (!selectedModel) { setYears([]); setSelectedYear(''); return }
    const model = models.find(m => m.name === selectedModel)
    if (model) {
      fetch(`/api/vehicle-makes/models/${model.id}/years`)
        .then(r => r.json())
        .then(data => setYears(Array.isArray(data) ? data : []))
        .catch(() => setYears([]))
    }
    setSelectedYear('')
  }, [selectedModel, models])

  async function handlePlateLookup(e: React.FormEvent) {
    e.preventDefault()
    if (!plate.trim()) return
    setPlateLoading(true)
    setPlateError('')
    setPlateResult(null)
    try {
      const res = await fetch('/api/vehicle-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plate: plate.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Erreur')
      setPlateResult(data)
    } catch (err: any) {
      setPlateError(err.message)
    } finally {
      setPlateLoading(false)
    }
  }

  const marqueSearchUrl = selectedMake && selectedModel && selectedYear
    ? `/catalogue?marque=${encodeURIComponent(selectedMake)}&modele=${encodeURIComponent(selectedModel)}&annee=${selectedYear}`
    : null

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-gray-900 mb-2">Recherche de pièces</h1>
      <p className="text-gray-500 mb-8">Trouvez les pièces compatibles avec votre véhicule</p>

      {/* Tabs */}
      <div className="flex flex-col md:flex-row gap-2 mb-8">
        {(['plaque', 'marque'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`w-full md:flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-colors ${
              activeTab === tab
                ? 'bg-[#f5c200] text-black shadow'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-[#f5c200]'
            }`}
          >
            {tab === 'plaque' ? "🔍 Par plaque d'immatriculation" : '🚗 Par Marque / Modèle / Année'}
          </button>
        ))}
      </div>

      {/* Plaque form */}
      {activeTab === 'plaque' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Car className="h-5 w-5 text-[#f5c200]" />
            Recherche par plaque tunisienne
          </h2>
          <form onSubmit={handlePlateLookup} className="flex flex-col md:flex-row gap-3 md:gap-2">
            <input
              type="text"
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              placeholder="Ex: 123 تونس 456"
              className="w-full md:flex-1 px-4 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
              dir="rtl"
            />
            <button
              type="submit"
              disabled={plateLoading || !plate.trim()}
              className="w-full md:w-auto bg-[#f5c200] text-black px-6 py-3 rounded-lg font-medium hover:bg-yellow-500 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {plateLoading ? (
                <span className="animate-spin">⏳</span>
              ) : (
                <Search className="h-4 w-4" />
              )}
              Rechercher
            </button>
          </form>

          {plateError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {plateError}
            </div>
          )}

          {plateResult && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
              <div className="font-bold text-green-800 mb-2">Véhicule identifié :</div>
              <div className="grid grid-cols-2 gap-2 text-sm text-green-700">
                <div><span className="font-medium">Marque :</span> {plateResult.make}</div>
                <div><span className="font-medium">Modèle :</span> {plateResult.model}</div>
                <div><span className="font-medium">Année :</span> {plateResult.year}</div>
                {plateResult.engine && (
                  <div><span className="font-medium">Moteur :</span> {plateResult.engine}</div>
                )}
              </div>
              <Link
                href={`/catalogue?marque=${encodeURIComponent(plateResult.make)}&modele=${encodeURIComponent(plateResult.model)}&annee=${plateResult.year}`}
                className="mt-3 inline-flex items-center gap-2 bg-[#f5c200] text-black px-5 py-2 rounded-lg text-sm font-medium hover:bg-yellow-500 transition-colors"
              >
                Voir les pièces compatibles →
              </Link>
            </div>
          )}

          <p className="mt-4 text-xs text-gray-400">
            La recherche par plaque utilise vehiculeapi.tn.
            Résultats basés sur les données d'immatriculation tunisiennes.
          </p>
        </div>
      )}

      {/* Marque/Modèle form */}
      {activeTab === 'marque' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Car className="h-5 w-5 text-[#f5c200]" />
            Sélectionnez votre véhicule
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Marque */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Marque
              </label>
              <div className="relative">
                <select
                  value={selectedMake}
                  onChange={(e) => setSelectedMake(e.target.value)}
                  className="w-full px-3 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] appearance-none bg-white"
                >
                  <option value="">— Choisir —</option>
                  {makes.map((m) => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Modèle */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Modèle
              </label>
              <div className="relative">
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={!selectedMake}
                  className="w-full px-3 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] appearance-none bg-white disabled:bg-gray-50 disabled:text-gray-400"
                >
                  <option value="">— Choisir —</option>
                  {models.map((m) => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Année */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Année
              </label>
              <div className="relative">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  disabled={!selectedModel}
                  className="w-full px-3 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] appearance-none bg-white disabled:bg-gray-50 disabled:text-gray-400"
                >
                  <option value="">— Choisir —</option>
                  {years.sort((a, b) => b.year - a.year).map((y) => (
                    <option key={y.id} value={y.year}>{y.year}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {marqueSearchUrl && (
            <div className="mt-6 flex flex-col gap-3">
              <Link
                href={marqueSearchUrl}
                className="w-full flex items-center justify-center gap-2 bg-[#f5c200] text-black py-3 rounded-lg font-bold hover:bg-yellow-500 transition-colors"
              >
                <Search className="h-5 w-5" />
                Voir les pièces pour {selectedMake} {selectedModel} {selectedYear}
              </Link>
              {/* Raccourci TecDoc : catalogue freinage avec cross-ref OEM */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { cat: 'freinage', label: 'Freinage' },
                  { cat: 'filtres', label: 'Filtres' },
                  { cat: 'suspension', label: 'Suspension' },
                  { cat: 'moteur', label: 'Moteur' },
                ].map(({ cat, label }) => (
                  <Link
                    key={cat}
                    href={`/catalogue?marque=${encodeURIComponent(selectedMake)}&modele=${encodeURIComponent(selectedModel)}&annee=${selectedYear}&categorie=${cat}`}
                    className="flex items-center justify-center gap-1.5 border border-gray-200 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:border-[#f5c200] hover:text-black transition-colors"
                  >
                    <span className="text-[10px] bg-black text-white px-1 py-0.5 rounded font-bold">TD</span>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function RecherchePage() {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto px-4 py-10 text-gray-400">Chargement...</div>}>
      <RechercheContent />
    </Suspense>
  )
}
