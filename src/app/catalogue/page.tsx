import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Filter, Package, X, Tag } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import ProductCardImage from '@/components/catalogue/ProductCardImage'
import TecDocSection, { CATEGORY_TO_TECDOC_GROUPS } from './TecDocSection'

const VAT_RATE = 1.19

interface SearchParams {
  q?: string
  categorie?: string
  marque?: string
  modele?: string
  annee?: string
  page?: string
  tri?: string
  fabricant?: string
}

function buildBaseWhere(params: SearchParams) {
  const where: any = { isActive: true }

  if (params.q) {
    where.OR = [
      { name: { contains: params.q, mode: 'insensitive' } },
      { refOem: { contains: params.q, mode: 'insensitive' } },
      { refInternal: { contains: params.q, mode: 'insensitive' } },
    ]
  }

  if (params.categorie) {
    where.category = { slug: params.categorie }
  }

  if (params.marque && params.modele) {
    where.vehicleCompatibility = {
      some: {
        make: { contains: params.marque, mode: 'insensitive' },
        model: { contains: params.modele, mode: 'insensitive' },
        ...(params.annee ? {
          OR: [
            { yearFrom: { lte: parseInt(params.annee) }, yearTo: { gte: parseInt(params.annee) } },
            { yearFrom: null, yearTo: null },
          ],
        } : {}),
      },
    }
  }

  return where
}

async function getProducts(params: SearchParams) {
  const page = parseInt(params.page ?? '1')
  const perPage = 24
  const skip = (page - 1) * perPage

  const where = buildBaseWhere(params)
  if (params.fabricant) {
    where.brand = { name: params.fabricant }
  }

  const orderBy: any =
    params.tri === 'prix_asc' ? { priceTtc: 'asc' }
    : params.tri === 'prix_desc' ? { priceTtc: 'desc' }
    : { isFeatured: 'desc' }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { brand: true, category: true },
      orderBy,
      skip,
      take: perPage,
    }),
    prisma.product.count({ where }),
  ])

  return { products, total, page, perPage }
}

async function getBrandsWithCount(params: SearchParams) {
  const baseWhere = buildBaseWhere(params)

  const brands = await prisma.brand.findMany({
    where: { products: { some: { ...baseWhere, isActive: true } } },
    select: {
      name: true,
      _count: { select: { products: true } },
    },
    orderBy: { name: 'asc' },
  })

  return brands
}

