'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Upload, X, Save, Loader2 } from 'lucide-react'

type FormData = {
  title: string
  excerpt: string
  content: string
  imageUrl: string
  isPublished: boolean
}

const empty: FormData = { title: '', excerpt: '', content: '', imageUrl: '', isPublished: false }

export default function ArticleForm({
  initial,
  articleId,
}: {
  initial?: Partial<FormData>
  articleId?: string
}) {
  const router = useRouter()
  const [form, setForm] = useState<FormData>({ ...empty, ...initial })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const set = (field: keyof FormData, value: any) =>
    setForm(f => ({ ...f, [field]: value }))

  const handleUpload = async (file: File) => {
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('folder', 'articles')
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.url) set('imageUrl', data.url)
    setUploading(false)
  }

  const handleSave = async () => {
    setError('')
    if (!form.title.trim()) { setError('Le titre est requis'); return }
    if (!form.content.trim()) { setError('Le contenu est requis'); return }

    setSaving(true)
    const url = articleId ? `/api/admin/articles/${articleId}` : '/api/admin/articles'
    const method = articleId ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    setSaving(false)
    if (res.ok) {
      router.push('/admin/articles')
      router.refresh()
    } else {
      const data = await res.json()
      setError(data.error || 'Erreur lors de l\'enregistrement')
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-bold text-gray-800">Contenu</h2>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Titre <span className="text-red-500">*</span></label>
          <input
            value={form.title}
            onChange={e => set('title', e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
            placeholder="Titre du service"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Résumé</label>
          <textarea
            value={form.excerpt}
            onChange={e => set('excerpt', e.target.value)}
            rows={2}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] resize-none"
            placeholder="Courte description du service (affichée dans les listes)"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Contenu <span className="text-red-500">*</span></label>
          <textarea
            value={form.content}
            onChange={e => set('content', e.target.value)}
            rows={12}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] resize-y font-mono"
            placeholder="Détails complets du service..."
          />
        </div>
      </div>

      {/* Image */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-bold text-gray-800">Image à la une</h2>

        {form.imageUrl ? (
          <div className="relative h-48 rounded-xl overflow-hidden border border-gray-200">
            <Image src={form.imageUrl} alt="" fill className="object-cover" />
            <button
              onClick={() => set('imageUrl', '')}
              className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1.5 hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-[#f5c200] transition-colors"
          >
            {uploading ? (
              <Loader2 className="h-8 w-8 text-gray-300 mx-auto animate-spin" />
            ) : (
              <>
                <Upload className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Cliquer pour choisir une image</p>
                <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP — max 5MB</p>
              </>
            )}
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => { if (e.target.files?.[0]) handleUpload(e.target.files[0]) }}
        />
      </div>

      {/* Publication */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h2 className="font-bold text-gray-800 mb-3">Publication</h2>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={e => set('isPublished', e.target.checked)}
            className="w-4 h-4 accent-[#f5c200]"
          />
          <span className="text-sm font-medium text-gray-700">Publier cet article</span>
        </label>
        <p className="text-xs text-gray-400 mt-1 ml-7">L'article sera visible sur le site une fois publié</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-[#f5c200] text-black px-6 py-2.5 rounded-lg font-semibold hover:bg-yellow-500 disabled:opacity-50 transition-colors"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/articles')}
          className="px-6 py-2.5 rounded-lg border border-gray-200 text-sm font-medium hover:bg-gray-50"
        >
          Annuler
        </button>
      </div>
    </div>
  )
}
