'use client'

import { useState } from 'react'
import { Search, ChevronDown, ChevronRight, Package, Tag, Info } from 'lucide-react'
import type { TecDocArticle, TecDocArticleGroup } from '@/lib/tecdoc'

interface Props {
  /** Format attendu : "Peugeot:308:2015" */
  vehicleId?: string
}

export default function TecDocLookup({ vehicleId: initialVehicleId }: Props) {
  const [make, setMake]     = useState(initialVehicleId?.split(':')[0] ?? '')
  const [model, setModel]   = useState(initialVehicleId?.split(':')[1] ?? '')
  const [year, setYear]     = useState(initialVehicleId?.split(':')[2] ?? '')
  const [groups, setGroups] = useState<TecDocArticleGroup[]>([])
  const [selectedGroup, setSelectedGroup] = useState<TecDocArticleGroup | null>(null)
  const [articles, setArticles] = useState<TecDocArticle[]>([])
  const [loading, setLoading] = useState(false)
  const [step, setStep]     = useState<'vehicle' | 'groups' | 'articles'>('vehicle')

  async function fetchGroups() {
    if (!make || !model || !year) return
    setLoading(true)
    const vehicleId = `${make}:${model}:${year}`
    const res = await fetch(`/api/tecdoc?action=groups&vehicleId=${encodeURIComponent(vehicleId)}`)
    const data: TecDocArticleGroup[] = await res.json()
    // Garder uniquement les groupes feuilles (avec parentId)
    setGroups(data.filter(g => g.parentId))
    setStep('groups')
    setLoading(false)
  }

  async function fetchArticles(group: TecDocArticleGroup) {
    setSelectedGroup(group)
    setLoading(true)
    const vehicleId = `${make}:${model}:${year}`
    const res = await fetch(
      `/api/tecdoc?action=articles&vehicleId=${encodeURIComponent(vehicleId)}&groupId=${group.id}`
    )
    const data: TecDocArticle[] = await res.json()
    setArticles(data)
    setStep('articles')
    setLoading(false)
  }

  const MAKES = ['Peugeot', 'Renault', 'Volkswagen', 'Toyota', 'Hyundai', 'Kia', 'Citroën', 'Ford', 'Dacia', 'Suzuki']
  const YEARS = Array.from({ length: 25 }, (_, i) => String(2024 - i))

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 p-5 border-b border-gray-100">
        <div className="bg-[#f5c200] rounded-xl p-2">
          <Search className="h-5 w-5 text-black" />
        </div>
        <div>
          <h2 className="font-black text-gray-900">Recherche TecDoc</h2>
          <p className="text-xs text-gray-400">Pièces compatibles par référence constructeur</p>
        </div>
        <span className="ml-auto text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-mono">mock</span>
      </div>

      <div className="p-5">
        {/* Étape 1 : sélection véhicule */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Marque véhicule</label>
            <div className="relative">
              <select value={make} onChange={e => { setMake(e.target.value); setStep('vehicle') }}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] appearance-none bg-white">
                <option value="">— Choisir —</option>
                {MAKES.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Modèle</label>
            <input
              value={model}
              onChange={e => { setModel(e.target.value); setStep('vehicle') }}
              placeholder="Ex: 308, Clio, Golf..."
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Année</label>
            <div className="relative">
              <select value={year} onChange={e => { setYear(e.target.value); setStep('vehicle') }}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] appearance-none bg-white">
                <option value="">— Choisir —</option>
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        <button
          onClick={fetchGroups}
          disabled={!make || !model || !year || loading}
          className="w-full sm:w-auto bg-[#f5c200] text-black px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-yellow-400 transition-colors disabled:opacity-40 flex items-center gap-2"
        >
          {loading && step === 'vehicle' ? (
            <span className="animate-spin inline-block w-4 h-4 border-2 border-black border-t-transparent rounded-full" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          Rechercher les pièces
        </button>

        {/* Étape 2 : catégories de pièces */}
        {step !== 'vehicle' && groups.length > 0 && (
          <div className="mt-5">
            <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
              <Tag className="h-4 w-4 text-[#f5c200]" />
              Catégories disponibles pour {make} {model} {year}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {groups.map(g => (
                <button
                  key={g.id}
                  onClick={() => fetchArticles(g)}
                  className={`text-left px-3 py-2.5 rounded-lg border text-sm font-medium flex items-center justify-between transition-all ${
                    selectedGroup?.id === g.id
                      ? 'border-[#f5c200] bg-yellow-50 text-black'
                      : 'border-gray-100 hover:border-[#f5c200] text-gray-700'
                  }`}
                >
                  <span className="line-clamp-1">{g.name}</span>
                  <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Étape 3 : articles */}
        {step === 'articles' && (
          <div className="mt-5">
            <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
              <Package className="h-4 w-4 text-[#f5c200]" />
              {selectedGroup?.name} — {articles.length} référence{articles.length > 1 ? 's' : ''} trouvée{articles.length > 1 ? 's' : ''}
            </h3>

            {loading ? (
              <div className="flex justify-center py-8">
                <span className="animate-spin w-8 h-8 border-2 border-[#f5c200] border-t-transparent rounded-full" />
              </div>
            ) : (
              <div className="space-y-3">
                {articles.map(article => (
                  <ArticleCard key={article.articleId} article={article} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function ArticleCard({ article }: { article: TecDocArticle }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden hover:border-[#f5c200] transition-colors">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 p-4 text-left"
      >
        {/* Logo brand placeholder */}
        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <span className="text-[10px] font-black text-gray-500 text-center leading-tight px-1">
            {article.brandName.split(' ')[0].substring(0, 5)}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-black text-gray-900 text-sm">{article.articleNumber}</span>
            <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded font-medium">{article.brandName}</span>
          </div>
          <div className="text-xs text-gray-500 mt-0.5">{article.genericArticleDescription}</div>
          {article.oemNumbers[0] && (
            <div className="text-xs text-blue-600 mt-0.5 font-mono">
              OEM {article.oemNumbers[0].brandName} : {article.oemNumbers[0].oemNumber}
            </div>
          )}
        </div>

        <ChevronDown className={`h-4 w-4 text-gray-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="border-t border-gray-100 bg-gray-50 px-4 py-3">
          {article.criteria.length > 0 && (
            <>
              <p className="text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1">
                <Info className="h-3 w-3" /> Caractéristiques techniques
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
                {article.criteria.map((c, i) => (
                  <div key={i} className="text-xs text-gray-600">
                    <span className="text-gray-400">{c.name} :</span>{' '}
                    <span className="font-semibold">{c.value}{c.unit ? ` ${c.unit}` : ''}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {article.oemNumbers.length > 1 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-gray-500 mb-1">Références OEM</p>
              <div className="flex flex-wrap gap-2">
                {article.oemNumbers.map((o, i) => (
                  <span key={i} className="text-xs bg-white border border-gray-200 rounded px-2 py-0.5 font-mono">
                    {o.brandName} {o.oemNumber}
                  </span>
                ))}
              </div>
            </div>
          )}

          {article.quantityPerPackagingUnit && article.quantityPerPackagingUnit > 1 && (
            <p className="text-xs text-gray-400 mt-2">
              Vendu par {article.quantityPerPackagingUnit} pièces
            </p>
          )}
        </div>
      )}
    </div>
  )
}
