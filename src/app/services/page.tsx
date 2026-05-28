import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Nos services',
  description: "Découvrez nos services d'entretien et réparation pour moto, scooter et voiture.",
}

export default async function ServicesPage() {
  const services = await prisma.article.findMany({
    where: { isPublished: true, parentId: null },
    orderBy: { createdAt: 'desc' },
    take: 20,
    include: {
      children: {
        where: { isPublished: true },
        select: { id: true, title: true, slug: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-2">Nos services</h1>
        <p className="text-gray-500">Retrouvez nos services d'entretien, réparation et contrôles pour moto, scooter et voiture.</p>
      </div>

      {services.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-400">
          Aucun service publié pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((service) => (
            <Link
              key={service.id}
              href={`/services/${service.slug}`}
              className="bg-white rounded-xl border border-gray-100 hover:border-[#f5c200] hover:shadow-md transition-all overflow-hidden group"
            >
              {service.imageUrl && (
                <div className="h-44 overflow-hidden">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              <div className="p-5">
                <h2 className="font-black text-gray-900 mb-2 group-hover:text-[#f5c200] transition-colors line-clamp-2">
                  {service.title}
                </h2>
                {service.excerpt && (
                  <p className="text-gray-500 text-sm line-clamp-3 mb-3">{service.excerpt}</p>
                )}

                {/* Sous-sections */}
                {service.children.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {service.children.map(child => (
                      <span
                        key={child.id}
                        className="text-xs bg-gray-50 border border-gray-100 text-gray-500 px-2 py-0.5 rounded-full"
                      >
                        {child.title}
                      </span>
                    ))}
                  </div>
                )}

                <span className="inline-flex items-center gap-1 text-[#f5c200] text-sm font-medium">
                  Découvrir <ChevronRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
