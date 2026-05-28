'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Props = {
  userId: string
  currentRole: string
  callerRole: string
  roleLabels: Record<string, string>
  roleColors: Record<string, string>
}

const ALL_ROLES = ['CLIENT', 'PRO', 'ADMIN', 'WEBMASTER']

export default function RoleSelector({ userId, currentRole, callerRole, roleLabels, roleColors }: Props) {
  const [role, setRole] = useState(currentRole)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const canChange = callerRole === 'WEBMASTER' || callerRole === 'ADMIN'
  const availableRoles = callerRole === 'WEBMASTER'
    ? ALL_ROLES
    : ['CLIENT', 'PRO'] // ADMIN ne peut changer qu'entre CLIENT et PRO

  const handleChange = async (newRole: string) => {
    if (newRole === role) return
    setLoading(true)
    const res = await fetch(`/api/admin/clients/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole }),
    })
    if (res.ok) {
      setRole(newRole)
      router.refresh()
    } else {
      const data = await res.json()
      alert(data.error || 'Erreur')
    }
    setLoading(false)
  }

  if (!canChange) {
    return (
      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[role] || 'bg-gray-100 text-gray-500'}`}>
        {roleLabels[role] || role}
      </span>
    )
  }

  return (
    <select
      value={role}
      onChange={e => handleChange(e.target.value)}
      disabled={loading}
      className={`text-xs font-medium px-2 py-0.5 rounded-full border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#f5c200] disabled:opacity-50 ${roleColors[role] || 'bg-gray-100 text-gray-500'}`}
    >
      {availableRoles.map(r => (
        <option key={r} value={r}>{roleLabels[r] || r}</option>
      ))}
    </select>
  )
}
