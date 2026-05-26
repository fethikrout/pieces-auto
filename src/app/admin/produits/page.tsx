import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus, Pencil, Package } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import ProductDeleteButton from './ProductDeleteButton'
import ProductThumbnail from './ProductThumbnail'

export const metadata = { title: 'Produits — Admin' }

export default async function AdminProduitsPage({
  searchParams,
}: {
  searchParams: { page?: string; search?: string; categoryId?: string; brandId?: string }
}) {
  const page = parseInt(searchParams.page || '1')
  const search = searchParams.search || ''
  const categoryId = searchParams.categoryId || ''
  const brandId = searchParams.brandId || ''
  const limit = 20

  const where: any = {}
  if (search) where.OR = [
    { name: { contains: search, mode: 'insensitive' } },
    { refOem: { contains: search, mode: 'insensitive' } },
  ]
  if (categoryId) where.categoryId = categoryId
  if (brandId) where.brandId = brandId

  const [products, total, categories, brands] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true, brand: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.brand.findMany({ orderBy: { name: 'asc' } }),
  ])

  const pages = Math.ceil(total / limit)

  return (
    <div className="p-6">
      {/* En-tête */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Produits</h1>
          <p className="text-sm text-gray-500">{total} produit(s) au total</p>
        </div>
        <Link
          href="/admin/produits/nouveau"
          className="flex items-center gap-2 bg-[#f5c200] text-black px-4 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500 transition-colors"
        >
          <Plus className="h-4 w-4" /> Nouveau produit
        </Link>
      </div>

      {/* Filtres */}
      <form method="get" className="flex flex-wrap gap-3 mb-6">
        <input
          name="search"
          defaultValue={search}
          placeholder="Rechercher nom, réf OEM..."
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] w-64"
        />
        <select
          name="categoryId"
          defaultValue={categoryId}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
        >
          <option value="">Toutes catégories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select
          name="brandId"
          defaultValue={brandId}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
        >
          <option value="">Toutes marques</option>
          {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <button
          type="submit"
          className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700"
        >
          Filtrer
        </button>
        {(search || categoryId || brandId) && (
          <Link href="/admin/produits" className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 hover:bg-gray-50">
            Réinitialiser
          </Link>
        )}
      </form>

      {/* Table */}
      {products.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-20 text-center">
          <Package className="h-12 w-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">Aucun produit trouvé</p>
          <Link href="/admin/produits/nouveau" className="mt-4 inline-block bg-[#f5c200] text-black px-6 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500">
            Ajouter le premier produit
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-left px-4 py-3">Produit</th>
                <th className="text-left px-4 py-3">Réf. OEM</th>
                <th className="text-left px-4 py-3">Catégorie</th>
                <th className="text-left px-4 py-3">Marque</th>
                <th className="text-right px-4 py-3">Prix TTC</th>
                <th className="text-center px-4 py-3">Stock</th>
                <th className="text-center px-4 py-3">Statut</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map(product => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ProductThumbnail src={product.images[0]} />
                      <div className="font-medium text-gray-900 max-w-xs truncate">{product.name}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{product.refOem || '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{product.category?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{product.brand?.name || '—'}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {formatPrice(product.priceTtc.toString())}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-medium ${product.stockQty === 0 ? 'text-red-500' : product.stockQty <= 5 ? 'text-orange-500' : 'text-gray-700'}`}>
                      {product.stockQty}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${product.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {product.isActive ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <Link
                        href={`/admin/produits/${product.id}`}
                        className="p-1.5 rounded-lg hover:bg-yellow-50 text-gray-400 hover:text-yellow-600 transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <ProductDeleteButton id={product.id} name={product.name} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <Link
              key={p}
              href={`/admin/produits?page=${p}&search=${search}&categoryId=${categoryId}&brandId=${brandId}`}
              className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-[#f5c200] text-black' : 'border border-gray-200 hover:bg-gray-50 text-gray-600'}`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
