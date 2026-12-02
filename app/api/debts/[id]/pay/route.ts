import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value

    if (role !== 'DIRECTEUR_GENERAL') {
      return NextResponse.json(
        { error: 'Seul le Directeur Général peut payer les dettes' },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const { amount } = body

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Montant invalide' },
        { status: 400 }
      )
    }

    const debt = await prisma.debt.findUnique({ where: { id } })
    if (!debt) {
      return NextResponse.json(
        { error: 'Dette introuvable' },
        { status: 404 }
      )
    }

    if (amount > debt.remaining) {
      return NextResponse.json(
        { error: `Montant supérieur à la dette restante (${debt.remaining} FC)` },
        { status: 400 }
      )
    }

    // Transaction : enregistrer le paiement + réduire la dette
    const [payment] = await prisma.$transaction([
      prisma.debtPayment.create({
        data: { amount, debtId: id },
      }),
      prisma.debt.update({
        where: { id },
        data: {
          remaining:
            amount === debt.remaining
              ? 0
              : { decrement: amount },
        },
      }),
    ])

    return NextResponse.json({ success: true, payment })
  } catch (error) {
    console.error('Erreur pay debt:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}