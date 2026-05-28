import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Calendar, ArrowLeft, ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const service = await prisma.article.findUnique({ where: { slug: params.slug } })
  if (!service) return {}
  return { title: service.title, description: service.excerpt ?? undefined }
}

export default async function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const service = await prisma.article.findUnique({
    where: { slug: params.slug, isPublished: true },
    include: {
      parent: { select: { title: true, slug: true } },
      children: {
        where: { isPublished: true },
        orderBy: { createdAt: 'asc' },
        select: { id: true, title: true, slug: true, excerpt: true },
      },
    },
  })

  if (!service) notFound()

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link
        href={service.parent ? `/services/${service.parent.slug}` : '/services'}
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-[#f5c200] mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {service.parent ? `Retour à : ${service.parent.title}` : 'Retour aux services'}
      </Link>

      {service.imageUrl && (
        <div className="rounded-2xl overflow-hidden mb-8 h-64 md:h-80">
          <img src={service.imageUrl} alt={service.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
        <Calendar className="h-3.5 w-3.5" />
        {new Date(service.createdAt).toLocaleDateString('fr-TN', {
          day: 'numeric', month: 'long', year: 'numeric',
        })}
      </div>

      <h1 className="text-3xl font-black text-gray-900 mb-4">{service.title}</h1>

      {service.excerpt && (
        <p className="text-lg text-gray-500 mb-6 border-l-4 border-[#f5c200] pl-4">{service.excerpt}</p>
      )}

      {service.content && (
        <div
          className="prose prose-gray max-w-none text-gray-700 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: service.content }}
        />
      )}

      {/* Sous-sections */}
      {service.children.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-black text-gray-900 mb-4">Sous-sections</h2>
          <div className="space-y-3">
            {service.children.map(child => (
              <Link
                key={child.id}
                href={`/services/${child.slug}`}
                className="flex items-center justify-between gap-4 bg-white border border-gray-100 hover:border-[#f5c200] rounded-xl p-4 group transition-all hover:shadow-sm"
              >
                <div>
                  <div className="font-semibold text-gray-900 group-hover:text-[#f5c200] transition-colors">
                    {child.title}
                  </div>
                  {child.excerpt && (
                    <div className="text-sm text-gray-400 mt-0.5 line-clamp-2">{child.excerpt}</div>
                  )}
                </div>
                <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-[#f5c200] flex-shrink-0 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
