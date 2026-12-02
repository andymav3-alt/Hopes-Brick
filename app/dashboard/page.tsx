'use client'

import { useEffect, useState } from 'react'
import { StatCard } from '@/components/dashboard/StatCard'
import { subscribeToChanges } from '@/lib/realtime'

type DashboardData = {
  rentabilite: {
    totalEntrees: number
    totalDepenses: number
    resultat: number
    statut: 'BENEFICE' | 'PERTE'
  }
  entrees: { totalVentes: number; totalCredits: number }
  depenses: { total: number; parCategorie: Record<string, number> }
  stock: {
    produits: { id: string; name: string; stock: number }[]
    ciment: { achetes: number; utilises: number; restant: number }
  }
  dettes: { total: number; nombre: number }
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  async function fetchData() {
    try {
      const res = await fetch('/api/dashboard')
      if (res.ok) {
        const json = await res.json()
        setData(json)
        setLastUpdate(new Date())
      }
    } catch (err) {
      console.error('Erreur fetch dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const unsubscribe = subscribeToChanges(() => {
      fetchData()
    })
    return () => unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Chargement du tableau de bord...</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-500 font-semibold">Impossible de charger les données.</p>
      </div>
    )
  }

  const { rentabilite, entrees, depenses, stock, dettes } = data

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
              📊 Tableau de bord
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Dernière mise à jour : {lastUpdate.toLocaleTimeString()}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-green-100 px-3 py-1.5 rounded-full w-fit">
            <span className="w-2.5 h-2.5 rounded-full bg-green-600 animate-pulse-green" />
            <span className="text-sm font-semibold text-green-800">Temps réel</span>
          </div>
        </div>

        {/* Rentabilité */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-green-700 rounded"></span>
            Rentabilité globale
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard
              title="Total Entrées"
              value={`${rentabilite.totalEntrees.toLocaleString()} FC`}
              icon="💰"
              color="green"
            />
            <StatCard
              title="Total Dépenses"
              value={`${rentabilite.totalDepenses.toLocaleString()} FC`}
              icon="💸"
              color="orange"
            />
            <StatCard
              title="Résultat"
              value={`${rentabilite.resultat.toLocaleString()} FC`}
              subtitle={rentabilite.statut}
              icon={rentabilite.statut === 'BENEFICE' ? '✅' : '⚠️'}
              color={rentabilite.statut === 'BENEFICE' ? 'green' : 'red'}
            />
          </div>
        </div>

        {/* Entrées & Dépenses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-green-700 rounded"></span>
              💰 Entrées
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-gray-700 font-medium">Ventes</span>
                <span className="font-bold text-green-700">
                  {entrees.totalVentes.toLocaleString()} FC
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                <span className="text-gray-700 font-medium">Crédits</span>
                <span className="font-bold text-orange-700">
                  {entrees.totalCredits.toLocaleString()} FC
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-orange-600 rounded"></span>
              💸 Dépenses par catégorie
            </h2>
            {Object.keys(depenses.parCategorie).length === 0 ? (
              <p className="text-sm text-gray-400 italic">Aucune dépense</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(depenses.parCategorie).map(([cat, amount]) => (
                  <div key={cat} className="flex justify-between p-2 hover:bg-orange-50 rounded">
                    <span className="text-gray-600 capitalize font-medium">
                      {cat.toLowerCase()}
                    </span>
                    <span className="font-bold text-gray-800">
                      {amount.toLocaleString()} FC
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stock */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-green-700 rounded"></span>
            📦 Stock des produits
          </h2>
          {stock.produits.length === 0 ? (
            <p className="text-sm text-gray-400 italic">Aucun produit enregistré</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {stock.produits.map((p) => (
                <div
                  key={p.id}
                  className="border-2 border-green-200 rounded-xl p-4 text-center hover:bg-green-50 card-hover cursor-pointer"
                >
                  <p className="text-sm font-semibold text-gray-700">{p.name}</p>
                  <p className="text-3xl font-bold text-green-700 mt-1">{p.stock}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 pt-4 border-t-2 border-orange-200">
            <h3 className="text-md font-bold text-gray-700 mb-3 flex items-center gap-2">
              🧱 Ciment
            </h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 font-semibold uppercase">Achetés</p>
                <p className="text-2xl font-bold text-gray-800">{stock.ciment.achetes}</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <p className="text-xs text-gray-500 font-semibold uppercase">Utilisés</p>
                <p className="text-2xl font-bold text-orange-600">{stock.ciment.utilises}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-xs text-gray-500 font-semibold uppercase">Restants</p>
                <p className="text-2xl font-bold text-green-700">{stock.ciment.restant}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dettes */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-orange-600 rounded"></span>
            💳 Dettes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StatCard
              title="Total dettes"
              value={`${dettes.total.toLocaleString()} FC`}
              icon="💳"
              color="orange"
            />
            <StatCard
              title="Dettes en cours"
              value={dettes.nombre}
              icon="⏳"
              color="orange"
            />
          </div>
        </div>
      </div>
    </div>
  )
}