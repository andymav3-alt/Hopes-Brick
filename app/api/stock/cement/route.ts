import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    let cement = await prisma.cementStock.findFirst()
    if (!cement) {
      // Créer l'enregistrement initial si inexistant
      cement = await prisma.cementStock.create({
        data: { purchased: 0, used: 0 },
      })
    }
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

    if (role !== 'CHEF_CHANTIER' && role !== 'DIRECTEUR_GENERAL') {
      return NextResponse.json(
        { error: 'Accès non autorisé' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { action, quantity } = body

    if (!action || !quantity || quantity <= 0) {
      return NextResponse.json(
        { error: 'Action et quantité valides requis' },
        { status: 400 }
      )
    }

    if (action !== 'PURCHASE' && action !== 'USE') {
      return NextResponse.json(
        { error: 'Action invalide (PURCHASE ou USE)' },
        { status: 400 }
      )
    }

    let cement = await prisma.cementStock.findFirst()
    if (!cement) {
      cement = await prisma.cementStock.create({
        data: { purchased: 0, used: 0 },
      })
    }

    // Vérifier le stock pour une utilisation
    if (action === 'USE') {
      const remaining = cement.purchased - cement.used
      if (remaining < quantity) {
        return NextResponse.json(
          { error: `Stock de ciment insuffisant. Restant : ${remaining}` },
          { status: 400 }
        )
      }
    }

    const updated = await prisma.cementStock.update({
      where: { id: cement.id },
      data:
        action === 'PURCHASE'
          ? { purchased: { increment: parseInt(quantity) } }
          : { used: { increment: parseInt(quantity) } },
    })

    return NextResponse.json({ success: true, cement: updated })
  } catch (error) {
    console.error('Erreur cement POST:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}