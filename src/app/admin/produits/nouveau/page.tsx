import { prisma } from '@/lib/prisma'
import ProductForm from '../ProductForm'

export const metadata = { title: 'Nouveau produit — Admin' }

export default async function NouveauProduitPage() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.brand.findMany({ orderBy: { name: 'asc' } }),
  ])

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Nouveau produit</h1>
        <p className="text-sm text-gray-500">Remplissez les informations du produit</p>
      </div>
      <ProductForm categories={categories} brands={brands} />
    </div>
  )
}
