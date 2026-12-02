'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function SetupPage() {
  const [checking, setChecking] = useState(true)
  const [initialized, setInitialized] = useState(false)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [code, setCode] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/setup')
      .then((r) => r.json())
      .then((d) => setInitialized(d.initialized))
      .catch(() => setError('Erreur de connexion'))
      .finally(() => setChecking(false))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      const data = await res.json()
      if (!res.ok) setError(data.error)
      else setCode(data.user.code)
    } catch {
      setError('Erreur réseau')
    } finally {
      setLoading(false)
    }
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-700 to-orange-500">
        <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  if (initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-700 to-orange-500 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md text-center">
          <h1 className="text-xl font-bold mb-4">✅ Application déjà initialisée</h1>
          <p className="text-gray-600 mb-4">Un utilisateur existe déjà. Connectez-vous avec votre code.</p>
          <button
            onClick={() => router.push('/login')}
            className="bg-green-700 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-green-800 transition"
          >
            Aller à la connexion
          </button>
        </div>
      </div>
    )
  }

  if (code) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-700 to-orange-500 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md text-center">
          <div className="text-5xl mb-2">🎉</div>
          <h1 className="text-2xl font-bold mb-2">Compte créé !</h1>
          <p className="text-gray-600 mb-4">Voici votre code d&apos;accès de Directeur Général. Notez-le bien.</p>
          <div className="bg-orange-50 border-2 border-orange-300 p-4 rounded-xl mb-6">
            <p className="font-mono text-2xl font-bold text-orange-700">{code}</p>
          </div>
          <button
            onClick={() => router.push('/login')}
            className="w-full bg-green-700 text-white py-3 rounded-xl font-semibold hover:bg-green-800 transition"
          >
            Aller à la connexion
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-700 via-green-600 to-orange-500 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-2">🧱</div>
          <h1 className="text-2xl font-bold">
            <span className="text-green-700">Hopes</span>{' '}
            <span className="text-orange-600">Brick</span>
          </h1>
          <p className="text-gray-600 text-sm mt-2">
            Première utilisation : créez votre compte Directeur Général
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Votre nom complet
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Jean Kabila"
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>

          {error && (
            <div className="text-red-600 text-sm bg-red-50 border border-red-200 p-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-700 text-white py-3 rounded-xl font-semibold hover:bg-green-800 disabled:opacity-50 transition shadow-md"
          >
            {loading ? 'Création...' : 'Créer mon compte'}
          </button>
        </form>
      </div>
    </div>
  )
}