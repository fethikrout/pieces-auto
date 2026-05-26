'use client'

import { useState } from 'react'
import { FileText, Send, CheckCircle, Plus, Trash2 } from 'lucide-react'

interface LignePiece {
  id: number
  designation: string
  refOem: string
  qty: string
  vehicule: string
}

export default function DevisPage() {
  const [form, setForm] = useState({
    societe: '',
    contact: '',
    email: '',
    telephone: '',
    message: '',
  })
  const [lignes, setLignes] = useState<LignePiece[]>([
    { id: 1, designation: '', refOem: '', qty: '1', vehicule: '' },
  ])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  function setField(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  function setLigne(id: number, field: keyof LignePiece, value: string) {
    setLignes(prev => prev.map(l => l.id === id ? { ...l, [field]: value } : l))
  }

  function addLigne() {
    setLignes(prev => [...prev, { id: Date.now(), designation: '', refOem: '', qty: '1', vehicule: '' }])
  }

  function removeLigne(id: number) {
    if (lignes.length <= 1) return
    setLignes(prev => prev.filter(l => l.id !== id))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.contact || !form.email || !form.telephone) {
      setError('Veuillez remplir tous les champs obligatoires.')
      return
    }
    if (lignes.every(l => !l.designation && !l.refOem)) {
      setError('Veuillez renseigner au moins une pièce.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/pro/devis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, lignes }),
      })
      if (!res.ok) throw new Error('Erreur lors de l\'envoi')
      setSuccess(true)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-gray-100 p-10">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black text-gray-900 mb-2">Demande envoyée !</h2>
          <p className="text-gray-500">Nous vous répondrons sous 24h avec votre devis personnalisé.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-yellow-50 p-2 rounded-lg">
          <FileText className="h-6 w-6 text-[#f5c200]" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-gray-900">Demande de devis professionnel</h1>
          <p className="text-gray-400 text-sm">Réponse garantie sous 24h</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Contact info */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-4">Vos coordonnées</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Société</label>
              <input value={form.societe} onChange={e => setField('societe', e.target.value)}
                placeholder="Nom de votre entreprise"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Contact *</label>
              <input required value={form.contact} onChange={e => setField('contact', e.target.value)}
                placeholder="Prénom Nom"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Email *</label>
              <input required type="email" value={form.email} onChange={e => setField('email', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Téléphone *</label>
              <input required type="tel" value={form.telephone} onChange={e => setField('telephone', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
            </div>
          </div>
        </div>

        {/* Pièces */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-4">Liste des pièces souhaitées</h2>
          <div className="space-y-3">
            {/* Headers */}
            <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_2fr_auto] gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">
              <span>Désignation</span>
              <span>Réf OEM</span>
              <span>Qté</span>
              <span>Véhicule</span>
              <span></span>
            </div>
            {lignes.map((l) => (
              <div key={l.id} className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr_2fr_auto] gap-2 items-center">
                <input value={l.designation} onChange={e => setLigne(l.id, 'designation', e.target.value)}
                  placeholder="Désignation de la pièce"
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
                <input value={l.refOem} onChange={e => setLigne(l.id, 'refOem', e.target.value)}
                  placeholder="Réf. OEM"
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
                <input type="number" min="1" value={l.qty} onChange={e => setLigne(l.id, 'qty', e.target.value)}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
                <input value={l.vehicule} onChange={e => setLigne(l.id, 'vehicule', e.target.value)}
                  placeholder="Marque / Modèle / Année"
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
                <button type="button" onClick={() => removeLigne(l.id)} className="text-gray-300 hover:text-red-500 transition-colors justify-self-center">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={addLigne}
            className="mt-3 flex items-center gap-2 text-sm text-[#f5c200] font-medium hover:underline">
            <Plus className="h-4 w-4" /> Ajouter une ligne
          </button>
        </div>

        {/* Message */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <label className="block font-bold text-gray-900 mb-2">Message complémentaire</label>
          <textarea value={form.message} onChange={e => setField('message', e.target.value)}
            rows={3}
            placeholder="Précisions sur les délais, marques préférées, conditions particulières..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] resize-none" />
        </div>

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-[#f5c200] text-black py-3.5 rounded-xl font-bold hover:bg-yellow-500 transition-colors disabled:opacity-50 text-base"
        >
          <Send className="h-5 w-5" />
          {loading ? 'Envoi en cours...' : 'Envoyer la demande de devis'}
        </button>
      </form>
    </div>
  )
}
