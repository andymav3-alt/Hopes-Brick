'use client'

import { useEffect, useState } from 'react'

type Product = { id: string; name: string; stock: number }
type Cement = { purchased: number; used: number }

export default function StockPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [cement, setCement] = useState<Cement>({ purchased: 0, used: 0 })
  const [loading, setLoading] = useState(true)

  const [newName, setNewName] = useState('')
  const [newStock, setNewStock] = useState('')

  const [selectedProduct, setSelectedProduct] = useState<string>('')
  const [movementType, setMovementType] = useState<'IN' | 'OUT'>('IN')
  const [movementQty, setMovementQty] = useState('')
  const [movementReason, setMovementReason] = useState('')

  const [cementAction, setCementAction] = useState<'PURCHASE' | 'USE'>('PURCHASE')
  const [cementQty, setCementQty] = useState('')

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // ==== NOUVEAU : états pour le rapport journalier ====
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function loadData() {
    setLoading(true)
    try {
      const [prodRes, cementRes] = await Promise.all([
        fetch('/api/stock/products'),
        fetch('/api/stock/cement'),
      ])
      const prodData = await prodRes.json()
      const cementData = await cementRes.json()
      setProducts(prodData.products || [])
      if (prodData.products?.length > 0 && !selectedProduct) setSelectedProduct(prodData.products[0].id)
      setCement(cementData.cement || { purchased: 0, used: 0 })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function showMessage(type: 'success' | 'error', text: string) {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 4000)
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await fetch('/api/stock/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, stock: parseInt(newStock) || 0 }),
      })
      const data = await res.json()
      if (!res.ok) showMessage('error', data.error)
      else {
        showMessage('success', 'Produit créé ✅')
        setNewName('')
        setNewStock('')
        loadData()
      }
    } catch {
      showMessage('error', 'Erreur réseau')
    }
  }

  async function handleMovement(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedProduct) return
    try {
      const res = await fetch(`/api/stock/products/${selectedProduct}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: movementType,
          quantity: parseInt(movementQty),
          reason: movementReason,
        }),
      })
      const data = await res.json()
      if (!res.ok) showMessage('error', data.error)
      else {
        showMessage('success', 'Mouvement enregistré ✅')
        setMovementQty('')
        setMovementReason('')
        loadData()
      }
    } catch {
      showMessage('error', 'Erreur réseau')
    }
  }

  async function handleCement(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await fetch('/api/stock/cement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: cementAction, quantity: parseInt(cementQty) }),
      })
      const data = await res.json()
      if (!res.ok) showMessage('error', data.error)
      else {
        showMessage('success', 'Stock de ciment mis à jour ✅')
        setCementQty('')
        loadData()
      }
    } catch {
      showMessage('error', 'Erreur réseau')
    }
  }

  // ==== NOUVEAU : soumettre le rapport journalier ====
  async function handleSubmitReport() {
    if (!confirm("Soumettre le rapport journalier ? Vous ne pourrez plus modifier les données d'aujourd'hui.")) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/reports/submit', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        showMessage('error', data.error)
      } else {
        setSubmitted(true)
        showMessage('success', 'Rapport journalier soumis ✅ Le DG peut maintenant le télécharger.')
      }
    } catch {
      showMessage('error', 'Erreur réseau')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  const cementRemaining = cement.purchased - cement.used

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-1 h-9 bg-green-700 rounded"></span>
            📦 Gestion du stock
          </h1>
          <p className="text-sm text-gray-500 mt-2 ml-3">
            Gérez les produits et le ciment de la briquetterie
          </p>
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

        {/* Liste produits */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-green-700 rounded"></span>
            Produits existants
          </h2>
          {products.length === 0 ? (
            <p className="text-sm text-gray-400 italic">Aucun produit</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {products.map((p) => (
                <div key={p.id} className="border-2 border-green-200 rounded-xl p-4 text-center hover:bg-green-50 card-hover">
                  <p className="text-sm font-semibold text-gray-700">{p.name}</p>
                  <p className="text-3xl font-bold text-green-700 mt-1">{p.stock}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Créer produit */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-green-700 rounded"></span>
            ➕ Ajouter un produit
          </h2>
          <form onSubmit={handleCreateProduct} className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              placeholder="Nom du produit"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
            <input
              type="number"
              placeholder="Stock initial"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              min="0"
              className="w-full md:w-40 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
            <button
              type="submit"
              className="bg-green-700 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-800 transition shadow-md"
            >
              Créer
            </button>
          </form>
        </div>

        {/* Mouvement stock */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-orange-600 rounded"></span>
            🔄 Entrée / Sortie de stock
          </h2>
          <form onSubmit={handleMovement} className="space-y-3">
            <div className="flex flex-col md:flex-row gap-3">
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (stock: {p.stock})
                  </option>
                ))}
              </select>
              <select
                value={movementType}
                onChange={(e) => setMovementType(e.target.value as 'IN' | 'OUT')}
                className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100 font-semibold"
              >
                <option value="IN">⬆️ Entrée</option>
                <option value="OUT">⬇️ Sortie</option>
              </select>
              <input
                type="number"
                placeholder="Quantité"
                value={movementQty}
                onChange={(e) => setMovementQty(e.target.value)}
                required
                min="1"
                className="w-full md:w-32 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
              />
            </div>
            <input
              type="text"
              placeholder="Raison (ex: production, casse...)"
              value={movementReason}
              onChange={(e) => setMovementReason(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
            />
            <button
              type="submit"
              className="bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-700 transition shadow-md"
            >
              Enregistrer le mouvement
            </button>
          </form>
        </div>

        {/* Ciment */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-orange-600 rounded"></span>
            🧱 Gestion du ciment
          </h2>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="p-3 bg-gray-50 rounded-xl text-center">
              <p className="text-xs text-gray-500 font-semibold uppercase">Achetés</p>
              <p className="text-2xl font-bold text-gray-800">{cement.purchased}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-xl text-center">
              <p className="text-xs text-gray-500 font-semibold uppercase">Utilisés</p>
              <p className="text-2xl font-bold text-orange-600">{cement.used}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-xl text-center">
              <p className="text-xs text-gray-500 font-semibold uppercase">Restants</p>
              <p className="text-2xl font-bold text-green-700">{cementRemaining}</p>
            </div>
          </div>

          <form onSubmit={handleCement} className="flex flex-col md:flex-row gap-3">
            <select
              value={cementAction}
              onChange={(e) => setCementAction(e.target.value as 'PURCHASE' | 'USE')}
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100 font-semibold"
            >
              <option value="PURCHASE">🛒 Achat de sacs</option>
              <option value="USE">🔨 Utilisation de sacs</option>
            </select>
            <input
              type="number"
              placeholder="Nombre de sacs"
              value={cementQty}
              onChange={(e) => setCementQty(e.target.value)}
              required
              min="1"
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
            />
            <button
              type="submit"
              className="bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-700 transition shadow-md"
            >
              Enregistrer
            </button>
          </form>
        </div>

        {/* ==== NOUVEAU : bloc Rapport journalier ==== */}
        <div className="bg-gradient-to-r from-green-700 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
          <h2 className="text-lg font-bold mb-2">📤 Rapport journalier</h2>
          <p className="text-sm opacity-90 mb-4">
            Une fois votre travail terminé, soumettez le rapport pour que le DG puisse le consulter et le télécharger en PDF.
          </p>
          {submitted ? (
            <div className="bg-white/20 p-4 rounded-xl font-semibold">
              ✅ Rapport soumis aujourd&apos;hui
            </div>
          ) : (
            <button
              onClick={handleSubmitReport}
              disabled={submitting}
              className="bg-white text-green-700 px-6 py-3 rounded-xl font-bold hover:bg-gray-100 disabled:opacity-50 transition shadow-md"
            >
              {submitting ? 'Envoi...' : '📤 Soumettre le rapport journalier'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}