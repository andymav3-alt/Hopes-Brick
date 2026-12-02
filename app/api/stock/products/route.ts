import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { name: 'asc' },
    })
    return NextResponse.json({ products })
  } catch (error) {
    console.error('Erreur products GET:', error)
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
    const { name, stock } = body

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { error: 'Le nom du produit est requis' },
        { status: 400 }
      )
    }

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        stock: parseInt(stock) || 0,
      },
    })

    return NextResponse.json({ success: true, product })
  } catch (error: any) {
    console.error('Erreur products POST:', error)
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Ce produit existe déjà' },
        { status: 400 }
      )
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}