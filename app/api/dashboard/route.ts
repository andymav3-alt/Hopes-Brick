import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // 1. Total des entrées (ventes + crédits)
    const sales = await prisma.sale.findMany()
    const totalSales = sales.reduce((sum, s) => sum + s.amount, 0)

    const debts = await prisma.debt.findMany()
    const totalCredits = debts.reduce((sum, d) => sum + d.initialAmount, 0)

    const totalEntrees = totalSales + totalCredits

    // 2. Total des dépenses
    const expenses = await prisma.expense.findMany()
    const totalDepenses = expenses.reduce((sum, e) => sum + e.amount, 0)

    // 3. Rentabilité
    const rentabilite = totalEntrees - totalDepenses

    // 4. Dépenses par catégorie
    const depensesParCategorie: Record<string, number> = {}
    for (const e of expenses) {
      depensesParCategorie[e.category] =
        (depensesParCategorie[e.category] || 0) + e.amount
    }

    // 5. Stock des produits
    const produits = await prisma.product.findMany({
      orderBy: { name: 'asc' },
    })

    // 6. Stock de ciment
    const ciment = await prisma.cementStock.findFirst()
    const cimentRestant = ciment ? ciment.purchased - ciment.used : 0

    // 7. Dettes en cours
    const totalDettes = debts.reduce((sum, d) => sum + d.remaining, 0)

    return NextResponse.json({
      rentabilite: {
        totalEntrees,
        totalDepenses,
        resultat: rentabilite,
        statut: rentabilite >= 0 ? 'BENEFICE' : 'PERTE',
      },
      entrees: {
        totalVentes: totalSales,
        totalCredits: totalCredits,
      },
      depenses: {
        total: totalDepenses,
        parCategorie: depensesParCategorie,
      },
      stock: {
        produits: produits.map((p) => ({
          id: p.id,
          name: p.name,
          stock: p.stock,
        })),
        ciment: {
          achetes: ciment?.purchased || 0,
          utilises: ciment?.used || 0,
          restant: cimentRestant,
        },
      },
      dettes: {
        total: totalDettes,
        nombre: debts.filter((d) => d.remaining > 0).length,
      },
    })
  } catch (error) {
    console.error('Erreur dashboard:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}