const CATEGORIES = [
  { slug: '', label: 'Toutes' },
  { slug: 'moteur', label: 'Moteur' },
  { slug: 'freinage', label: 'Freinage' },
  { slug: 'suspension', label: 'Suspension' },
  { slug: 'filtres', label: 'Filtres' },
  { slug: 'electricite', label: 'Électricité' },
  { slug: 'transmission', label: 'Transmission' },
  { slug: 'carrosserie', label: 'Carrosserie' },
  { slug: 'moto', label: 'Moto' },
]

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const [{ products, total, page, perPage }, brands, session] = await Promise.all([
    getProducts(searchParams),
    getBrandsWithCount(searchParams),
    getServerSession(authOptions),
  ])
  const userRole = (session?.user as any)?.role as string | undefined
  const isPro = userRole === 'PRO' || userRole === 'ADMIN' || userRole === 'WEBMASTER'

  const totalPages = Math.ceil(total / perPage)

  const title = searchParams.marque && searchParams.modele
    ? `Pièces pour ${searchParams.marque} ${searchParams.modele}${searchParams.annee ? ` (${searchParams.annee})` : ''}`
    : searchParams.q
    ? `Résultats pour "${searchParams.q}"`
    : searchParams.categorie
    ? (CATEGORIES.find(c => c.slug === searchParams.categorie)?.label ?? 'Catalogue')
    : 'Catalogue'

  // URL helpers: toggle un paramètre (reset page à 1)
  function filterUrl(extra: Record<string, string>) {
    return `?${new URLSearchParams({ ...searchParams, page: '1', ...extra }).toString()}`
  }
  function removeFilter(key: string) {
    const p = { ...searchParams }
    delete (p as any)[key]
    return `?${new URLSearchParams({ ...p, page: '1' } as any).toString()}`
  }

  const activeFabricant = searchParams.fabricant ?? ''

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">{title}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {total} produit{total !== 1 ? 's' : ''} trouvé{total !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Badge compatibilité véhicule */}
        {searchParams.marque && searchParams.modele && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm text-green-700">
            <span className="font-semibold">✓ Compatible :</span>
            {searchParams.marque} {searchParams.modele} {searchParams.annee}
            <Link href="/recherche" className="text-green-500 hover:text-green-700 ml-1">Changer</Link>
          </div>
        )}
      </div>

      {/* Filtres actifs (chips dismissibles) */}
      {(activeFabricant || searchParams.categorie) && (
        <div className="flex flex-wrap gap-2 mb-4">
          {searchParams.categorie && (
            <Link
              href={removeFilter('categorie')}
              className="inline-flex items-center gap-1 bg-[#f5c200] text-black text-xs font-semibold px-3 py-1 rounded-full hover:bg-yellow-400 transition-colors"
            >
              {CATEGORIES.find(c => c.slug === searchParams.categorie)?.label}
              <X className="h-3 w-3" />
            </Link>
          )}
          {activeFabricant && (
            <Link
              href={removeFilter('fabricant')}
              className="inline-flex items-center gap-1 bg-[#f5c200] text-black text-xs font-semibold px-3 py-1 rounded-full hover:bg-yellow-400 transition-colors"
            >
              {activeFabricant}
              <X className="h-3 w-3" />
            </Link>
          )}
        </div>
      )}

      {/* ── Mobile filter bar ── */}
      <div className="md:hidden mb-4 space-y-2">
        {/* Tri */}
        <div className="flex gap-2 items-center">
          <span className="text-xs font-semibold text-gray-500 flex-shrink-0">Trier :</span>
          <div className="flex gap-1.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            {[
              { value: '', label: 'Pertinence' },
              { value: 'prix_asc', label: 'Prix ↑' },
              { value: 'prix_desc', label: 'Prix ↓' },
            ].map((opt) => (
              <Link
                key={opt.value}
                href={filterUrl({ tri: opt.value })}
                className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  (searchParams.tri ?? '') === opt.value ? 'bg-[#f5c200] text-black' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {opt.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Catégories */}
        <div className="flex gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={filterUrl({ categorie: cat.slug })}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                (searchParams.categorie ?? '') === cat.slug ? 'bg-[#f5c200] text-black' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {cat.label}
            </Link>
          ))}
        </div>

        {/* Fabricants */}
        {brands.length > 0 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
            <Link
              href={removeFilter('fabricant')}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                !activeFabricant ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              Tous fabricants
            </Link>
            {brands.map((b) => (
              <Link
                key={b.name}
                href={activeFabricant === b.name ? removeFilter('fabricant') : filterUrl({ fabricant: b.name })}
                className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  activeFabricant === b.name ? 'bg-[#f5c200] text-black' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {b.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-6">
        {/* ── Sidebar desktop ── */}
        <aside className="hidden md:block w-60 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-100 p-4 sticky top-24 space-y-5">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <Filter className="h-4 w-4" /> Filtres
            </h3>

            {/* Tri */}
            <div>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Trier par</h4>
              <div className="space-y-0.5">
                {[
                  { value: '', label: 'Pertinence' },
                  { value: 'prix_asc', label: 'Prix croissant' },
                  { value: 'prix_desc', label: 'Prix décroissant' },
                ].map((opt) => (
                  <Link
                    key={opt.value}
                    href={filterUrl({ tri: opt.value })}
                    className={`block px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      (searchParams.tri ?? '') === opt.value ? 'bg-[#f5c200] text-black font-semibold' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {opt.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Catégories */}
            <div>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Catégories</h4>
              <div className="space-y-0.5">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={filterUrl({ categorie: cat.slug })}
                    className={`block px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      (searchParams.categorie ?? '') === cat.slug ? 'bg-[#f5c200] text-black font-semibold' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Fabricants */}
            {brands.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Fabricant</h4>
                <div className="space-y-0.5 max-h-64 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin' }}>
                  {/* Tous */}
                  <Link
                    href={removeFilter('fabricant')}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      !activeFabricant ? 'bg-[#f5c200] text-black font-semibold' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span>Tous</span>
                  </Link>
                  {brands.map((b) => (
                    <Link
                      key={b.name}
                      href={activeFabricant === b.name ? removeFilter('fabricant') : filterUrl({ fabricant: b.name })}
                      className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-sm transition-colors group ${
                        activeFabricant === b.name ? 'bg-[#f5c200] text-black font-semibold' : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <span>{b.name}</span>
                      <span className={`text-xs tabular-nums ${activeFabricant === b.name ? 'text-black/60' : 'text-gray-400'}`}>
                        {b._count.products}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* ── Grille produits ── */}
        <div className="flex-1 min-w-0">
          {products.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
              <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-700 mb-1">Aucun produit trouvé</h3>
              <p className="text-gray-400 text-sm">Essayez d&apos;ajuster vos filtres ou effectuez une nouvelle recherche.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map((product) => (
                  <Link
                    key={product.id}
                    href={`/catalogue/${product.slug}`}
                    className="bg-white rounded-xl border border-gray-100 hover:border-[#f5c200] hover:shadow-md transition-all p-4 group flex flex-col"
                  >
                    <ProductCardImage src={product.images[0]} alt={product.name} />
                    <div className="flex-1">
                      <div className="flex items-center gap-1 flex-wrap mb-0.5">
                        {product.brand && (
                          <span className="text-xs font-semibold text-[#f5c200]">{product.brand.name}</span>
                        )}
                        {product.isPromo && (
                          <span className="inline-flex items-center gap-0.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                            <Tag className="h-2.5 w-2.5" />PROMO
                          </span>
                        )}
                        {isPro && product.isProPromo && (
                          <span className="inline-flex items-center gap-0.5 bg-[#f5c200] text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                            <Tag className="h-2.5 w-2.5" />PRO
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-1 group-hover:text-[#f5c200]">
                        {product.name}
                      </h3>
                      {product.refOem && (
                        <div className="text-xs text-gray-400 mb-2 font-mono">Réf: {product.refOem}</div>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      {isPro && product.isProPromo && product.priceProHt ? (
                        <div>
                          <span className="text-[#f5c200] font-bold text-sm">
                            {(parseFloat(product.priceProHt.toString()) * VAT_RATE).toFixed(3)} DT
                          </span>
                          <span className="text-gray-400 line-through text-xs ml-1">
                            {formatPrice(product.priceTtc.toString())}
                          </span>
                        </div>
                      ) : product.isPromo && product.promoPriceHt ? (
                        <div>
                          <span className="text-red-500 font-bold text-sm">
                            {(parseFloat(product.promoPriceHt.toString()) * VAT_RATE).toFixed(3)} DT
                          </span>
                          <span className="text-gray-400 line-through text-xs ml-1">
                            {formatPrice(product.priceTtc.toString())}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-900 font-bold text-sm">
                          {formatPrice(product.priceTtc.toString())}
                        </span>
                      )}
                      <span className={`text-xs font-medium ${product.stockQty > 0 ? 'text-green-600' : 'text-red-400'}`}>
                        {product.stockQty > 0 ? 'En stock' : 'Rupture'}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8 flex-wrap">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={filterUrl({ page: String(p) })}
                      className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                        p === page ? 'bg-[#f5c200] text-black' : 'bg-white border border-gray-200 text-gray-600 hover:border-[#f5c200]'
                      }`}
                    >
                      {p}
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Section TecDoc : cross-ref OEM ── */}
      {searchParams.marque && searchParams.modele && searchParams.annee &&
       searchParams.categorie && CATEGORY_TO_TECDOC_GROUPS[searchParams.categorie] && (
        <Suspense fallback={
          <div className="mt-10 border-t border-gray-100 pt-8 flex items-center gap-3 text-gray-400 text-sm">
            <span className="animate-spin w-4 h-4 border-2 border-gray-300 border-t-[#f5c200] rounded-full inline-block" />
            Chargement des références TecDoc…
          </div>
        }>
          <TecDocSection
            marque={searchParams.marque}
            modele={searchParams.modele}
            annee={searchParams.annee}
            categorie={searchParams.categorie}
          />
        </Suspense>
      )}
    </div>
  )
}
