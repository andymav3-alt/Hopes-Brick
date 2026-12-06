import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value

    if (role !== 'DIRECTEUR_GENERAL' && role !== 'GERANT') {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = 20
    const skip = (page - 1) * limit

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where: { receiptUrl: { not: null } },
        orderBy: { date: 'desc' },
        skip,
        take: limit,
      }),
      prisma.expense.count({ where: { receiptUrl: { not: null } } }),
    ])

    // Génération des liens signés (valables 1 heure)
    const supabase = createAdminClient()
    const receiptsWithUrls = await Promise.all(
      expenses.map(async (e) => {
        const { data } = await supabase.storage
          .from('receipts')
          .createSignedUrl(e.receiptUrl!, 60 * 60)
        return {
          ...e,
          signedUrl: data?.signedUrl || null,
        }
      })
    )

    return NextResponse.json({
      receipts: receiptsWithUrls,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    })
  } catch (error) {
    console.error('Erreur receipts:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}