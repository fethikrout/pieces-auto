'use client'

import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function DeleteVehicleButton({ id }: { id: string }) {
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm('Supprimer ce véhicule ?')) return
    await fetch(`/api/compte/vehicules/${id}`, { method: 'DELETE' })
    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      className="p-2 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  )
}
