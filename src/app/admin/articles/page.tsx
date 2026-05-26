import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus, Pencil, FileText } from 'lucide-react'
import ArticleDeleteButton from './ArticleDeleteButton'

export const metadata = { title: 'Services — Admin' }

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: { page?: string }
}) {
  const page = parseInt(searchParams.page || '1')
  const limit = 20

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.article.count(),
  ])

  const pages = Math.ceil(total / limit)

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Services</h1>
          <p className="text-sm text-gray-500">{total} service(s)</p>
        </div>
        <Link
          href="/admin/articles/nouveau"
          className="flex items-center gap-2 bg-[#f5c200] text-black px-4 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500 transition-colors"
        >
          <Plus className="h-4 w-4" /> Nouvel article
        </Link>
      </div>

      {articles.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-20 text-center">
          <FileText className="h-12 w-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 mb-4">Aucun service pour le moment</p>
          <Link href="/admin/articles/nouveau" className="bg-[#f5c200] text-black px-6 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500">
            Créer le premier article
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-left px-4 py-3">Titre</th>
                <th className="text-left px-4 py-3">Date création</th>
                <th className="text-left px-4 py-3">Publié le</th>
                <th className="text-center px-4 py-3">Statut</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {articles.map(article => (
                <tr key={article.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{article.title}</div>
                    {article.excerpt && (
                      <div className="text-xs text-gray-400 truncate max-w-xs">{article.excerpt}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(article.createdAt).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {article.publishedAt
                      ? new Date(article.publishedAt).toLocaleDateString('fr-FR')
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      article.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {article.isPublished ? 'Publié' : 'Brouillon'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <Link
                        href={`/admin/articles/${article.id}`}
                        className="p-1.5 rounded-lg hover:bg-yellow-50 text-gray-400 hover:text-yellow-600 transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <ArticleDeleteButton id={article.id} title={article.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <Link
              key={p}
              href={`/admin/articles?page=${p}`}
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
