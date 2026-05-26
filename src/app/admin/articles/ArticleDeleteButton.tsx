'use client'

import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function ArticleDeleteButton({ id, title }: { id: string; title: string }) {
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm(`Supprimer "${title}" ?`)) return
    await fetch(`/api/admin/articles/${id}`, { method: 'DELETE' })
    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  )
}
