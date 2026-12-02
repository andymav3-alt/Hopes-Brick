import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const debts = await prisma.debt.findMany({
      orderBy: { createdAt: 'desc' },
      include: { payments: true },
    })
    return NextResponse.json({ debts })
  } catch (error) {
    console.error('Erreur debts GET:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}