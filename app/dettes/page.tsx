'use client'

import { useEffect, useState } from 'react'

type Debt = {
  id: string
  initialAmount: number
  remaining: number
  source: string
  createdAt: string
}

export default function DettesPage() {
  const [debts, setDebts] = useState<Debt[]>([])
  const [loading, setLoading] = useState(true)
  const [payingId, setPayingId] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [isDG, setIsDG] = useState(false)

  async function loadDebts() {
    try {
      const res = await fetch('/api/debts')
      const data = await res.json()
      setDebts(data.debts || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setIsDG(d.role === 'DIRECTEUR_GENERAL'))
      .catch(() => {})
    loadDebts()
  }, [])

  async function handlePay(e: React.FormEvent, debtId: string) {
    e.preventDefault()
    setMessage(null)
    try {
      const res = await fetch(`/api/debts/${debtId}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: parseFloat(amount) }),
      })
      const data = await res.json()
      if (!res.ok) setMessage({ type: 'error', text: data.error })
      else {
        setMessage({ type: 'success', text: 'Paiement enregistré ✅' })
        setPayingId(null)
        setAmount('')
        loadDebts()
      }
    } catch {
      setMessage({ type: 'error', text: 'Erreur réseau' })
    }
  }

  const total = debts.reduce((s, d) => s + d.remaining, 0)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-1 h-9 bg-orange-600 rounded"></span>
            💳 Dettes
          </h1>
          <div className="bg-orange-50 border-2 border-orange-300 px-4 py-2 rounded-xl">
            <p className="text-xs text-orange-700 font-semibold uppercase">Total restant</p>
            <p className="text-2xl font-bold text-orange-700">{total.toLocaleString()} FC</p>
          </div>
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

        {debts.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="text-5xl mb-3">🎉</div>
            <p className="text-gray-500 font-medium">Aucune dette</p>
          </div>
        ) : (
          <div className="space-y-3">
            {debts.map((debt) => {
              const isPaid = debt.remaining <= 0
              return (
                <div
                  key={debt.id}
                  className={`bg-white rounded-2xl shadow-sm border-2 p-5 ${
                    isPaid ? 'border-green-200 opacity-70' : 'border-orange-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 text-lg">{debt.source}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(debt.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                      <div className="mt-3 space-y-1 text-sm">
                        <p className="text-gray-600">
                          Montant initial :{' '}
                          <strong>{debt.initialAmount.toLocaleString()} FC</strong>
                        </p>
                        <p className="text-gray-600">
                          Restant :{' '}
                          <strong className={isPaid ? 'text-green-600' : 'text-orange-600'}>
                            {debt.remaining.toLocaleString()} FC
                          </strong>
                        </p>
                      </div>
                    </div>
                    {isPaid ? (
                      <span className="text-sm text-green-600 font-bold bg-green-50 px-3 py-1.5 rounded-lg h-fit">
                        ✅ Payée
                      </span>
                    ) : (
                      isDG && (
                        <button
                          onClick={() => setPayingId(payingId === debt.id ? null : debt.id)}
                          className="bg-orange-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-orange-700 transition shadow-md h-fit"
                        >
                          💰 Payer
                        </button>
                      )
                    )}
                  </div>

                  {payingId === debt.id && !isPaid && (
                    <form
                      onSubmit={(e) => handlePay(e, debt.id)}
                      className="mt-4 pt-4 border-t-2 border-orange-200 flex flex-col sm:flex-row gap-2"
                    >
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder={`Max: ${debt.remaining}`}
                        min="1"
                        max={debt.remaining}
                        required
                        className="flex-1 px-4 py-2.5 border-2 border-orange-200 rounded-xl focus:outline-none focus:border-orange-600"
                      />
                      <button
                        type="submit"
                        className="bg-green-700 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-green-800 transition shadow-md"
                      >
                        Confirmer
                      </button>
                    </form>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}