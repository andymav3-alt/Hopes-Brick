import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { code } = body

    if (!code || typeof code !== 'string') {
      return NextResponse.json(
        { error: 'Le code est requis' },
        { status: 400 }
      )
    }

    // Cherche l'utilisateur par son code
    const user = await prisma.user.findUnique({
      where: { code: code.trim() },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Code invalide' },
        { status: 401 }
      )
    }

    // Crée la réponse avec les cookies de session
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
      },
    })

    // Cookies httpOnly pour la session
    response.cookies.set('session_code', user.code, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 jours
      path: '/',
    })

    response.cookies.set('user_role', user.role, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Erreur login:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}