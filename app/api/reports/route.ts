import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value

    if (role !== 'DIRECTEUR_GENERAL') {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
    }

    const reports = await prisma.dailyReport.findMany({
      orderBy: { date: 'desc' },
    })

    return NextResponse.json({ reports })
  } catch (error) {
    console.error('Erreur reports GET:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}