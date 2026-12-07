import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const ROLE_ROUTES: Record<string, string[]> = {
  '/entrees': ['DIRECTEUR_GENERAL'],
  '/depenses': ['GERANT'],
  '/stock': ['CHEF_CHANTIER',],
  '/dettes': ['DIRECTEUR_GENERAL', 'GERANT',], // tous peuvent voir, seul DG paie
  '/utilisateurs': ['DIRECTEUR_GENERAL'],
  '/rapports': ['DIRECTEUR_GENERAL'],
  '/recus': ['DIRECTEUR_GENERAL'],
  '/statistiques': ['DIRECTEUR_GENERAL', 'GERANT', 'CHEF_CHANTIER'],
}

// Routes publiques (pas besoin d'être connecté)
const PUBLIC_ROUTES = ['/login', '/setup']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Laisser passer les routes publiques et les assets
  if (PUBLIC_ROUTES.some((r) => pathname.startsWith(r))) {
    return NextResponse.next()
  }

  const sessionCode = request.cookies.get('session_code')?.value
  const userRole = request.cookies.get('user_role')?.value

  // Protection par rôle
  for (const [route, allowedRoles] of Object.entries(ROLE_ROUTES)) {
    if (pathname.startsWith(route)) {
      if (!sessionCode || !userRole) {
        return NextResponse.redirect(new URL('/login', request.url))
      }
      if (!allowedRoles.includes(userRole)) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}