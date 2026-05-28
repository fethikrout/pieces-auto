import { prisma } from '@/lib/prisma'
import HeaderClient from './HeaderClient'

export default async function Header() {
  const articles = await prisma.article.findMany({
    where: { isPublished: true },
    orderBy: [{ parentId: 'asc' }, { title: 'asc' }],
    select: { slug: true, title: true, parentId: true },
  }).catch(() => [])

  const serviceLinks = articles.map(a => ({
    href: `/services/${a.slug}`,
    label: a.title,
  }))

  return <HeaderClient serviceLinks={serviceLinks} />
}
