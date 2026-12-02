'use client'

import { useState } from 'react'

const CATEGORIES = [
  { value: 'MATERIEL', label: 'Matériel', icon: '🔧' },
  { value: 'MATERIAUX', label: 'Matériaux', icon: '🧱' },
  { value: 'MAINTENANCE', label: 'Maintenance', icon: '🛠️' },
  { value: 'TRANSPORT', label: 'Transport', icon: '🚚' },
  { value: 'SALAIRES', label: 'Salaires', icon: '👷' },
]

export default function DepensesPage() {
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('MATERIEL')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Nouveaux états pour le rapport journalier
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(amount),
          category,
          description,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setMessage({ type: 'error', text: data.error || 'Erreur' })
      } else {
        setMessage({ type: 'success', text: 'Dépense enregistrée ✅' })
        setAmount('')
        setDescription('')
      }
    } catch {
      setMessage({ type: 'error', text: 'Erreur réseau' })
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmitReport() {
    if (
      !confirm(
        'Soumettre le rapport journalier ? Vous ne pourrez plus modifier les données d\'aujourd\'hui.'
      )
    )
      return

    setSubmitting(true)
    try {
      const res = await fetch('/api/reports/submit', { method: 'POST' })
      const data = await res.json()

      if (!res.ok) {
        setMessage({ type: 'error', text: data.error })
      } else {
        setSubmitted(true)
        setMessage({
          type: 'success',
          text: 'Rapport journalier soumis ✅ Le DG peut maintenant le télécharger.',
        })
      }
    } catch {
      setMessage({ type: 'error', text: 'Erreur réseau' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-1 h-9 bg-orange-600 rounded"></span>
            💸 Saisir une dépense
          </h1>
          <p className="text-sm text-gray-500 mt-2 ml-3">
            Enregistrez chaque dépense effectuée par la briquetterie
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Montant (FC)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              min="0"
              step="0.01"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100 text-lg"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Catégorie
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setCategory(c.value)}
                  className={`px-3 py-3 rounded-xl border-2 text-sm font-semibold transition ${
                    category === c.value
                      ? 'border-orange-600 bg-orange-50 text-orange-700'
                      : 'border-gray-200 text-gray-600 hover:border-orange-300'
                  }`}
                >
                  <div className="text-xl mb-1">{c.icon}</div>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
              placeholder="Ex: Achat de 10 sacs de ciment"
            />
          </div>

          {message && (
            <div
              className={`p-4 rounded-xl border-2 font-medium ${
                message.type === 'success'
                  ? 'bg-green-50 border-green-300 text-green-800'
                  : 'bg-red-50 border-red-300 text-red-800'
              }`}
            >
              {message.text}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-600 text-white py-3 rounded-xl font-semibold hover:bg-orange-700 disabled:opacity-50 transition shadow-md"
          >
            {loading ? 'Enregistrement...' : '💾 Enregistrer la dépense'}
          </button>
        </form>

        {/* Bloc rapport journalier */}
        <div className="bg-gradient-to-r from-green-700 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
          <h2 className="text-lg font-bold mb-2">📤 Rapport journalier</h2>
          <p className="text-sm opacity-90 mb-4">
            Une fois votre travail terminé, soumettez le rapport pour que le DG
            puisse le consulter et le télécharger en PDF.
          </p>
          {submitted ? (
            <div className="bg-white/20 p-4 rounded-xl font-semibold text-center">
              ✅ Rapport soumis aujourd&apos;hui
            </div>
          ) : (
            <button
              onClick={handleSubmitReport}
              disabled={submitting}
              className="w-full bg-white text-green-700 px-6 py-3 rounded-xl font-bold hover:bg-gray-100 disabled:opacity-50 transition"
            >
              {submitting ? 'Envoi...' : '📤 Soumettre le rapport journalier'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}