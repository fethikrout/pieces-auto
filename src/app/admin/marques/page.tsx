'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { Plus, Pencil, Trash2, Tag, X, Save, Loader2, Upload } from 'lucide-react'

type Brand = {
  id: string
  name: string
  logoUrl: string | null
  _count: { products: number }
}

const empty = { name: '', logoUrl: '' }

export default function AdminMarquesPage() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Brand | null>(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const fetchBrands = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/brands')
    setBrands(await res.json())
    setLoading(false)
  }

  useEffect(() => { fetchBrands() }, [])

  const openCreate = () => { setEditing(null); setForm(empty); setShowForm(true) }
  const openEdit = (b: Brand) => {
    setEditing(b)
    setForm({ name: b.name, logoUrl: b.logoUrl || '' })
    setShowForm(true)
  }

  const handleUpload = async (file: File) => {
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('folder', 'brands')
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.url) setForm(f => ({ ...f, logoUrl: data.url }))
    setUploading(false)
  }

  const handleSave = async () => {
    if (!form.name.trim()) return
    setSaving(true)
    const url = editing ? `/api/admin/brands/${editing.id}` : '/api/admin/brands'
    const method = editing ? 'PUT' : 'POST'
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, logoUrl: form.logoUrl || null }),
    })
    await fetchBrands()
    setSaving(false)
    setShowForm(false)
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Supprimer "${name}" ?`)) return
    await fetch(`/api/admin/brands/${id}`, { method: 'DELETE' })
    fetchBrands()
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Marques</h1>
          <p className="text-sm text-gray-500">{brands.length} marque(s)</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-[#f5c200] text-black px-4 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500 transition-colors"
        >
          <Plus className="h-4 w-4" /> Nouvelle marque
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400">Chargement...</div>
      ) : brands.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-20 text-center">
          <Tag className="h-12 w-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 mb-4">Aucune marque</p>
          <button onClick={openCreate} className="bg-[#f5c200] text-black px-6 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500">
            Ajouter la première marque
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {brands.map(brand => (
            <div key={brand.id} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden">
                  {brand.logoUrl ? (
                    <Image src={brand.logoUrl} alt={brand.name} width={48} height={48} className="object-contain" />
                  ) : (
                    <Tag className="h-5 w-5 text-gray-300" />
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(brand)}
                    className="p-1.5 rounded-lg hover:bg-yellow-50 text-gray-400 hover:text-yellow-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(brand.id, brand.name)}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="font-semibold text-gray-900 text-sm">{brand.name}</div>
              <div className="text-xs text-gray-400">{brand._count.products} produit(s)</div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-black text-gray-900">{editing ? 'Modifier la marque' : 'Nouvelle marque'}</h2>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Nom <span className="text-red-500">*</span></label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
                  placeholder="Ex: Bosch"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">Logo</label>
                {form.logoUrl ? (
                  <div className="relative w-20 h-20 rounded-lg border border-gray-200 overflow-hidden">
                    <Image src={form.logoUrl} alt="" fill className="object-contain p-2" />
                    <button
                      onClick={() => setForm(f => ({ ...f, logoUrl: '' }))}
                      className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:border-[#f5c200] transition-colors"
                  >
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {uploading ? 'Upload...' : 'Choisir un logo'}
                  </button>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => { if (e.target.files?.[0]) handleUpload(e.target.files[0]) }}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
              <button onClick={() => setShowForm(false)} className="px-5 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:bg-gray-50">
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name.trim()}
                className="flex items-center gap-2 bg-[#f5c200] text-black px-5 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-500 disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
