import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

function getDayKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export async function POST() {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value
    const sessionCode = cookieStore.get('session_code')?.value

    if (!role || !sessionCode) {
      return NextResponse.json({ error: 'Non connecté' }, { status: 401 })
    }

    if (role !== 'GERANT' && role !== 'CHEF_CHANTIER') {
      return NextResponse.json(
        { error: 'Seuls le Gérant et le Chef de chantier peuvent soumettre un rapport' },
        { status: 403 }
      )
    }

    const user = await prisma.user.findUnique({ where: { code: sessionCode } })
    if (!user) {
      return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 })
    }

    const now = new Date()
    const dayKey = getDayKey(now)
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000)

    // Vérifier qu'un rapport n'a pas déjà été soumis aujourd'hui
    const existing = await prisma.dailyReport.findUnique({
      where: { dayKey_role: { dayKey, role: role as any } },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Un rapport a déjà été soumis aujourd\'hui pour ce rôle' },
        { status: 400 }
      )
    }

    let content: any = {}

    if (role === 'GERANT') {
      const expenses = await prisma.expense.findMany({
        where: { date: { gte: startOfDay, lt: endOfDay } },
        orderBy: { date: 'desc' },
      })
      const total = expenses.reduce((s, e) => s + e.amount, 0)
      const parCategorie: Record<string, number> = {}
      for (const e of expenses) {
        parCategorie[e.category] = (parCategorie[e.category] || 0) + e.amount
      }
      content = {
        expenses: expenses.map((e) => ({
          amount: e.amount,
          category: e.category,
          description: e.description,
          date: e.date.toISOString(),
        })),
        total,
        parCategorie,
      }
    }

    if (role === 'CHEF_CHANTIER') {
      const movements = await prisma.stockMovement.findMany({
        where: { date: { gte: startOfDay, lt: endOfDay } },
        orderBy: { date: 'desc' },
        include: { product: true },
      })
      const products = await prisma.product.findMany({ orderBy: { name: 'asc' } })
      const cement = await prisma.cementStock.findFirst()
      content = {
        movements: movements.map((m) => ({
          productName: m.product.name,
          type: m.type,
          quantity: m.quantity,
          reason: m.reason,
          date: m.date.toISOString(),
        })),
        productsSnapshot: products.map((p) => ({ name: p.name, stock: p.stock })),
        cement: cement
          ? { purchased: cement.purchased, used: cement.used, remaining: cement.purchased - cement.used }
          : { purchased: 0, used: 0, remaining: 0 },
      }
    }

    const report = await prisma.dailyReport.create({
      data: {
        dayKey,
        role: role as any,
        userId: user.id,
        userName: user.name,
        content,
      },
    })

    return NextResponse.json({ success: true, report })
  } catch (error) {
    console.error('Erreur submit report:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}