import { prisma } from '@/lib/prisma'
import { redirect, notFound } from 'next/navigation'

export default async function ArticleRedirectPage({ params }: { params: { slug: string } }) {
  const article = await prisma.article.findUnique({ where: { slug: params.slug } })
  if (!article) notFound()

  redirect(`/services/${params.slug}`)
}
