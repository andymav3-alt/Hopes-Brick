'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts'

type StatsResponse = {
  total: number
  count: number
  average: number
  monthly: { month: string; total: number; count: number }[]
  items: { date: string; amount: number; label: string }[]
}

type Product = { id: string; name: string }

const TYPES = [
  { value: 'expense', label: 'Dépenses', icon: '💸' },
  { value: 'sale', label: 'Ventes', icon: '💰' },
  { value: 'credit', label: 'Crédits', icon: '🏦' },
  { value: 'cement', label: 'Ciment', icon: '🧱' },
  { value: 'stock', label: 'Stock produits', icon: '📦' },
]

const EXPENSE_CATEGORIES = [
  { value: 'MATERIEL', label: 'Matériel' },
  { value: 'MATERIAUX', label: 'Matériaux' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
  { value: 'TRANSPORT', label: 'Transport' },
  { value: 'SALAIRES', label: 'Salaires' },
  { value: 'RATION_ALIMENTAIRE', label: 'Ration alimentaire' },
  { value: 'LOGISTIQUE', label: 'Logistique' },
]

const CEMENT_CATEGORIES = [
  { value: 'IN', label: 'Achats' },
  { value: 'OUT', label: 'Utilisations' },
]

const PERIODS = [
  { value: 'all', label: 'Depuis le début' },
  { value: 'year', label: 'Cette année' },
  { value: 'month', label: 'Ce mois-ci' },
  { value: 'custom', label: 'Personnalisé' },
]

function formatMonth(m: string): string {
  const [y, mo] = m.split('-')
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
  return `${months[parseInt(mo) - 1]} ${y.slice(2)}`
}

export default function StatistiquesPage() {
  const [type, setType] = useState('expense')
  const [category, setCategory] = useState('TRANSPORT')
  const [period, setPeriod] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [data, setData] = useState<StatsResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [chartType, setChartType] = useState<'line' | 'bar'>('line')

  // Charge les produits une fois
  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .catch(() => {})
  }, [])

  // Réinitialise la catégorie quand le type change
  useEffect(() => {
    if (type === 'expense') setCategory('TRANSPORT')
    else if (type === 'cement') setCategory('IN')
    else if (type === 'sale' || type === 'stock') setCategory(products[0]?.id || '')
    else setCategory('')
  }, [type, products])

  // Charge les stats
  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams({ type, category, period })
    if (period === 'custom') {
      if (from) params.set('from', from)
      if (to) params.set('to', to)
    }
    fetch(`/api/stats?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [type, category, period, from, to])

  const currentCategories = useMemo(() => {
    if (type === 'expense') return EXPENSE_CATEGORIES
    if (type === 'cement') return CEMENT_CATEGORIES
    if (type === 'sale' || type === 'stock') return products.map((p) => ({ value: p.id, label: p.name }))
    return []
  }, [type, products])

  const unit = type === 'cement' || type === 'stock' ? 'unités' : 'FC'
  const chartData = (data?.monthly || []).map((m) => ({ ...m, label: formatMonth(m.month) }))

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-1 h-9 bg-green-700 rounded"></span>
            📊 Statistiques
          </h1>
          <p className="text-sm text-gray-500 mt-2 ml-3">
            Suivez l&apos;évolution de chaque catégorie dans le temps
          </p>
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Type de donnée</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setType(t.value)}
                  className={`px-3 py-3 rounded-xl border-2 text-sm font-semibold transition ${
                    type === t.value
                      ? 'border-green-700 bg-green-50 text-green-700'
                      : 'border-gray-200 text-gray-600 hover:border-green-300'
                  }`}
                >
                  <div className="text-xl mb-1">{t.icon}</div>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {currentCategories.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Catégorie</label>
              <div className="flex flex-wrap gap-2">
                {currentCategories.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setCategory(c.value)}
                    className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold transition ${
                      category === c.value
                        ? 'border-orange-600 bg-orange-50 text-orange-700'
                        : 'border-gray-200 text-gray-600 hover:border-orange-300'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Période</label>
            <div className="flex flex-wrap gap-2">
              {PERIODS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPeriod(p.value)}
                  className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold transition ${
                    period === p.value
                      ? 'border-green-700 bg-green-50 text-green-700'
                      : 'border-gray-200 text-gray-600 hover:border-green-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            {period === 'custom' && (
              <div className="flex flex-col sm:flex-row gap-2 mt-3">
                <input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="px-4 py-2 border-2 border-gray-200 rounded-xl"
                />
                <span className="self-center text-gray-500">→</span>
                <input
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="px-4 py-2 border-2 border-gray-200 rounded-xl"
                />
              </div>
            )}
          </div>
        </div>

        {/* Résultats */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : data ? (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-300 rounded-2xl p-5">
                <p className="text-xs font-semibold text-green-800 uppercase">Total</p>
                <p className="text-3xl font-bold text-green-900 mt-1">
                  {data.total.toLocaleString()} {unit}
                </p>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-300 rounded-2xl p-5">
                <p className="text-xs font-semibold text-orange-800 uppercase">Opérations</p>
                <p className="text-3xl font-bold text-orange-900 mt-1">{data.count}</p>
              </div>
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-300 rounded-2xl p-5">
                <p className="text-xs font-semibold text-gray-700 uppercase">Moyenne</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {data.average.toLocaleString(undefined, { maximumFractionDigits: 1 })} {unit}
                </p>
              </div>
            </div>

            {/* Graphique */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-700 flex items-center gap-2">
                  <span className="w-1 h-6 bg-orange-600 rounded"></span>
                  Évolution mensuelle
                </h2>
                <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                  <button
                    onClick={() => setChartType('line')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold ${
                      chartType === 'line' ? 'bg-white shadow text-green-700' : 'text-gray-600'
                    }`}
                  >
                    📈 Courbe
                  </button>
                  <button
                    onClick={() => setChartType('bar')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold ${
                      chartType === 'bar' ? 'bg-white shadow text-green-700' : 'text-gray-600'
                    }`}
                  >
                    📊 Barres
                  </button>
                </div>
              </div>

              {chartData.length === 0 ? (
                <p className="text-sm text-gray-400 italic text-center py-12">
                  Aucune donnée sur cette période
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  {chartType === 'line' ? (
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        formatter={(v) => [`${Number(v ?? 0).toLocaleString()} ${unit}`, 'Total']}
                        contentStyle={{ borderRadius: 12, border: '1px solid #e5e7eb' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="total"
                        stroke="#15803d"
                        strokeWidth={3}
                        dot={{ fill: '#ea580c', r: 5 }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  ) : (
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                       formatter={(v) => [`${Number(v ?? 0).toLocaleString()} ${unit}`, 'Total']}
                        contentStyle={{ borderRadius: 12, border: '1px solid #e5e7eb' }}
                      />
                      <Bar dataKey="total" fill="#15803d" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              )}
            </div>

            {/* Détail mois par mois */}
            {data.monthly.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-green-700 rounded"></span>
                  Détail par mois
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b-2 border-gray-200">
                        <th className="text-left py-2 font-semibold text-gray-700">Mois</th>
                        <th className="text-right py-2 font-semibold text-gray-700">Opérations</th>
                        <th className="text-right py-2 font-semibold text-gray-700">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.monthly.map((m) => (
                        <tr key={m.month} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-2 text-gray-800">{formatMonth(m.month)}</td>
                          <td className="py-2 text-right text-gray-600">{m.count}</td>
                          <td className="py-2 text-right font-semibold text-gray-800">
                            {m.total.toLocaleString()} {unit}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Dernières opérations */}
            {data.items.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-orange-600 rounded"></span>
                  Dernières opérations
                </h2>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {data.items.map((item, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-center p-3 border-2 border-gray-100 rounded-xl hover:bg-gray-50"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-800">{item.label}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(item.date).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <span className="font-bold text-gray-800">
                        {item.amount.toLocaleString()} {unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  )
}