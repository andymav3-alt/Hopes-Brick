import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value
    const sessionCode = cookieStore.get('session_code')?.value

    if (role !== 'GERANT') {
      return NextResponse.json(
        { error: 'Seul le gérant peut saisir des dépenses' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { amount, category, description } = body

    if (!amount || !category || !description) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      )
    }

    const expense = await prisma.expense.create({
      data: {
        amount: parseFloat(amount),
        category,
        description,
        createdBy: sessionCode || 'unknown',
      },
    })

    return NextResponse.json({ success: true, expense })
  } catch (error) {
    console.error('Erreur expense:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}