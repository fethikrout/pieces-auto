'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { User, Mail, Lock, Phone, Eye, EyeOff, CheckCircle } from 'lucide-react'

function InscriptionContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isPro = searchParams.get('type') === 'pro'

  const [form, setForm] = useState({
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    password: '',
    confirm: '',
    role: isPro ? 'PRO' : 'CUSTOMER',
    societe: '',
    matriculeFiscal: '',
  })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    if (form.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/compte/inscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${form.prenom} ${form.nom}`,
          email: form.email,
          password: form.password,
          phone: form.telephone,
          role: form.role,
          societe: form.societe,
          matriculeFiscal: form.matriculeFiscal,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Erreur lors de l\'inscription')
      setSuccess(true)
      setTimeout(() => router.push('/compte/connexion'), 2500)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-gray-100 p-10">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-black text-gray-900 mb-2">Compte créé !</h2>
          <p className="text-gray-500 text-sm">Redirection vers la page de connexion...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl border border-gray-100 p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-yellow-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <User className="h-6 w-6 text-[#f5c200]" />
          </div>
          <h1 className="text-2xl font-black text-gray-900">
            {isPro ? 'Créer un compte professionnel' : 'Créer un compte'}
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Déjà inscrit ?{' '}
            <Link href="/compte/connexion" className="text-[#f5c200] font-medium hover:underline">
              Se connecter
            </Link>
          </p>
        </div>

        {isPro && (
          <div className="flex gap-2 mb-5">
            {(['CUSTOMER', 'PRO'] as const).map(r => (
              <button
                key={r}
                type="button"
                onClick={() => set('role', r)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  form.role === r ? 'bg-[#f5c200] text-black' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {r === 'CUSTOMER' ? 'Particulier' : 'Professionnel'}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Prénom *</label>
              <input required value={form.prenom} onChange={e => set('prenom', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Nom *</label>
              <input required value={form.nom} onChange={e => set('nom', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
            </div>
          </div>

          <div className="relative">
            <label className="block text-xs font-semibold text-gray-500 mb-1">Email *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input required type="email" value={form.email} onChange={e => set('email', e.target.value)}
                className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Téléphone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input type="tel" value={form.telephone} onChange={e => set('telephone', e.target.value)}
                className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
            </div>
          </div>

          {form.role === 'PRO' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Société</label>
                <input value={form.societe} onChange={e => set('societe', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Matricule fiscal</label>
                <input value={form.matriculeFiscal} onChange={e => set('matriculeFiscal', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Mot de passe *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input required type={showPwd ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)}
                className="w-full border border-gray-200 rounded-lg pl-9 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
              <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Confirmer le mot de passe *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input required type={showPwd ? 'text' : 'password'} value={form.confirm} onChange={e => set('confirm', e.target.value)}
                className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#f5c200] text-black py-3 rounded-xl font-bold hover:bg-yellow-500 transition-colors disabled:opacity-50 mt-2"
          >
            {loading ? 'Création...' : 'Créer mon compte'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function InscriptionPage() {
  return (
    <Suspense fallback={<div className="max-w-lg mx-auto px-4 py-10 text-center text-gray-400">Chargement...</div>}>
      <InscriptionContent />
    </Suspense>
  )
}
