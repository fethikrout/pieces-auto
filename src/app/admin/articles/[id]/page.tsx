import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import ArticleForm from '../ArticleForm'

export const metadata = { title: 'Modifier le service — Admin' }

export default async function EditArticlePage({ params }: { params: { id: string } }) {
  const article = await prisma.article.findUnique({ where: { id: params.id } })
  if (!article) notFound()

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Modifier le service</h1>
        <p className="text-sm text-gray-500">{article.title}</p>
      </div>
      <ArticleForm
        articleId={article.id}
        initial={{
          title: article.title,
          excerpt: article.excerpt || '',
          content: article.content,
          imageUrl: article.imageUrl || '',
          isPublished: article.isPublished,
        }}
      />
    </div>
  )
}
