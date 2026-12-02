import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const sessionCode = cookieStore.get('session_code')?.value

    if (!sessionCode) {
      return NextResponse.json({ error: 'Non connecté' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { code: sessionCode },
    })

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 })
    }

    return NextResponse.json({
      id: user.id,
      name: user.name,
      role: user.role,
    })
  } catch (error) {
    console.error('Erreur me:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}