'use client'

import { usePathname } from 'next/navigation'
import Footer from './Footer'

export default function MainLayout({
  children,
  header,
}: {
  children: React.ReactNode
  header: React.ReactNode
}) {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith('/admin')

  if (isAdmin) return <>{children}</>

  return (
    <>
      {header}
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  )
}
