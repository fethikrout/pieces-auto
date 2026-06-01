'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, X, Save, Loader2, Tag } from 'lucide-react'
import RichTextEditor from '@/components/admin/RichTextEditor'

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
  promoPriceHt: string
  isPromo: boolean
  priceProHt: string
  isProPromo: boolean
  stockQty: string
  description: string
  images: string[]
  isActive: boolean
  isFeatured: boolean
}

const VAT = 1.19

const empty: FormData = {
  name: '', refOem: '', refInternal: '', brandId: '', categoryId: '',
  priceHt: '', priceTtc: '',
  promoPriceHt: '', isPromo: false,
  priceProHt: '', isProPromo: false,
  stockQty: '0', description: '', images: [], isActive: true, isFeatured: false,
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

  // Calculs prix PROMO particuliers
  const promoTtc = form.promoPriceHt ? (parseFloat(form.promoPriceHt) * VAT).toFixed(3) : ''
  const promoDiscount = form.promoPriceHt && form.priceHt && parseFloat(form.priceHt) > 0
    ? Math.round((1 - parseFloat(form.promoPriceHt) / parseFloat(form.priceHt)) * 100)
    : 0

  // Calculs prix PRO
  const priceProTtc = form.priceProHt ? (parseFloat(form.priceProHt) * VAT).toFixed(3) : ''
  const proDiscount = form.priceProHt && form.priceHt && parseFloat(form.priceHt) > 0
    ? Math.round((1 - parseFloat(form.priceProHt) / parseFloat(form.priceHt)) * 100)
    : 0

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
        promoPriceHt: form.promoPriceHt ? parseFloat(form.promoPriceHt) : null,
        isPromo: form.isPromo,
        priceProHt: form.priceProHt ? parseFloat(form.priceProHt) : null,
        isProPromo: form.isProPromo,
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
          <RichTextEditor
            value={form.description}
            onChange={v => set('description', v)}
            placeholder="Description détaillée du produit..."
            minHeight={150}
          />
        </div>
      </div>

      {/* Prix & Stock */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-bold text-gray-800">Prix & Stock</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Prix HT (DT) <span className="text-red-500">*</span></label>
            <input
              type="number" step="0.001" min="0" value={form.priceHt}
              onChange={e => handleHtChange(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
              placeholder="0.000"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Prix TTC (DT) <span className="text-red-500">*</span></label>
            <input
              type="number" step="0.001" min="0" value={form.priceTtc}
              onChange={e => handleTtcChange(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
              placeholder="0.000"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Stock</label>
            <input
              type="number" min="0" value={form.stockQty}
              onChange={e => set('stockQty', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
            />
          </div>
          <div className="flex items-center gap-6 pt-5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive}
                onChange={e => set('isActive', e.target.checked)}
                className="w-4 h-4 accent-[#f5c200]" />
              <span className="text-sm font-medium text-gray-700">Actif</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isFeatured}
                onChange={e => set('isFeatured', e.target.checked)}
                className="w-4 h-4 accent-[#f5c200]" />
              <span className="text-sm font-medium text-gray-700">Mis en avant</span>
            </label>
          </div>
        </div>
      </div>

      {/* Promo Particuliers */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <Tag className="h-4 w-4 text-red-500" /> Promotion Particuliers
          </h2>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <div
              onClick={() => set('isPromo', !form.isPromo)}
              className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${form.isPromo ? 'bg-red-500' : 'bg-gray-200'}`}
            >
              <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isPromo ? 'translate-x-5' : ''}`} />
            </div>
            <span className={`text-sm font-semibold ${form.isPromo ? 'text-red-600' : 'text-gray-400'}`}>
              {form.isPromo ? 'Promo activée' : 'Promo désactivée'}
            </span>
          </label>
        </div>

        <div className={`space-y-4 transition-opacity ${form.isPromo ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Prix promo HT (DT)</label>
              <input
                type="number" step="0.001" min="0" value={form.promoPriceHt}
                onChange={e => set('promoPriceHt', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                placeholder="0.000"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Prix promo TTC (calculé)</label>
              <div className="w-full border border-gray-100 bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-700 font-mono">
                {promoTtc || '—'} {promoTtc && 'DT'}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Remise calculée</label>
              <div className={`w-full border rounded-lg px-3 py-2 text-sm font-bold ${promoDiscount > 0 ? 'border-red-200 bg-red-50 text-red-600' : 'border-gray-100 bg-gray-50 text-gray-400'}`}>
                {promoDiscount > 0 ? `-${promoDiscount}%` : '—'}
              </div>
            </div>
          </div>

          {promoDiscount > 0 && form.priceTtc && promoTtc && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-lg px-4 py-3 text-sm">
              <Tag className="h-4 w-4 text-red-500 flex-shrink-0" />
              <span className="text-gray-700">
                Tous les clients verront{' '}
                <span className="font-bold text-gray-900">{promoTtc} DT TTC</span>
                {' '}au lieu de{' '}
                <span className="line-through text-gray-400">{form.priceTtc} DT</span>
                {' '}— <strong className="text-red-600">-{promoDiscount}%</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Tarif PRO */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <Tag className="h-4 w-4 text-[#f5c200]" /> Tarif Professionnel
          </h2>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <div
              onClick={() => set('isProPromo', !form.isProPromo)}
              className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${form.isProPromo ? 'bg-[#f5c200]' : 'bg-gray-200'}`}
            >
              <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isProPromo ? 'translate-x-5' : ''}`} />
            </div>
            <span className={`text-sm font-semibold ${form.isProPromo ? 'text-gray-900' : 'text-gray-400'}`}>
              {form.isProPromo ? 'Remise PRO activée' : 'Remise PRO désactivée'}
            </span>
          </label>
        </div>

        <div className={`space-y-4 transition-opacity ${form.isProPromo ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Prix PRO HT (DT)</label>
              <input
                type="number" step="0.001" min="0" value={form.priceProHt}
                onChange={e => set('priceProHt', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]"
                placeholder="0.000"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Prix PRO TTC (calculé)</label>
              <div className="w-full border border-gray-100 bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-700 font-mono">
                {priceProTtc || '—'} {priceProTtc && 'DT'}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Remise calculée</label>
              <div className={`w-full border rounded-lg px-3 py-2 text-sm font-bold ${proDiscount > 0 ? 'border-green-200 bg-green-50 text-green-700' : 'border-gray-100 bg-gray-50 text-gray-400'}`}>
                {proDiscount > 0 ? `-${proDiscount}%` : '—'}
              </div>
            </div>
          </div>

          {proDiscount > 0 && form.priceTtc && priceProTtc && (
            <div className="flex items-center gap-3 bg-[#f5c200]/10 border border-[#f5c200]/30 rounded-lg px-4 py-3 text-sm">
              <Tag className="h-4 w-4 text-[#f5c200] flex-shrink-0" />
              <span className="text-gray-700">
                Les utilisateurs <strong>PRO connectés</strong> verront{' '}
                <span className="font-bold text-gray-900">{priceProTtc} DT TTC</span>
                {' '}au lieu de{' '}
                <span className="line-through text-gray-400">{form.priceTtc} DT</span>
                {' '}— soit <strong className="text-green-600">-{proDiscount}%</strong>
              </span>
            </div>
          )}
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
