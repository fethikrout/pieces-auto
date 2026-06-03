'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle } from 'lucide-react'

export default function ValidateProButton({ userId }: { userId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleValidate = async () => {
    setLoading(true)
    const res = await fetch(`/api/admin/clients/${userId}/validate-pro`, { method: 'PATCH' })
    if (res.ok) {
      router.refresh()
    } else {
      const data = await res.json()
      alert(data.error || 'Erreur lors de la validation')
    }
    setLoading(false)
  }

  return (
    <button
      onClick={handleValidate}
      disabled={loading}
      className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 font-medium mt-0.5 disabled:opacity-50"
    >
      <CheckCircle className="h-3 w-3" />
      {loading ? 'Validation…' : 'Valider compte PRO'}
    </button>
  )
}
