import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { MapPin, ArrowLeft, Plus } from 'lucide-react'

export const metadata = { title: 'Mes adresses' }

export default async function AdressesPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/compte/connexion')

  const userId = (session.user as any).id

  const addresses = await prisma.address.findMany({
    where: { userId },
    orderBy: { isDefault: 'desc' },
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/compte" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-black text-gray-900">Mes adresses</h1>
      </div>

      {addresses.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-16 text-center">
          <MapPin className="h-12 w-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 mb-2">Aucune adresse enregistrée</p>
          <p className="text-sm text-gray-400">Vos adresses de livraison seront sauvegardées lors de vos commandes.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map(address => (
            <div
              key={address.id}
              className={`bg-white rounded-xl border p-5 ${address.isDefault ? 'border-[#f5c200]' : 'border-gray-100'}`}
            >
              {address.isDefault && (
                <span className="inline-block bg-[#f5c200] text-black text-xs font-bold px-2 py-0.5 rounded-full mb-2">
                  Adresse principale
                </span>
              )}
              <div className="font-semibold text-gray-900">{address.fullName}</div>
              <div className="text-sm text-gray-500 mt-1 space-y-0.5">
                <div>{address.address}</div>
                <div>{address.postalCode ? `${address.postalCode} ` : ''}{address.city}</div>
                <div>{address.phone}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
