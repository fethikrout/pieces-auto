'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { Plus, Pencil, Trash2, Upload, X, Eye, EyeOff, GripVertical, Save, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

type Slide = {
  id?: string
  title: string
  subtitle: string
  description: string
  badge: string
  bigText: string
  ctaLabel: string
  ctaHref: string
  image: string
  overlayDark: boolean
  sortOrder: number
  isActive: boolean
}

const emptySlide: Slide = {
  title: '',
  subtitle: '',
  description: '',
  badge: '',
  bigText: '',
  ctaLabel: 'Voir plus',
  ctaHref: '/catalogue',
  image: '',
  overlayDark: true,
  sortOrder: 0,
  isActive: true,
}

export default function AdminSlidesPage() {
  const [slides, setSlides] = useState<Slide[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Slide | null>(null)
  const [form, setForm] = useState<Slide>(emptySlide)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadPreview, setUploadPreview] = useState<string>('')
  const fileRef = useRef<HTMLInputElement>(null)

  const fetchSlides = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/slides')
    const data = await res.json()
    setSlides(data)
    setLoading(false)
  }

  useEffect(() => { fetchSlides() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptySlide)
    setUploadPreview('')
    setShowForm(true)
  }

  const openEdit = (slide: Slide) => {
    setEditing(slide)
    setForm(slide)
    setUploadPreview(slide.image || '')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditing(null)
    setUploadPreview('')
  }

  const handleUpload = async (file: File) => {
    setUploading(true)
    // Preview local immédiat
    const reader = new FileReader()
    reader.onload = (e) => setUploadPreview(e.target?.result as string)
    reader.readAsDataURL(file)

    const fd = new FormData()
    fd.append('file', file)
    fd.append('folder', 'slides')
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.url) {
      setForm(f => ({ ...f, image: data.url }))
    }
    setUploading(false)
  }

  const handleSave = async () => {
    if (!form.title.trim()) return
    setSaving(true)
    const method = editing?.id ? 'PUT' : 'POST'
    const url = editing?.id ? `/api/admin/slides/${editing.id}` : '/api/admin/slides'
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    await fetchSlides()
    setSaving(false)
    closeForm()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce slide ?')) return
    await fetch(`/api/admin/slides/${id}`, { method: 'DELETE' })
    await fetchSlides()
  }

  const toggleActive = async (slide: Slide) => {
    await fetch(`/api/admin/slides/${slide.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...slide, isActive: !slide.isActive }),
    })
    await fetchSlides()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="text-gray-400 hover:text-gray-600">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-black text-gray-900">Slider — Gestion des slides</h1>
            <p className="text-xs text-gray-500">{slides.length} slide(s) au total</p>
          </div>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-[#f5c200] text-black px-4 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500 transition-colors"
        >
          <Plus className="h-4 w-4" /> Nouveau slide
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">

        {loading ? (
          <div className="text-center py-20 text-gray-400">Chargement...</div>
        ) : slides.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-300 text-6xl mb-4">🖼️</div>
            <p className="text-gray-500 mb-4">Aucun slide pour le moment</p>
            <button onClick={openCreate} className="bg-[#f5c200] text-black px-6 py-2 rounded-lg font-semibold hover:bg-yellow-500">
              Créer le premier slide
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {slides.map((slide) => (
              <div
                key={slide.id}
                className={`bg-white rounded-xl border-2 transition-all ${slide.isActive ? 'border-gray-100' : 'border-gray-200 opacity-60'}`}
              >
                <div className="flex items-center gap-4 p-4">
                  <GripVertical className="h-5 w-5 text-gray-300 flex-shrink-0" />

                  {/* Aperçu image */}
                  <div className="flex-shrink-0 w-24 h-16 rounded-lg overflow-hidden bg-gray-100 relative">
                    {slide.image ? (
                      <Image src={slide.image} alt={slide.title} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">
                        Pas d&apos;image
                      </div>
                    )}
                  </div>

                  {/* Infos */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      {slide.badge && (
                        <span className="text-xs bg-[#f5c200] text-black font-bold px-2 py-0.5 rounded-full">
                          {slide.badge}
                        </span>
                      )}
                      {!slide.isActive && (
                        <span className="text-xs bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full">Masqué</span>
                      )}
                    </div>
                    <h3 className="font-bold text-gray-900 truncate">{slide.title}</h3>
                    {slide.subtitle && <p className="text-sm text-gray-500 truncate">{slide.subtitle}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">→ {slide.ctaHref}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => toggleActive(slide)}
                      title={slide.isActive ? 'Masquer' : 'Afficher'}
                      className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-700"
                    >
                      {slide.isActive ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => openEdit(slide)}
                      className="p-2 rounded-lg hover:bg-yellow-50 transition-colors text-gray-400 hover:text-yellow-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(slide.id!)}
                      className="p-2 rounded-lg hover:bg-red-50 transition-colors text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal formulaire */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <h2 className="font-black text-gray-900 text-lg">
                {editing?.id ? 'Modifier le slide' : 'Nouveau slide'}
              </h2>
              <button onClick={closeForm} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="px-6 py-6 space-y-5">

              {/* Upload image */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Image de fond
                </label>
                <div
                  className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-[#f5c200] transition-colors relative"
                  onClick={() => fileRef.current?.click()}
                >
                  {uploadPreview ? (
                    <div className="relative h-40 w-full rounded-lg overflow-hidden">
                      <Image src={uploadPreview} alt="Preview" fill className="object-cover" />
                      <button
                        onClick={(e) => { e.stopPropagation(); setUploadPreview(''); setForm(f => ({ ...f, image: '' })) }}
                        className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="py-6">
                      <Upload className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">
                        {uploading ? 'Upload en cours...' : 'Cliquer pour choisir une image'}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP — max 5MB — recommandé : 1200×400px</p>
                    </div>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => { if (e.target.files?.[0]) handleUpload(e.target.files[0]) }}
                />
              </div>

              {/* Champs texte */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Badge <span className="text-gray-400">(ex: PROMO)</span></label>
                  <input
                    value={form.badge}
                    onChange={e => setForm(f => ({ ...f, badge: e.target.value }))}
                    placeholder="PROMO"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Texte accroche <span className="text-gray-400">(ex: -25%)</span></label>
                  <input
                    value={form.bigText}
                    onChange={e => setForm(f => ({ ...f, bigText: e.target.value }))}
                    placeholder="-25%"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Titre <span className="text-red-500">*</span></label>
                <input
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="Jusqu'à -25% sur les filtres"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Sous-titre</label>
                <input
                  value={form.subtitle}
                  onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))}
                  placeholder="Filtres à huile & à air"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Bosch, Mann, Mahle — pièces d'origine disponibles"
                  rows={2}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Label bouton</label>
                  <input
                    value={form.ctaLabel}
                    onChange={e => setForm(f => ({ ...f, ctaLabel: e.target.value }))}
                    placeholder="Voir les filtres"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Lien bouton</label>
                  <input
                    value={form.ctaHref}
                    onChange={e => setForm(f => ({ ...f, ctaHref: e.target.value }))}
                    placeholder="/catalogue?categorie=filtres"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Ordre d&apos;affichage</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={e => setForm(f => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
                  />
                </div>
                <div className="flex items-center gap-4 pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.overlayDark}
                      onChange={e => setForm(f => ({ ...f, overlayDark: e.target.checked }))}
                      className="w-4 h-4 accent-[#f5c200]"
                    />
                    <span className="text-xs font-semibold text-gray-600">Overlay sombre</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                      className="w-4 h-4 accent-[#f5c200]"
                    />
                    <span className="text-xs font-semibold text-gray-600">Actif</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 sticky bottom-0 bg-white">
              <button onClick={closeForm} className="px-5 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:bg-gray-50">
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.title.trim()}
                className="flex items-center gap-2 bg-[#f5c200] text-black px-6 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
