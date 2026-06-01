// Server Component async — rendu en parallèle via <Suspense> dans la page catalogue
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { getTecDocService } from '@/lib/tecdoc'
import type { TecDocArticle } from '@/lib/tecdoc'
import { ExternalLink, CheckCircle, XCircle, ChevronDown } from 'lucide-react'

// Map slug catégorie → groupIds TecDoc (du plus pertinent au moins)
export const CATEGORY_TO_TECDOC_GROUPS: Record<string, string[]> = {
  freinage:     ['disque', 'plaquette', 'tambour'],
  moteur:       ['courroie', 'bougie', 'joint-v'],
  suspension:   ['amortisseur', 'rotule', 'roulement'],
  filtres:      ['filtre-huile', 'filtre-air', 'filtre-hab', 'filtre-carb'],
  transmission: ['embrayage', 'cardan'],
  electricite:  ['alternateur', 'demarreur', 'batterie'],
}

interface Props {
  marque: string
  modele: string
  annee: string
  categorie?: string
}

export default async function TecDocSection({ marque, modele, annee, categorie }: Props) {
  const vehicleId = `${marque}:${modele}:${annee}`
  const groupIds = categorie ? (CATEGORY_TO_TECDOC_GROUPS[categorie] ?? []) : []

  if (groupIds.length === 0) return null

  const tecdoc = getTecDocService()

  // Fetch TecDoc articles pour tous les groupes de la catégorie (en parallèle)
  const allArticles: TecDocArticle[] = (
    await Promise.all(groupIds.map(gid => tecdoc.getArticlesByVehicle(vehicleId, gid)))
  ).flat()

  if (allArticles.length === 0) return null

  // Cross-ref : chercher nos produits par refOem
  const allOems = allArticles.flatMap(a => a.oemNumbers.map(o => o.oemNumber)).filter(Boolean)
  const matchedProducts = allOems.length > 0
    ? await prisma.product.findMany({
        where: { refOem: { in: allOems }, isActive: true },
        select: { id: true, slug: true, name: true, refOem: true, priceTtc: true, stockQty: true },
      })
    : []

  // Map oemNumber → product
  const oemToProduct = new Map(matchedProducts.map(p => [p.refOem?.trim().toUpperCase(), p]))

  const matched   = allArticles.filter(a => a.oemNumbers.some(o => oemToProduct.has(o.oemNumber?.trim().toUpperCase())))
  const unmatched = allArticles.filter(a => !a.oemNumbers.some(o => oemToProduct.has(o.oemNumber?.trim().toUpperCase())))

  return (
    <div className="mt-10 border-t border-gray-100 pt-8">
      <div className="flex items-center gap-3 mb-5">
        <div className="bg-black text-white text-xs font-bold px-2 py-0.5 rounded">TecDoc</div>
        <h2 className="font-black text-gray-900 text-lg">
          Références constructeur — {marque} {modele} {annee}
        </h2>
        <span className="text-xs text-gray-400 ml-auto">{allArticles.length} références</span>
      </div>

      {/* Articles qui matchent nos produits */}
      {matched.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-green-700 mb-3 flex items-center gap-1.5">
            <CheckCircle className="h-4 w-4" /> Disponibles dans notre catalogue ({matched.length})
          </h3>
          <div className="space-y-2">
            {matched.map(article => {
              const oemKey = article.oemNumbers.find(o => oemToProduct.has(o.oemNumber?.trim().toUpperCase()))
              const product = oemToProduct.get(oemKey?.oemNumber?.trim().toUpperCase())
              return (
                <div key={article.articleId}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 bg-green-50 border border-green-100 rounded-xl p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-gray-900 text-sm">{article.articleNumber}</span>
                      <span className="text-xs bg-white border border-gray-200 rounded px-2 py-0.5 font-semibold">{article.brandName}</span>
                      <span className="text-xs text-gray-500">{article.genericArticleDescription}</span>
                    </div>
                    {oemKey && (
                      <div className="text-xs text-gray-400 font-mono mt-0.5">
                        OEM {oemKey.brandName} : {oemKey.oemNumber}
                      </div>
                    )}
                    {article.criteria.slice(0, 3).map((c, i) => (
                      <span key={i} className="text-xs text-gray-500 mr-3">
                        {c.name} : <strong>{c.value}{c.unit ? ` ${c.unit}` : ''}</strong>
                      </span>
                    ))}
                  </div>
                  {product && (
                    <Link href={`/catalogue/${product.slug}`}
                      className="flex-shrink-0 bg-[#f5c200] text-black text-xs font-bold px-4 py-2 rounded-lg hover:bg-yellow-400 transition-colors flex items-center gap-1.5">
                      Voir le produit
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Articles TecDoc sans correspondance dans notre catalogue */}
      {unmatched.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer text-sm font-semibold text-gray-500 flex items-center gap-1.5 mb-3 list-none">
            <XCircle className="h-4 w-4 text-gray-400" />
            Non référencés chez nous ({unmatched.length})
            <ChevronDown className="h-4 w-4 ml-1 group-open:rotate-180 transition-transform" />
          </summary>
          <div className="space-y-2">
            {unmatched.map(article => (
              <div key={article.articleId}
                className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white border border-gray-100 rounded-xl p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-gray-700 text-sm">{article.articleNumber}</span>
                    <span className="text-xs bg-gray-100 rounded px-2 py-0.5 font-semibold text-gray-600">{article.brandName}</span>
                    <span className="text-xs text-gray-400">{article.genericArticleDescription}</span>
                  </div>
                  {article.oemNumbers[0] && (
                    <div className="text-xs text-gray-400 font-mono mt-0.5">
                      OEM {article.oemNumbers[0].brandName} : {article.oemNumbers[0].oemNumber}
                    </div>
                  )}
                </div>
                <Link href="/pro/devis"
                  className="flex-shrink-0 border border-gray-200 text-gray-600 text-xs font-medium px-4 py-2 rounded-lg hover:border-[#f5c200] hover:text-black transition-colors">
                  Demander un devis
                </Link>
              </div>
            ))}
          </div>
        </details>
      )}

      <p className="text-xs text-gray-300 mt-4">Données TecDoc • Mode démonstration</p>
    </div>
  )
}
