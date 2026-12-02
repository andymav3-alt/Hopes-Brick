'use client'

import { useEffect, useState } from 'react'

type User = {
  id: string
  name: string
  code: string
  role: string
  createdAt: string
}

const ROLE_LABELS: Record<string, string> = {
  DIRECTEUR_GENERAL: 'Directeur Général',
  GERANT: 'Gérant',
  CHEF_CHANTIER: 'Chef de chantier',
}

const ROLE_COLORS: Record<string, string> = {
  DIRECTEUR_GENERAL: 'bg-green-100 text-green-800',
  GERANT: 'bg-orange-100 text-orange-800',
  CHEF_CHANTIER: 'bg-yellow-100 text-yellow-800',
}

export default function UtilisateursPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [role, setRole] = useState('GERANT')
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string; code?: string } | null>(null)

  async function loadUsers() {
    try {
      const res = await fetch('/api/users')
      const data = await res.json()
      setUsers(data.users || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, role }),
      })
      const data = await res.json()
      if (!res.ok) setMessage({ type: 'error', text: data.error })
      else {
        setMessage({ type: 'success', text: 'Utilisateur créé ✅', code: data.user.code })
        setName('')
        loadUsers()
      }
    } catch {
      setMessage({ type: 'error', text: 'Erreur réseau' })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-1 h-9 bg-green-700 rounded"></span>
            👤 Utilisateurs
          </h1>
          <p className="text-sm text-gray-500 mt-2 ml-3">
            Créez et gérez les comptes administrateurs
          </p>
        </div>

        {message && (
          <div
            className={`p-5 rounded-2xl border-2 ${
              message.type === 'success'
                ? 'bg-green-50 border-green-300 text-green-800'
                : 'bg-red-50 border-red-300 text-red-800'
            }`}
          >
            <p className="font-semibold">{message.text}</p>
            {message.code && (
              <div className="mt-3 bg-white p-3 rounded-xl border border-green-300">
                <p className="text-xs text-gray-500 mb-1">Code d&apos;accès généré :</p>
                <p className="font-mono text-xl font-bold text-green-700">{message.code}</p>
              </div>
            )}
          </div>
        )}

        {/* Formulaire */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-green-700 rounded"></span>
            ➕ Créer un utilisateur
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Nom complet"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 font-medium"
            >
              <option value="GERANT">Gérant</option>
              <option value="CHEF_CHANTIER">Chef de chantier</option>
              <option value="DIRECTEUR_GENERAL">Directeur Général</option>
            </select>
            <button
              type="submit"
              className="w-full bg-green-700 text-white py-3 rounded-xl font-semibold hover:bg-green-800 transition shadow-md"
            >
              Créer (code auto-généré)
            </button>
          </form>
        </div>

        {/* Liste */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-orange-600 rounded"></span>
            Utilisateurs existants ({users.length})
          </h2>
          {users.length === 0 ? (
            <p className="text-sm text-gray-400 italic">Aucun utilisateur</p>
          ) : (
            <div className="space-y-2">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border-2 border-gray-100 rounded-xl p-4 hover:bg-gray-50"
                >
                  <div>
                    <p className="font-bold text-gray-800">{u.name}</p>
                    <span
                      className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-md mt-1 ${
                        ROLE_COLORS[u.role] || 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {ROLE_LABELS[u.role] || u.role}
                    </span>
                  </div>
                  <code className="font-mono text-sm bg-green-50 border border-green-200 px-3 py-1.5 rounded-lg text-green-800 font-semibold">
                    {u.code}
                  </code>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}