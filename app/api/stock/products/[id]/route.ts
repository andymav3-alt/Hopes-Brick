import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value

    if (role !== 'CHEF_CHANTIER' && role !== 'DIRECTEUR_GENERAL') {
      return NextResponse.json(
        { error: 'Accès non autorisé' },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const { type, quantity, reason } = body

    if (!type || !quantity || quantity <= 0) {
      return NextResponse.json(
        { error: 'Type et quantité valides requis' },
        { status: 400 }
      )
    }

    const product = await prisma.product.findUnique({ where: { id } })
    if (!product) {
      return NextResponse.json(
        { error: 'Produit introuvable' },
        { status: 404 }
      )
    }

    // Vérifier le stock pour une sortie
    if (type === 'OUT' && product.stock < quantity) {
      return NextResponse.json(
        { error: `Stock insuffisant. Disponible : ${product.stock}` },
        { status: 400 }
      )
    }

    // Transaction : mouvement + mise à jour du stock
    const [movement] = await prisma.$transaction([
      prisma.stockMovement.create({
        data: {
          productId: id,
          type,
          quantity: parseInt(quantity),
          reason: reason || 'Ajustement manuel',
        },
      }),
      prisma.product.update({
        where: { id },
        data: {
          stock:
            type === 'IN'
              ? { increment: parseInt(quantity) }
              : { decrement: parseInt(quantity) },
        },
      }),
    ])

    return NextResponse.json({ success: true, movement })
  } catch (error) {
    console.error('Erreur stock update:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}