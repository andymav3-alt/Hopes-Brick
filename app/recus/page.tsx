'use client'

import { useEffect, useState } from 'react'

type Receipt = {
  id: string
  amount: number
  category: string
  description: string
  date: string
  receiptName: string | null
  signedUrl: string | null
}

const CATEGORY_LABELS: Record<string, string> = {
  MATERIEL: 'Matériel',
  MATERIAUX: 'Matériaux',
  MAINTENANCE: 'Maintenance',
  TRANSPORT: 'Transport',
  SALAIRES: 'Salaires',
  RATION_ALIMENTAIRE: 'Ration alimentaire',
  LOGISTIQUE: 'Logistique',
}

export default function RecusPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [selected, setSelected] = useState<Receipt | null>(null)

  async function load(p: number) {
    setLoading(true)
    try {
      const res = await fetch(`/api/receipts?page=${p}`)
      const data = await res.json()
      setReceipts(data.receipts || [])
      setTotalPages(data.totalPages || 1)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(page)
  }, [page])

  if (loading && receipts.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-1 h-9 bg-green-700 rounded"></span>
            🧾 Justificatifs d&apos;achats
          </h1>
          <p className="text-sm text-gray-500 mt-2 ml-3">
            Toutes les factures jointes aux dépenses
          </p>
        </div>

        {receipts.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="text-5xl mb-3">📭</div>
            <p className="text-gray-500 font-medium">Aucun justificatif pour l&apos;instant</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {receipts.map((r) => (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden card-hover"
                >
                  <div
                    className="aspect-video bg-gray-100 cursor-pointer overflow-hidden"
                    onClick={() => setSelected(r)}
                  >
                    {r.signedUrl ? (
                      <img
                        src={r.signedUrl}
                        alt={r.receiptName || 'Justificatif'}
                        className="w-full h-full object-cover hover:scale-105 transition"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        Image indisponible
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="font-bold text-gray-800">
                      {r.amount.toLocaleString()} FC
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {CATEGORY_LABELS[r.category] || r.category}
                    </p>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                      {r.description}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(r.date).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-4">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-white border-2 border-gray-200 rounded-xl font-semibold text-gray-700 disabled:opacity-50 hover:border-green-600"
                >
                  ← Précédent
                </button>
                <span className="px-4 py-2 text-gray-600 font-medium">
                  Page {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 bg-white border-2 border-gray-200 rounded-xl font-semibold text-gray-700 disabled:opacity-50 hover:border-green-600"
                >
                  Suivant →
                </button>
              </div>
            )}
          </>
        )}

        {selected && (
          <div
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setSelected(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b flex justify-between items-start gap-4">
                <div>
                  <p className="font-bold text-gray-800">
                    {selected.amount.toLocaleString()} FC — {CATEGORY_LABELS[selected.category]}
                  </p>
                  <p className="text-sm text-gray-500">{selected.description}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(selected.date).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="text-gray-500 hover:text-gray-800 text-2xl font-bold px-2"
                >
                  ×
                </button>
              </div>
              <div className="p-4">
                {selected.signedUrl && (
                  <img
                    src={selected.signedUrl}
                    alt="Justificatif"
                    className="w-full h-auto rounded-lg"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}