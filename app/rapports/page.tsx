'use client'

import { useEffect, useState } from 'react'

type Report = {
  id: string
  dayKey: string
  role: string
  userName: string
  createdAt: string
}

const ROLE_LABELS: Record<string, string> = {
  GERANT: 'Gérant',
  CHEF_CHANTIER: 'Chef de chantier',
}

const ROLE_COLORS: Record<string, string> = {
  GERANT: 'bg-orange-100 text-orange-800 border-orange-300',
  CHEF_CHANTIER: 'bg-green-100 text-green-800 border-green-300',
}

export default function RapportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/reports')
      .then((r) => r.json())
      .then((d) => setReports(d.reports || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // Groupe par jour
  const grouped: Record<string, Report[]> = {}
  for (const r of reports) {
    if (!grouped[r.dayKey]) grouped[r.dayKey] = []
    grouped[r.dayKey].push(r)
  }
  const days = Object.keys(grouped).sort().reverse()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-1 h-9 bg-green-700 rounded"></span>
            📄 Rapports journaliers
          </h1>
          <p className="text-sm text-gray-500 mt-2 ml-3">
            Téléchargez les rapports soumis par le gérant et le chef de chantier
          </p>
        </div>

        {days.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="text-5xl mb-3">📭</div>
            <p className="text-gray-500 font-medium">Aucun rapport soumis pour l&apos;instant</p>
          </div>
        ) : (
          <div className="space-y-4">
            {days.map((day) => (
              <div key={day} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
                <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="w-1 h-5 bg-orange-600 rounded"></span>
                  📅 {new Date(day).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {grouped[day].map((r) => (
                    <div
                      key={r.id}
                      className={`border-2 rounded-xl p-4 flex justify-between items-center ${ROLE_COLORS[r.role]}`}
                    >
                      <div>
                        <p className="font-bold">{ROLE_LABELS[r.role] || r.role}</p>
                        <p className="text-xs opacity-80">Soumis par {r.userName}</p>
                        <p className="text-xs opacity-60 mt-1">
                          {new Date(r.createdAt).toLocaleTimeString('fr-FR')}
                        </p>
                      </div>
                      <a
                        href={`/api/reports/${r.id}/pdf`}
                        className="bg-white text-gray-800 px-4 py-2 rounded-xl font-semibold text-sm hover:bg-gray-100 shadow"
                      >
                        ⬇️ PDF
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}