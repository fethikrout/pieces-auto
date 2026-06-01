import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { FileText, CheckCircle, XCircle, AlertCircle, Tag } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import type { Metadata } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import ProductImageGallery from '@/components/catalogue/ProductImageGallery'
import AddToCartButton from '@/components/catalogue/AddToCartButton'

const VAT = 1.19

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await prisma.product.findUnique({ where: { slug: params.slug } })
  if (!product) return {}
  return {
    title: product.name,
    description: product.description?.substring(0, 160) ?? undefined,
  }
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const [product, session] = await Promise.all([
    prisma.product.findUnique({
    where: { slug: params.slug, isActive: true },
      include: { brand: true, category: true, vehicleCompatibility: true },
    }),
    getServerSession(authOptions),
  ])

  if (!product) notFound()

  const userRole = (session?.user as any)?.role as string | undefined
  const isPro = userRole === 'PRO' || userRole === 'ADMIN' || userRole === 'WEBMASTER'

  // Promo particuliers (visible par tous)
  const hasPromo = product.isPromo && product.promoPriceHt
  const promoTtc = hasPromo ? parseFloat(product.promoPriceHt!.toString()) * VAT : null
  const promoDiscount = hasPromo && promoTtc
    ? Math.round((1 - promoTtc / parseFloat(product.priceTtc.toString())) * 100)
    : 0

  // Tarif PRO (visible uniquement PRO/ADMIN)
  const hasProPrice = isPro && product.isProPromo && product.priceProHt
  const priceProTtc = hasProPrice ? parseFloat(product.priceProHt!.toString()) * VAT : null
  const proDiscount = hasProPrice && priceProTtc
    ? Math.round((1 - priceProTtc / parseFloat(product.priceTtc.toString())) * 100)
    : 0

  // Prix effectif affiché
  const effectiveTtc = hasProPrice && priceProTtc
    ? priceProTtc
    : hasPromo && promoTtc
    ? promoTtc
    : null

  const StockBadge = () => {
    if (product.stockQty > 5)
      return <span className="flex items-center gap-1 text-green-600 font-medium"><CheckCircle className="h-4 w-4" /> En stock ({product.stockQty} disponibles)</span>
    if (product.stockQty > 0)
      return <span className="flex items-center gap-1 text-orange-500 font-medium"><AlertCircle className="h-4 w-4" /> Stock limité (plus que {product.stockQty})</span>
    return <span className="flex items-center gap-1 text-red-500 font-medium"><XCircle className="h-4 w-4" /> Rupture de stock</span>
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-400 mb-6 flex items-center gap-2">
        <a href="/catalogue" className="hover:text-[#E31E24]">Catalogue</a>
        {product.category && (
          <>
            <span>/</span>
            <a href={`/catalogue?categorie=${product.category.slug}`} className="hover:text-[#E31E24]">
              {product.category.name}
            </a>
          </>
        )}
        <span>/</span>
        <span className="text-gray-700 truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <ProductImageGallery images={product.images} name={product.name} />
        </div>

        {/* Product info */}
        <div>
          {product.brand && (
            <div className="text-sm text-gray-400 mb-1">{product.brand.name}</div>
          )}
          <h1 className="text-2xl font-black text-gray-900 mb-3">{product.name}</h1>

          {/* References */}
          <div className="flex flex-wrap gap-3 mb-4">
            {product.refOem && (
              <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-xs">
                <span className="text-gray-400">Réf OEM :</span>{' '}
                <span className="font-mono font-semibold text-gray-700">{product.refOem}</span>
              </div>
            )}
            {product.refInternal && (
              <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-xs">
                <span className="text-gray-400">Réf interne :</span>{' '}
                <span className="font-mono font-semibold text-gray-700">{product.refInternal}</span>
              </div>
            )}
          </div>

          {/* Stock */}
          <div className="mb-4 text-sm">
            <StockBadge />
          </div>

          {/* Price */}
          <div className="bg-gray-50 rounded-xl p-4 mb-5">
            {/* Badges */}
            {(hasProPrice || hasPromo) && (
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {hasPromo && (
                  <span className="inline-flex items-center gap-1 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    <Tag className="h-3 w-3" /> PROMO -{promoDiscount}%
                  </span>
                )}
                {hasProPrice && (
                  <span className="inline-flex items-center gap-1 bg-[#f5c200] text-black text-xs font-bold px-2 py-0.5 rounded-full">
                    <Tag className="h-3 w-3" /> Tarif PRO -{proDiscount}%
                  </span>
                )}
              </div>
            )}

            {/* Prix principal */}
            <div className="text-3xl font-black mb-1" style={{ color: hasProPrice ? '#f5c200' : hasPromo ? '#E31E24' : '#E31E24' }}>
              {effectiveTtc ? effectiveTtc.toFixed(3) : formatPrice(product.priceTtc.toString())} DT TTC
            </div>

            {/* Prix barré si promo active */}
            {effectiveTtc && (
              <div className="text-sm text-gray-400 line-through mb-0.5">
                Prix normal : {formatPrice(product.priceTtc.toString())}
              </div>
            )}

            <div className="text-xs text-gray-400">
              Prix HT : {formatPrice(
                hasProPrice ? product.priceProHt!.toString()
                : hasPromo ? product.promoPriceHt!.toString()
                : product.priceHt.toString()
              )}
            </div>

            {/* Invitation espace PRO si non connecté PRO */}
            {product.isProPromo && !isPro && (
              <div className="mt-2 text-xs text-[#f5c200] font-medium">
                🏢 Tarif professionnel disponible —{' '}
                <a href="/pro" className="underline">Accéder à l&apos;espace PRO</a>
              </div>
            )}
          </div>

          {/* CTA */}
          <div className="flex flex-col gap-3">
            <AddToCartButton
              productId={product.id}
              name={product.name}
              slug={product.slug}
              priceTtc={parseFloat(product.priceTtc.toString())}
              priceProTtc={effectiveTtc ?? undefined}
              image={product.images[0]}
              refOem={product.refOem ?? undefined}
              disabled={product.stockQty === 0}
            />
            <a
              href="/pro/devis"
              className="flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 py-3 px-6 rounded-xl font-medium hover:border-[#f5c200] hover:text-[#f5c200] transition-colors"
            >
              <FileText className="h-5 w-5" />
              Demander un devis pro
            </a>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Description */}
        {product.description && (
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="font-bold text-gray-800 mb-3">Description technique</h2>
            <div
              className="prose prose-sm prose-gray max-w-none text-gray-600 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          </div>
        )}

        {/* Compatibility */}
        {product.vehicleCompatibility.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="font-bold text-gray-800 mb-3">Véhicules compatibles</h2>
            <div className="space-y-2">
              {product.vehicleCompatibility.map((vc) => (
                <div key={vc.id} className="flex items-center gap-2 text-sm text-gray-600 py-1.5 border-b border-gray-50">
                  <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  <span className="font-medium">{vc.make} {vc.model}</span>
                  {(vc.yearFrom || vc.yearTo) && (
                    <span className="text-gray-400">
                      ({vc.yearFrom ?? '?'} – {vc.yearTo ?? 'présent'})
                    </span>
                  )}
                  {vc.engine && <span className="text-gray-400">{vc.engine}</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
