import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

type Period = 'all' | 'year' | 'month' | 'custom'

function getPeriodRange(period: Period, from?: string, to?: string) {
  const now = new Date()
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)

  if (period === 'all') return { gte: undefined, lt: undefined }
  if (period === 'year') {
    return { gte: new Date(now.getFullYear(), 0, 1), lt: endOfToday }
  }
  if (period === 'month') {
    return { gte: new Date(now.getFullYear(), now.getMonth(), 1), lt: endOfToday }
  }
  return {
    gte: from ? new Date(from) : undefined,
    lt: to ? new Date(new Date(to).getTime() + 24 * 60 * 60 * 1000) : undefined,
  }
}

function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function aggregateByMonth(
  items: { date: Date; amount: number }[]
): { month: string; total: number; count: number }[] {
  const map = new Map<string, { total: number; count: number }>()
  for (const item of items) {
    const key = getMonthKey(item.date)
    const cur = map.get(key) || { total: 0, count: 0 }
    cur.total += item.amount
    cur.count += 1
    map.set(key, cur)
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, { total, count }]) => ({ month, total, count }))
}

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value
    if (!role) {
      return NextResponse.json({ error: 'Non connecté' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'expense'
    const category = searchParams.get('category') || ''
    const period = (searchParams.get('period') || 'all') as Period
    const from = searchParams.get('from') || undefined
    const to = searchParams.get('to') || undefined

    const range = getPeriodRange(period, from, to)
    const hasDateFilter = !!(range.gte || range.lt)

    let items: { date: Date; amount: number; label: string }[] = []

    // === DÉPENSES ===
    if (type === 'expense') {
      const where: any = {}
      if (category) where.category = category
      if (hasDateFilter) where.date = { gte: range.gte, lt: range.lt }
      const expenses = await prisma.expense.findMany({ where, orderBy: { date: 'asc' } })
      items = expenses.map((e) => ({
        date: e.date,
        amount: e.amount,
        label: e.description,
      }))
    }

    // === VENTES ===
    if (type === 'sale') {
      const where: any = {}
      if (category) where.productId = category
      if (hasDateFilter) where.date = { gte: range.gte, lt: range.lt }
      const sales = await prisma.sale.findMany({
        where,
        orderBy: { date: 'asc' },
        include: { product: true },
      })
      items = sales.map((s) => ({
        date: s.date,
        amount: s.amount,
        label: `${s.product.name} × ${s.quantity}`,
      }))
    }

    // === CRÉDITS (dettes) ===
    if (type === 'credit') {
      const where: any = {}
      if (hasDateFilter) where.createdAt = { gte: range.gte, lt: range.lt }
      const debts = await prisma.debt.findMany({ where, orderBy: { createdAt: 'asc' } })
      items = debts.map((d) => ({
        date: d.createdAt,
        amount: d.initialAmount,
        label: d.source,
      }))
    }

    // === CIMENT ===
    if (type === 'cement') {
      const where: any = {}
      if (category) where.type = category // IN ou OUT
      if (hasDateFilter) where.date = { gte: range.gte, lt: range.lt }
      const movements = await prisma.cementMovement.findMany({ where, orderBy: { date: 'asc' } })
      items = movements.map((m) => ({
        date: m.date,
        amount: m.quantity,
        label: m.reason || (m.type === 'IN' ? 'Achat' : 'Utilisation'),
      }))
    }

    // === MOUVEMENTS DE STOCK ===
    if (type === 'stock') {
      const where: any = {}
      if (category) where.productId = category
      if (hasDateFilter) where.date = { gte: range.gte, lt: range.lt }
      const movements = await prisma.stockMovement.findMany({
        where,
        orderBy: { date: 'asc' },
        include: { product: true },
      })
      items = movements.map((m) => ({
        date: m.date,
        amount: m.quantity,
        label: `${m.type === 'IN' ? 'Entrée' : 'Sortie'} — ${m.product.name}`,
      }))
    }

    const total = items.reduce((s, i) => s + i.amount, 0)
    const count = items.length
    const average = count > 0 ? total / count : 0
    const monthly = aggregateByMonth(items)

    return NextResponse.json({
      total,
      count,
      average,
      monthly,
      items: items
        .slice(-100)
        .reverse()
        .map((i) => ({
          date: i.date.toISOString(),
          amount: i.amount,
          label: i.label,
        })),
    })
  } catch (error) {
    console.error('Erreur stats:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}