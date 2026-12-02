'use client'

import { useEffect, useState } from 'react'

type Product = {
  id: string
  name: string
  stock: number
}

export default function EntreesPage() {
  const [type, setType] = useState<'VENTE' | 'CREDIT'>('VENTE')
  const [amount, setAmount] = useState('')
  const [productId, setProductId] = useState('')
  const [quantity, setQuantity] = useState('')
  const [source, setSource] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products || [])
        if (data.products?.length > 0) setProductId(data.products[0].id)
      })
      .catch(console.error)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const res = await fetch('/api/entrees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          amount: parseFloat(amount),
          productId: type === 'VENTE' ? productId : undefined,
          quantity: type === 'VENTE' ? parseInt(quantity) : undefined,
          source: type === 'CREDIT' ? source : undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setMessage({ type: 'error', text: data.error })
      } else {
        setMessage({
          type: 'success',
          text: type === 'VENTE' ? 'Vente enregistrée ✅' : 'Crédit enregistré et dette créée ✅',
        })
        setAmount('')
        setQuantity('')
        setSource('')
      }
    } catch {
      setMessage({ type: 'error', text: 'Erreur réseau' })
    } finally {
      setLoading(false)
    }
  }

  const selectedProduct = products.find((p) => p.id === productId)

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-1 h-9 bg-green-700 rounded"></span>
            💰 Saisir une entrée financière
          </h1>
          <p className="text-sm text-gray-500 mt-2 ml-3">
            Enregistrez une vente ou un crédit obtenu
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-5">
          {/* Choix du type */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setType('VENTE')}
              className={`py-4 rounded-xl border-2 font-semibold transition ${
                type === 'VENTE'
                  ? 'border-green-700 bg-green-50 text-green-700'
                  : 'border-gray-200 text-gray-600 hover:border-green-300'
              }`}
            >
              <div className="text-2xl mb-1">🛒</div>
              Vente
            </button>
            <button
              type="button"
              onClick={() => setType('CREDIT')}
              className={`py-4 rounded-xl border-2 font-semibold transition ${
                type === 'CREDIT'
                  ? 'border-orange-600 bg-orange-50 text-orange-700'
                  : 'border-gray-200 text-gray-600 hover:border-orange-300'
              }`}
            >
              <div className="text-2xl mb-1">🏦</div>
              Crédit
            </button>
          </div>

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
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 text-lg"
              placeholder="0"
            />
          </div>

          {type === 'VENTE' && (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Produit vendu
                </label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                >
                  {products.length === 0 && <option value="">Aucun produit disponible</option>}
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (stock: {p.stock})
                    </option>
                  ))}
                </select>
                {selectedProduct && (
                  <p className="text-xs text-gray-500 mt-1 font-medium">
                    Stock disponible : <strong className="text-green-700">{selectedProduct.stock}</strong>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Quantité vendue
                </label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                  min="1"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 text-lg"
                  placeholder="1"
                />
              </div>
            </>
          )}

          {type === 'CREDIT' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Source du crédit
              </label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                placeholder="Ex: Banque Rawbank, Tiers M. Kabila"
              />
            </div>
          )}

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
            className={`w-full text-white py-3 rounded-xl font-semibold disabled:opacity-50 transition shadow-md ${
              type === 'VENTE' ? 'bg-green-700 hover:bg-green-800' : 'bg-orange-600 hover:bg-orange-700'
            }`}
          >
            {loading ? 'Enregistrement...' : type === 'VENTE' ? '💾 Enregistrer la vente' : '💾 Enregistrer le crédit'}
          </button>
        </form>
      </div>
    </div>
  )
}