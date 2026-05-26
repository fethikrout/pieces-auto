import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import ProductForm from '../ProductForm'

export const metadata = { title: 'Modifier produit — Admin' }

export default async function EditProduitPage({ params }: { params: { id: string } }) {
  const [product, categories, brands] = await Promise.all([
    prisma.product.findUnique({ where: { id: params.id } }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.brand.findMany({ orderBy: { name: 'asc' } }),
  ])

  if (!product) notFound()

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Modifier le produit</h1>
        <p className="text-sm text-gray-500">{product.name}</p>
      </div>
      <ProductForm
        productId={product.id}
        categories={categories}
        brands={brands}
        initial={{
          name: product.name,
          refOem: product.refOem || '',
          refInternal: product.refInternal || '',
          brandId: product.brandId || '',
          categoryId: product.categoryId || '',
          priceHt: product.priceHt.toString(),
          priceTtc: product.priceTtc.toString(),
          priceProHt: product.priceProHt?.toString() || '',
          stockQty: product.stockQty.toString(),
          description: product.description || '',
          images: product.images,
          isActive: product.isActive,
          isFeatured: product.isFeatured,
        }}
      />
    </div>
  )
}
