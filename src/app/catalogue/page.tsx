import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Filter, Package } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import ProductCardImage from '@/components/catalogue/ProductCardImage'

interface SearchParams {
  q?: string
  categorie?: string
  marque?: string
  modele?: string
  annee?: string
  page?: string
  tri?: string
}

async function getProducts(params: SearchParams) {
  const page = parseInt(params.page ?? '1')
  const perPage = 24
  const skip = (page - 1) * perPage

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
          ]
        } : {}),
      },
    }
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

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { products, total, page, perPage } = await getProducts(searchParams)
  const totalPages = Math.ceil(total / perPage)

  const title = searchParams.marque && searchParams.modele
    ? `Pièces pour ${searchParams.marque} ${searchParams.modele}${searchParams.annee ? ` (${searchParams.annee})` : ''}`
    : searchParams.q
    ? `Résultats pour "${searchParams.q}"`
    : 'Catalogue'

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">{title}</h1>
          <p className="text-gray-500 text-sm mt-1">{total} produit{total !== 1 ? 's' : ''} trouvé{total !== 1 ? 's' : ''}</p>
        </div>

        {/* Vehicle badge */}
        {searchParams.marque && searchParams.modele && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm text-green-700">
            <span className="font-semibold">✓ Compatible avec :</span>
            {searchParams.marque} {searchParams.modele} {searchParams.annee}
            <Link href="/recherche" className="text-green-500 hover:text-green-700 ml-1">
              Changer
            </Link>
          </div>
        )}
      </div>

      <div className="flex gap-6">
        {/* Sidebar filters */}
        <aside className="hidden md:block w-56 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-100 p-4 sticky top-24">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Filter className="h-4 w-4" /> Filtres
            </h3>

            <div className="mb-4">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Trier par</h4>
              <div className="space-y-1">
                {[
                  { value: '', label: 'Pertinence' },
                  { value: 'prix_asc', label: 'Prix croissant' },
                  { value: 'prix_desc', label: 'Prix décroissant' },
                ].map((opt) => (
                  <Link
                    key={opt.value}
                    href={`?${new URLSearchParams({ ...searchParams, tri: opt.value }).toString()}`}
                    className={`block px-3 py-1.5 rounded text-sm transition-colors ${
                      (searchParams.tri ?? '') === opt.value
                        ? 'bg-[#f5c200] text-black'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {opt.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Catégories</h4>
              <div className="space-y-1">
                {[
                  { slug: '', label: 'Toutes' },
                  { slug: 'moteur', label: 'Moteur' },
                  { slug: 'freinage', label: 'Freinage' },
                  { slug: 'suspension', label: 'Suspension' },
                  { slug: 'filtres', label: 'Filtres' },
                  { slug: 'electricite', label: 'Électricité' },
                  { slug: 'transmission', label: 'Transmission' },
                  { slug: 'carrosserie', label: 'Carrosserie' },
                  { slug: 'moto', label: 'Moto' },
                ].map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`?${new URLSearchParams({ ...searchParams, categorie: cat.slug }).toString()}`}
                    className={`block px-3 py-1.5 rounded text-sm transition-colors ${
                      (searchParams.categorie ?? '') === cat.slug
                        ? 'bg-[#f5c200] text-black'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Products grid */}
        <div className="flex-1">
          {products.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
              <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-700 mb-1">Aucun produit trouvé</h3>
              <p className="text-gray-400 text-sm">Essayez d'ajuster vos filtres ou effectuez une nouvelle recherche.</p>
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
                      <div className="text-xs text-gray-400 mb-1">{product.brand?.name}</div>
                      <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-1 group-hover:text-[#f5c200]">
                        {product.name}
                      </h3>
                      {product.refOem && (
                        <div className="text-xs text-gray-400 mb-2">Réf OEM: {product.refOem}</div>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[#f5c200] font-bold text-sm">
                        {formatPrice(product.priceTtc.toString())}
                      </span>
                      <span className={`text-xs font-medium ${product.stockQty > 0 ? 'text-green-600' : 'text-red-400'}`}>
                        {product.stockQty > 0 ? 'En stock' : 'Rupture'}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={`?${new URLSearchParams({ ...searchParams, page: String(p) }).toString()}`}
                      className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                        p === page
                          ? 'bg-[#f5c200] text-black'
                          : 'bg-white border border-gray-200 text-gray-600 hover:border-[#f5c200]'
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
    </div>
  )
}
