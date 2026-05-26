'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, X, Save, Loader2 } from 'lucide-react'

type Category = { id: string; name: string }
type Brand = { id: string; name: string }

type FormData = {
  name: string
  refOem: string
  refInternal: string
  brandId: string
  categoryId: string
  priceHt: string
  priceTtc: string
  priceProHt: string
  stockQty: string
  description: string
  images: string[]
  isActive: boolean
  isFeatured: boolean
}

const VAT = 1.19

const empty: FormData = {
  name: '', refOem: '', refInternal: '', brandId: '', categoryId: '',
  priceHt: '', priceTtc: '', priceProHt: '', stockQty: '0',
  description: '', images: [], isActive: true, isFeatured: false,
}

export default function ProductForm({
  initial,
  categories,
  brands,
  productId,
}: {
  initial?: Partial<FormData> & { images?: string[] }
  categories: Category[]
  brands: Brand[]
  productId?: string
}) {
  const router = useRouter()
  const [form, setForm] = useState<FormData>({ ...empty, ...initial })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const set = (field: keyof FormData, value: any) =>
    setForm(f => ({ ...f, [field]: value }))

  const handleHtChange = (val: string) => {
    set('priceHt', val)
    const num = parseFloat(val)
    if (!isNaN(num)) set('priceTtc', (num * VAT).toFixed(3))
  }

  const handleTtcChange = (val: string) => {
    set('priceTtc', val)
    const num = parseFloat(val)
    if (!isNaN(num)) set('priceHt', (num / VAT).toFixed(3))
  }

  const handleUpload = async (file: File) => {
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('folder', 'products')
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.url) set('images', [...form.images, data.url])
    setUploading(false)
  }

  const removeImage = (url: string) =>
    set('images', form.images.filter(i => i !== url))

  const handleSave = async () => {
    setError('')
    if (!form.name.trim()) { setError('Le nom est requis'); return }
    if (!form.priceHt || !form.priceTtc) { setError('Les prix sont requis'); return }

    setSaving(true)
    const url = productId ? `/api/admin/products/${productId}` : '/api/admin/products'
    const method = productId ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        priceHt: parseFloat(form.priceHt),
        priceTtc: parseFloat(form.priceTtc),
        priceProHt: form.priceProHt ? parseFloat(form.priceProHt) : null,
        stockQty: parseInt(form.stockQty) || 0,
      }),
    })

    setSaving(false)
    if (res.ok) {
      router.push('/admin/produits')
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

      {/* Informations de base */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-bold text-gray-800">Informations de base</h2>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Nom du produit <span className="text-red-500">*</span></label>
          <input
            value={form.name}
            onChange={e => set('name', e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
            placeholder="Ex: Filtre à huile Bosch 0451103313"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Référence OEM</label>
            <input
              value={form.refOem}
              onChange={e => set('refOem', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
              placeholder="0451103313"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Référence interne</label>
            <input
              value={form.refInternal}
              onChange={e => set('refInternal', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
              placeholder="INT-001"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Catégorie</label>
            <select
              value={form.categoryId}
              onChange={e => set('categoryId', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
            >
              <option value="">— Sans catégorie —</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Marque</label>
            <select
              value={form.brandId}
              onChange={e => set('brandId', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
            >
              <option value="">— Sans marque —</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={e => set('description', e.target.value)}
            rows={4}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] resize-none"
            placeholder="Description détaillée du produit..."
          />
        </div>
      </div>

      {/* Prix & Stock */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-bold text-gray-800">Prix & Stock</h2>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Prix HT (DT) <span className="text-red-500">*</span></label>
            <input
              type="number"
              step="0.001"
              min="0"
              value={form.priceHt}
              onChange={e => handleHtChange(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
              placeholder="0.000"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Prix TTC (DT) <span className="text-red-500">*</span></label>
            <input
              type="number"
              step="0.001"
              min="0"
              value={form.priceTtc}
              onChange={e => handleTtcChange(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
              placeholder="0.000"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Prix PRO HT (DT)</label>
            <input
              type="number"
              step="0.001"
              min="0"
              value={form.priceProHt}
              onChange={e => set('priceProHt', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
              placeholder="0.000"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Stock</label>
            <input
              type="number"
              min="0"
              value={form.stockQty}
              onChange={e => set('stockQty', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
            />
          </div>
          <div className="flex items-center gap-6 pt-5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={e => set('isActive', e.target.checked)}
                className="w-4 h-4 accent-[#f5c200]"
              />
              <span className="text-sm font-medium text-gray-700">Actif</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={e => set('isFeatured', e.target.checked)}
                className="w-4 h-4 accent-[#f5c200]"
              />
              <span className="text-sm font-medium text-gray-700">Mis en avant</span>
            </label>
          </div>
        </div>
      </div>

      {/* Images */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-bold text-gray-800">Images</h2>

        <div className="flex flex-wrap gap-3">
          {form.images.map(url => (
            <div key={url} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200 group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => removeImage(url)}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
              >
                <X className="h-5 w-5 text-white" />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="w-24 h-24 border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center hover:border-[#f5c200] transition-colors text-gray-400 hover:text-gray-600"
          >
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
            <span className="text-xs mt-1">{uploading ? 'Upload...' : 'Ajouter'}</span>
          </button>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => { if (e.target.files?.[0]) handleUpload(e.target.files[0]) }}
        />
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
          onClick={() => router.push('/admin/produits')}
          className="px-6 py-2.5 rounded-lg border border-gray-200 text-sm font-medium hover:bg-gray-50"
        >
          Annuler
        </button>
      </div>
    </div>
  )
}
