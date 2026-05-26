import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Car, ArrowLeft, Plus, Trash2 } from 'lucide-react'
import DeleteVehicleButton from './DeleteVehicleButton'

export const metadata = { title: 'Mes véhicules' }

export default async function VehiculesPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/compte/connexion')

  const userId = (session.user as any).id

  const vehicles = await prisma.savedVehicle.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/compte" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-black text-gray-900">Mes véhicules</h1>
      </div>

      {vehicles.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-16 text-center">
          <Car className="h-12 w-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 mb-2">Aucun véhicule enregistré</p>
          <p className="text-sm text-gray-400 mb-6">
            Enregistrez votre véhicule pour trouver facilement les pièces compatibles.
          </p>
          <Link
            href="/recherche"
            className="inline-flex items-center gap-2 bg-[#f5c200] text-black px-6 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500"
          >
            <Plus className="h-4 w-4" /> Rechercher mon véhicule
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {vehicles.map(vehicle => (
            <div
              key={vehicle.id}
              className="bg-white rounded-xl border border-gray-100 p-5 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="bg-yellow-50 text-[#f5c200] rounded-lg p-3">
                  <Car className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    {vehicle.make} {vehicle.model} {vehicle.year}
                  </div>
                  <div className="text-sm text-gray-400 mt-0.5">
                    {vehicle.plate && <span className="mr-3">Plaque : {vehicle.plate}</span>}
                    {vehicle.engine && <span>Moteur : {vehicle.engine}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href={`/catalogue?make=${encodeURIComponent(vehicle.make)}&model=${encodeURIComponent(vehicle.model)}&year=${vehicle.year}`}
                  className="text-sm text-[#f5c200] font-medium hover:underline"
                >
                  Voir les pièces
                </Link>
                <DeleteVehicleButton id={vehicle.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
