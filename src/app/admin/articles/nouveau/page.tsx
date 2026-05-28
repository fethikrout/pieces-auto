import { prisma } from '@/lib/prisma'
import ArticleForm from '../ArticleForm'

export const metadata = { title: 'Nouveau service — Admin' }

export default async function NouveauServicePage({
  searchParams,
}: {
  searchParams: { parentId?: string }
}) {
  const parents = await prisma.article.findMany({
    where: { parentId: null },
    select: { id: true, title: true },
    orderBy: { title: 'asc' },
  })

  const preselectedParent = searchParams.parentId
    ? parents.find(p => p.id === searchParams.parentId)
    : null

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">
          {preselectedParent ? `Nouvelle sous-section` : 'Nouveau service'}
        </h1>
        <p className="text-sm text-gray-500">
          {preselectedParent
            ? `Sous-section de : ${preselectedParent.title}`
            : 'Rédigez et publiez une page service'}
        </p>
      </div>
      <ArticleForm
        parents={parents}
        initial={preselectedParent ? { parentId: preselectedParent.id } : undefined}
      />
    </div>
  )
}
