import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus, Pencil, FileText, CornerDownRight } from 'lucide-react'
import ArticleDeleteButton from './ArticleDeleteButton'

export const metadata = { title: 'Services — Admin' }

export default async function AdminArticlesPage() {
  const all = await prisma.article.findMany({
    orderBy: { createdAt: 'asc' },
    select: {
      id: true, title: true, slug: true, excerpt: true,
      isPublished: true, publishedAt: true, createdAt: true,
      parentId: true,
    },
  })

  const roots = all.filter(a => !a.parentId)
  const childrenOf = (id: string) => all.filter(a => a.parentId === id)

  const StatusBadge = ({ published }: { published: boolean }) => (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
      published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
    }`}>
      {published ? 'Publié' : 'Brouillon'}
    </span>
  )

  const ArticleRow = ({ article, depth = 0 }: { article: typeof all[0]; depth?: number }) => {
    const children = childrenOf(article.id)
    return (
      <>
        <tr className="hover:bg-gray-50 transition-colors">
          <td className="px-4 py-3">
            <div className="flex items-start gap-2" style={{ paddingLeft: depth * 20 }}>
              {depth > 0 && <CornerDownRight className="h-3.5 w-3.5 text-gray-300 mt-0.5 flex-shrink-0" />}
              <div>
                <div className="font-medium text-gray-900">{article.title}</div>
                <div className="text-xs text-gray-400 font-mono">/services/{article.slug}</div>
                {article.excerpt && (
                  <div className="text-xs text-gray-400 truncate max-w-xs mt-0.5">{article.excerpt}</div>
                )}
              </div>
            </div>
          </td>
          <td className="px-4 py-3 text-gray-500 text-sm">
            {new Date(article.createdAt).toLocaleDateString('fr-FR')}
          </td>
          <td className="px-4 py-3 text-gray-500 text-sm">
            {article.publishedAt
              ? new Date(article.publishedAt).toLocaleDateString('fr-FR')
              : '—'}
          </td>
          <td className="px-4 py-3 text-center">
            <StatusBadge published={article.isPublished} />
          </td>
          <td className="px-4 py-3">
            <div className="flex items-center gap-1 justify-end">
              {depth === 0 && (
                <Link
                  href={`/admin/articles/nouveau?parentId=${article.id}`}
                  title="Ajouter une sous-section"
                  className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </Link>
              )}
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
        {children.map(child => (
          <ArticleRow key={child.id} article={child} depth={depth + 1} />
        ))}
      </>
    )
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Services</h1>
          <p className="text-sm text-gray-500">{all.length} page(s) — {roots.length} racine(s)</p>
        </div>
        <Link
          href="/admin/articles/nouveau"
          className="flex items-center gap-2 bg-[#f5c200] text-black px-4 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500 transition-colors"
        >
          <Plus className="h-4 w-4" /> Nouvel article
        </Link>
      </div>

      {all.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-20 text-center">
          <FileText className="h-12 w-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 mb-4">Aucun service pour le moment</p>
          <Link href="/admin/articles/nouveau" className="bg-[#f5c200] text-black px-6 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500">
            Créer le premier article
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <th className="text-left px-4 py-3">Titre / URL</th>
                  <th className="text-left px-4 py-3">Créé le</th>
                  <th className="text-left px-4 py-3">Publié le</th>
                  <th className="text-center px-4 py-3">Statut</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {roots.map(article => (
                  <ArticleRow key={article.id} article={article} />
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
            <Plus className="h-3 w-3" /> sur une ligne racine = ajouter une sous-section
          </p>
        </>
      )}
    </div>
  )
}
