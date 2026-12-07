'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

type User = {
  name: string
  role: string
}

const ROLE_LINKS: Record<string, { href: string; label: string; icon: string }[]> = {
  DIRECTEUR_GENERAL: [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/statistiques', label: 'Statistiques', icon: '📈' },  // 👈
  { href: '/entrees', label: 'Entrées', icon: '💰' },
  { href: '/dettes', label: 'Dettes', icon: '💳' },
  { href: '/recus', label: 'Justificatifs', icon: '🧾' },
  { href: '/rapports', label: 'Rapports', icon: '📄' },
  { href: '/utilisateurs', label: 'Utilisateurs', icon: '👤' },
  { href: '/stock', label: 'Stock', icon: '📦' },
],
GERANT: [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/statistiques', label: 'Statistiques', icon: '📈' },
  { href: '/dettes', label: 'Dettes', icon: '💳' },
  { href: '/depenses', label: 'Dépenses', icon: '💸' },
  { href: '/recus', label: 'Justificatifs', icon: '🧾' },
],
CHEF_CHANTIER: [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/statistiques', label: 'Statistiques', icon: '📈' },  // 👈
  { href: '/stock', label: 'Stock', icon: '📦' },
],
}

const ROLE_LABELS: Record<string, string> = {
  DIRECTEUR_GENERAL: 'Directeur Général',
  GERANT: 'Gérant',
  CHEF_CHANTIER: 'Chef de chantier',
}

export function Navbar() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUser(d))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [pathname])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  if (pathname === '/login' || pathname === '/setup') return null
  if (loading || !user) return null

  const links = ROLE_LINKS[user.role] || []

  return (
    <nav className="bg-white shadow-md border-b-4 border-green-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/dashboard"
            className="flex items-center gap-2 font-bold text-xl"
          >
            <span className="text-2xl">🧱</span>
            <span className="text-green-700">Hopes</span>
            <span className="text-orange-600">Brick</span>
          </Link>

          {/* Liens desktop */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => {
              const active = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                    active
                      ? 'bg-green-700 text-white shadow'
                      : 'text-gray-600 hover:bg-green-50 hover:text-green-700'
                  }`}
                >
                  {link.icon} {link.label}
                </Link>
              )
            })}
          </div>

          {/* Profil desktop */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-bold text-gray-800">{user.name}</p>
              <p className="text-xs font-medium text-orange-600">
                {ROLE_LABELS[user.role] || user.role}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 px-3 py-1.5 rounded-lg transition"
            >
              Déconnexion
            </button>
          </div>

          {/* Hamburger mobile */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-green-700 hover:bg-green-50"
            aria-label="Menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Menu mobile */}
        {mobileOpen && (
          <div className="md:hidden pb-4 border-t-2 border-orange-200 pt-3 mt-1">
            <div className="px-2 pb-3 mb-2 border-b border-gray-200">
              <p className="text-sm font-bold text-gray-800">{user.name}</p>
              <p className="text-xs font-medium text-orange-600">
                {ROLE_LABELS[user.role] || user.role}
              </p>
            </div>
            <div className="space-y-1">
              {links.map((link) => {
                const active = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`block px-3 py-2.5 rounded-lg text-sm font-semibold ${
                      active
                        ? 'bg-green-700 text-white'
                        : 'text-gray-700 hover:bg-green-50'
                    }`}
                  >
                    {link.icon} {link.label}
                  </Link>
                )
              })}
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700"
              >
                🚪 Déconnexion
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}