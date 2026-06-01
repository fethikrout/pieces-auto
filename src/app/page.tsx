import Link from 'next/link'
import Image from 'next/image'
import { Search, Shield, Truck, Package, Users, ChevronRight } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import PromoSlider from '@/components/home/PromoSlider'
import PopularProductsSlider from '@/components/home/PopularProductsSlider'
import BrandsSlider from '@/components/home/BrandsSlider'

async function getPopularProducts() {
  try {
    return await prisma.product.findMany({
      where: { isActive: true, stockQty: { gt: 0 } },
      include: { brand: true, category: true },
      orderBy: [{ isFeatured: 'desc' }, { stockQty: 'desc' }],
      take: 12,
    })
  } catch {
    return []
  }
}

async function getLatestServices() {
  try {
    return await prisma.article.findMany({
      where: { isPublished: true, parentId: null },
      orderBy: { publishedAt: 'desc' },
      take: 3,
      select: { id: true, slug: true, title: true, excerpt: true, imageUrl: true },
    })
  } catch {
    return []
  }
}

async function getBrands() {
  try {
    const brands = await prisma.brand.findMany({
      where: { products: { some: { isActive: true } } },
      select: {
        name: true,
        logoUrl: true,
        _count: { select: { products: { where: { isActive: true } } } },
      },
      orderBy: { name: 'asc' },
    })
    return brands.map(b => ({ name: b.name, logoUrl: b.logoUrl, productCount: b._count.products }))
  } catch {
    return []
  }
}

async function getFeaturedProducts() {
  try {
    return await prisma.product.findMany({
      where: { isFeatured: true, isActive: true },
      include: { brand: true, category: true },
      take: 8,
    })
  } catch {
    return []
  }
}

const categories = [
  { name: 'Moteur',       slug: 'moteur',       image: '/images/categories/cat-moteur.png',       bg: 'bg-orange-50' },
  { name: 'Freinage',     slug: 'freinage',     image: '/images/categories/cat-freinage.png',     bg: 'bg-red-50' },
  { name: 'Suspension',   slug: 'suspension',   image: '/images/categories/cat-suspension.png',   bg: 'bg-blue-50' },
  { name: 'Filtres',      slug: 'filtres',      image: '/images/categories/cat-filtres.png',      bg: 'bg-green-50' },
  { name: 'Électricité',  slug: 'electricite',  image: '/images/categories/cat-electricite.png',  bg: 'bg-yellow-50' },
  { name: 'Transmission', slug: 'transmission', image: '/images/categories/cat-transmission.png', bg: 'bg-purple-50' },
  { name: 'Carrosserie',  slug: 'carrosserie',  image: '/images/categories/cat-carrosserie.png',  bg: 'bg-gray-50' },
  { name: 'Moto',         slug: 'moto',         image: '/images/categories/cat-moto.png',         bg: 'bg-indigo-50' },
]

const vehicleMakes = [
  { name: 'Peugeot',    logo: '/images/vehicles/peugeot.svg' },
  { name: 'Renault',    logo: '/images/vehicles/renault.svg' },
  { name: 'Volkswagen', logo: '/images/vehicles/volkswagen.svg' },
  { name: 'Toyota',     logo: '/images/vehicles/toyota.svg' },
  { name: 'Hyundai',    logo: '/images/vehicles/hyundai.svg' },
  { name: 'Kia',        logo: '/images/vehicles/kia.svg' },
  { name: 'Citroën',    logo: '/images/vehicles/citroen.svg' },
  { name: 'Ford',       logo: '/images/vehicles/ford.svg' },
  { name: 'Dacia',      logo: '/images/vehicles/dacia.svg' },
  { name: 'Suzuki',     logo: '/images/vehicles/suzuki.svg' },
]

