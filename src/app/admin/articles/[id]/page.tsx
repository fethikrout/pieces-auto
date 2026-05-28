import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import ArticleForm from '../ArticleForm'

export const metadata = { title: 'Modifier le service — Admin' }

export default async function EditArticlePage({ params }: { params: { id: string } }) {
  const [article, parents] = await Promise.all([
    prisma.article.findUnique({ where: { id: params.id } }),
    prisma.article.findMany({
      where: { parentId: null, id: { not: params.id } },
      select: { id: true, title: true },
      orderBy: { title: 'asc' },
    }),
  ])

  if (!article) notFound()

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Modifier le service</h1>
        <p className="text-sm text-gray-500">{article.title}</p>
      </div>
      <ArticleForm
        articleId={article.id}
        parents={parents}
        initial={{
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt || '',
          content: article.content,
          imageUrl: article.imageUrl || '',
          isPublished: article.isPublished,
          parentId: article.parentId || '',
        }}
      />
    </div>
  )
}
