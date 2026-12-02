import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

const ROLE_PREFIX = {
  DIRECTEUR_GENERAL: 'DG',
  GERANT: 'GER',
  CHEF_CHANTIER: 'CDC',
} as const

function generateCode(role: keyof typeof ROLE_PREFIX): string {
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `CODE-${ROLE_PREFIX[role]}-${random}`
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value

    if (role !== 'DIRECTEUR_GENERAL') {
      return NextResponse.json(
        { error: 'Seul le Directeur Général peut créer des utilisateurs' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name, role: newRole } = body

    if (!name || !newRole) {
      return NextResponse.json(
        { error: 'Nom et rôle requis' },
        { status: 400 }
      )
    }

    if (!(newRole in ROLE_PREFIX)) {
      return NextResponse.json(
        { error: 'Rôle invalide' },
        { status: 400 }
      )
    }

    // Génère un code unique
    let code = generateCode(newRole)
    let attempts = 0
    while (attempts < 10) {
      const existing = await prisma.user.findUnique({ where: { code } })
      if (!existing) break
      code = generateCode(newRole)
      attempts++
    }

    const user = await prisma.user.create({
      data: { name: name.trim(), code, role: newRole },
    })

    return NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name, code: user.code, role: user.role },
    })
  } catch (error) {
    console.error('Erreur users POST:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value

    if (role !== 'DIRECTEUR_GENERAL') {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
    }

    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ users })
  } catch (error) {
    console.error('Erreur users GET:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}