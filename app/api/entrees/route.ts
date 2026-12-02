import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value
    const sessionCode = cookieStore.get('session_code')?.value

    if (role !== 'DIRECTEUR_GENERAL') {
      return NextResponse.json(
        { error: 'Seul le Directeur Général peut saisir des entrées' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { type, amount, productId, quantity, source } = body

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Montant invalide' },
        { status: 400 }
      )
    }

    // ===== CAS 1 : VENTE =====
    if (type === 'VENTE') {
      if (!productId || !quantity || quantity <= 0) {
        return NextResponse.json(
          { error: 'Produit et quantité requis pour une vente' },
          { status: 400 }
        )
      }

      // Vérifier le stock
      const product = await prisma.product.findUnique({
        where: { id: productId },
      })

      if (!product) {
        return NextResponse.json(
          { error: 'Produit introuvable' },
          { status: 404 }
        )
      }

      if (product.stock < quantity) {
        return NextResponse.json(
          {
            error: `Stock insuffisant pour cette commande. Stock disponible : ${product.stock}`,
          },
          { status: 400 }
        )
      }

      // Transaction : créer la vente + décrémenter le stock
      const [sale] = await prisma.$transaction([
        prisma.sale.create({
          data: {
            amount: parseFloat(amount),
            quantity: parseInt(quantity),
            productId,
            createdBy: sessionCode || 'unknown',
          },
        }),
        prisma.product.update({
          where: { id: productId },
          data: { stock: { decrement: parseInt(quantity) } },
        }),
      ])

      return NextResponse.json({ success: true, sale })
    }

    // ===== CAS 2 : CRÉDIT =====
    if (type === 'CREDIT') {
      if (!source || source.trim() === '') {
        return NextResponse.json(
          { error: 'Source du crédit requise (banque, tiers...)' },
          { status: 400 }
        )
      }

      // Créer la dette au même moment
      const debt = await prisma.debt.create({
        data: {
          initialAmount: parseFloat(amount),
          remaining: parseFloat(amount),
          source: source.trim(),
        },
      })

      return NextResponse.json({ success: true, debt })
    }

    return NextResponse.json(
      { error: 'Type d\'entrée invalide' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Erreur entree:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}