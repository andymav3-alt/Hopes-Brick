import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

async function computeTotals() {
  const [purchases, uses] = await Promise.all([
    prisma.cementMovement.aggregate({ where: { type: 'IN' }, _sum: { quantity: true } }),
    prisma.cementMovement.aggregate({ where: { type: 'OUT' }, _sum: { quantity: true } }),
  ])
  return {
    purchased: purchases._sum.quantity || 0,
    used: uses._sum.quantity || 0,
  }
}

async function syncCementStock() {
  const { purchased, used } = await computeTotals()
  let cement = await prisma.cementStock.findFirst()
  if (!cement) {
    cement = await prisma.cementStock.create({ data: { purchased, used } })
  } else if (cement.purchased !== purchased || cement.used !== used) {
    cement = await prisma.cementStock.update({
      where: { id: cement.id },
      data: { purchased, used },
    })
  }
  return cement
}

export async function GET() {
  try {
    const cement = await syncCementStock()
    return NextResponse.json({ cement })
  } catch (error) {
    console.error('Erreur cement GET:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value
    const sessionCode = cookieStore.get('session_code')?.value

    if (role !== 'CHEF_CHANTIER' && role !== 'DIRECTEUR_GENERAL') {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
    }

    const body = await request.json()
    const { action, quantity } = body

    if (!action || !quantity || quantity <= 0) {
      return NextResponse.json({ error: 'Action et quantité valides requis' }, { status: 400 })
    }
    if (action !== 'PURCHASE' && action !== 'USE') {
      return NextResponse.json({ error: 'Action invalide (PURCHASE ou USE)' }, { status: 400 })
    }

    // Vérifier stock pour une utilisation
    if (action === 'USE') {
      const { purchased, used } = await computeTotals()
      const remaining = purchased - used
      if (remaining < quantity) {
        return NextResponse.json(
          { error: `Stock de ciment insuffisant. Restant : ${remaining}` },
          { status: 400 }
        )
      }
    }

    // Créer le mouvement historisé
    await prisma.cementMovement.create({
      data: {
        type: action === 'PURCHASE' ? 'IN' : 'OUT',
        quantity: parseInt(quantity),
        reason: action === 'PURCHASE' ? 'Achat de sacs' : 'Utilisation',
        createdBy: sessionCode,
      },
    })

    // Synchroniser CementStock
    const cement = await syncCementStock()

    return NextResponse.json({ success: true, cement })
  } catch (error) {
    console.error('Erreur cement POST:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}