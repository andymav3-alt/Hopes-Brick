import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET : vérifie si l'application est déjà initialisée
 * (au moins un utilisateur existe)
 */
export async function GET() {
  try {
    const count = await prisma.user.count()
    return NextResponse.json({ initialized: count > 0 })
  } catch (error) {
    console.error('Erreur setup GET:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

/**
 * POST : crée le premier Directeur Général
 * Bloqué si un utilisateur existe déjà.
 */
export async function POST(request: Request) {
  try {
    const count = await prisma.user.count()
    if (count > 0) {
      return NextResponse.json(
        { error: 'L\'application est déjà initialisée' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name } = body

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { error: 'Le nom est requis' },
        { status: 400 }
      )
    }

    // Génère un code unique pour le DG
    const random = Math.random().toString(36).substring(2, 6).toUpperCase()
    const code = `CODE-DG-${random}`

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        code,
        role: 'DIRECTEUR_GENERAL',
      },
    })

    return NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name, code: user.code, role: user.role },
    })
  } catch (error) {
    console.error('Erreur setup POST:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}