export default async function HomePage() {
  const [featuredProducts, popularProducts, latestServices, brands] = await Promise.all([
    getFeaturedProducts(),
    getPopularProducts(),
    getLatestServices(),
    getBrands(),
  ])

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-black via-gray-900 to-gray-800 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Title */}
          <div className="text-center mb-8">
            <div className="mb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#f5c200] border border-[#f5c200] px-3 py-1 rounded-full">
                TAXI 86 — Pièce De Rechange
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black mb-2 leading-tight">
              Trouvez la pièce qu&apos;il vous faut,{' '}
              <span className="text-[#f5c200]">rapidement</span>
            </h1>
            <p className="text-gray-400 text-base">
              Pièces de rechange automobiles compatibles avec votre véhicule. Livraison partout en Tunisie.
            </p>
          </div>

          {/* Two columns: Search + Promo Slider */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-6 items-stretch">

            {/* Search Widget */}
            <div className="bg-white rounded-2xl p-6 shadow-2xl flex flex-col justify-center min-h-[330px]">
              <p className="text-gray-700 font-semibold text-sm mb-4">Rechercher par :</p>
              <div className="flex flex-col md:flex-row gap-2 mb-4">
                <Link
                  href="/recherche?mode=plaque"
                  className="w-full md:flex-1 py-2 px-4 rounded-lg bg-[#f5c200] text-black text-sm font-medium text-center hover:bg-yellow-500 transition-colors"
                >
                  Recherche par immatriculation
                </Link>
                <Link
                  href="/recherche?mode=marque"
                  className="w-full md:flex-1 py-2 px-4 rounded-lg bg-gray-100 text-gray-700 text-sm font-medium text-center hover:bg-gray-200 transition-colors"
                >
                  Recherche par Marque / Modèle
                </Link>
              </div>
              <div className="flex flex-col md:flex-row gap-2 md:gap-2">
                <input
                  type="text"
                  placeholder="Ex: 123 تونس 456"
                  className="w-full md:flex-1 px-4 py-3 border border-gray-200 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
                />
                <Link
                  href="/recherche"
                  className="w-full md:w-auto bg-[#f5c200] text-black px-5 py-3 rounded-lg hover:bg-yellow-500 transition-colors flex items-center justify-center gap-2 font-medium"
                >
                  <Search className="h-4 w-4" />
                  Rechercher
                </Link>
              </div>
            </div>

            {/* Promo Slider — side mode */}
            <PromoSlider />

          </div>
        </div>
      </section>

      {/* Reassurance banner */}
      <section className="bg-[#f5c200] text-black py-4 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-center gap-6 text-sm font-medium">
          {[
            { icon: Truck, text: 'Livraison partout en Tunisie' },
            { icon: Shield, text: 'Paiement sécurisé' },
            { icon: Package, text: 'Click & Collect disponible' },
            { icon: Users, text: 'Service professionnel B2B' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2">
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span>{text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-black text-gray-900">Catégories</h2>
          <Link href="/catalogue" className="text-[#f5c200] text-sm font-medium hover:underline flex items-center gap-1">
            Tout voir <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/catalogue?categorie=${cat.slug}`}
              className="bg-white border-2 border-black rounded-2xl p-3 sm:p-5 text-center hover:scale-105 hover:shadow-xl hover:border-[#f5c200] transition-all cursor-pointer group"
            >
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 lg:w-36 lg:h-36 mx-auto mb-2 sm:mb-3">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  className="object-contain drop-shadow-md group-hover:scale-110 transition-transform"
                  sizes="(max-width: 640px) 96px, (max-width: 1024px) 128px, 144px"
                />
              </div>
              <span className="text-xs sm:text-sm font-bold leading-tight block text-gray-900">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Products Slider */}
      <div className="bg-gray-50 py-2">
        <PopularProductsSlider
          products={popularProducts.map(p => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            priceTtc: parseFloat(p.priceTtc.toString()),
            stockQty: p.stockQty,
            refOem: p.refOem,
            imageUrl: p.images?.[0] ?? null,
            brand: p.brand ? { name: p.brand.name } : null,
            category: p.category ? { name: p.category.name } : null,
          }))}
          title="Les plus demandés"
          subtitle="Les références préférées de nos clients"
          icon="flame"
          iconBg="#f5c200"
          catalogueHref="/catalogue"
          showRank
        />
      </div>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black text-gray-900">Produits en vedette</h2>
            <Link href="/catalogue" className="text-[#f5c200] text-sm font-medium hover:underline flex items-center gap-1">
              Tout le catalogue <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/catalogue/${product.slug}`}
                className="bg-white rounded-xl border border-gray-100 hover:border-[#f5c200] hover:shadow-md transition-all p-4 group"
              >
                <div className="bg-gray-50 rounded-lg h-40 flex items-center justify-center mb-3 overflow-hidden">
                  {product.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Package className="h-16 w-16 text-gray-300" />
                  )}
                </div>
                <div className="text-xs text-gray-400 mb-1">{product.brand?.name}</div>
                <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-2 group-hover:text-[#f5c200]">
                  {product.name}
                </h3>
                {product.refOem && (
                  <div className="text-xs text-gray-400 mb-2">Réf: {product.refOem}</div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-[#f5c200] font-bold text-sm">
                    {parseFloat(product.priceTtc.toString()).toFixed(3)} TND
                  </span>
                  {product.stockQty > 0 ? (
                    <span className="text-xs text-green-600 font-medium">En stock</span>
                  ) : (
                    <span className="text-xs text-red-500">Rupture</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Vehicle makes */}
      <section className="bg-gray-100 py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-black text-gray-900 mb-2 text-center">Marques compatibles</h2>
          <p className="text-gray-500 text-sm text-center mb-8">Trouvez les pièces pour votre véhicule</p>
          <div className="grid grid-cols-5 gap-3 sm:gap-4">
            {vehicleMakes.map((make) => (
              <Link
                key={make.name}
                href={`/recherche?mode=marque&marque=${encodeURIComponent(make.name)}`}
                className="group bg-white rounded-xl border-2 border-transparent hover:border-[#f5c200] hover:shadow-lg transition-all overflow-hidden flex flex-col items-center"
              >
                <div className="h-10 sm:h-14 w-full p-1 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={make.logo}
                    alt={make.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                  />
                </div>
                <span className="text-[10px] sm:text-xs font-medium text-gray-600 pb-1.5 text-center leading-tight">{make.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      {latestServices.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-gray-900">Nos services</h2>
              <p className="text-sm text-gray-500 mt-0.5">Entretien, réparation et conseils</p>
            </div>
            <Link href="/services" className="text-[#f5c200] text-sm font-medium hover:underline flex items-center gap-1">
              Tous les services <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestServices.map((service) => (
              <Link
                key={service.id}
                href={`/services/${service.slug}`}
                className="group bg-white rounded-2xl border border-gray-100 hover:border-[#f5c200] hover:shadow-lg transition-all overflow-hidden"
              >
                <div className="h-44 bg-gray-100 overflow-hidden">
                  {service.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={service.imageUrl}
                      alt={service.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Shield className="h-12 w-12 text-gray-200" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-black text-gray-900 mb-2 line-clamp-2 group-hover:text-[#f5c200] transition-colors">
                    {service.title}
                  </h3>
                  {service.excerpt && (
                    <p className="text-sm text-gray-500 line-clamp-2 mb-3">{service.excerpt}</p>
                  )}
                  <span className="inline-flex items-center gap-1 text-[#f5c200] text-sm font-semibold">
                    En savoir plus <ChevronRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Pro CTA */}
      <section className="bg-black text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[#f5c200] text-black text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wider">
            <Users className="h-3 w-3" /> Espace Professionnel
          </div>
          <h2 className="text-2xl md:text-3xl font-black mb-3">
            Vous êtes garage ou revendeur ?
          </h2>
          <p className="text-gray-300 mb-6 max-w-xl mx-auto">
            Bénéficiez de prix remisés, commandes en volume et devis personnalisés. Créez votre compte pro en quelques minutes.
          </p>
          <Link
            href="/pro"
            className="inline-flex items-center gap-2 bg-[#f5c200] text-black px-8 py-3 rounded-lg font-bold hover:bg-yellow-500 transition-colors"
          >
            Accéder à l&apos;espace pro <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Brands slider — fabricants de pièces */}
      <BrandsSlider brands={brands} />
    </div>
  )
}
