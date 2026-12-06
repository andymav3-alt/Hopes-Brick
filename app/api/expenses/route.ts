import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { createAdminClient } from '@/lib/supabase/admin'

const MAX_FILE_SIZE = 4 * 1024 * 1024 // 4 MB
const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]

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

    const formData = await request.formData()
    const amount = formData.get('amount') as string
    const category = formData.get('category') as string
    const description = formData.get('description') as string
    const receipt = formData.get('receipt') as File | null

    if (!amount || !category || !description) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      )
    }

    let receiptPath: string | null = null
    let receiptName: string | null = null

    const supabase = createAdminClient()

    // Upload du justificatif si fourni
    if (receipt && receipt.size > 0) {
      if (!ALLOWED_TYPES.includes(receipt.type)) {
        return NextResponse.json(
          { error: 'Format non supporté. Utilisez JPG, PNG ou WEBP.' },
          { status: 400 }
        )
      }
      if (receipt.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: 'Image trop volumineuse (max 4 MB)' },
          { status: 400 }
        )
      }

      const now = new Date()
      const datePrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
      const ext = receipt.name.split('.').pop()?.toLowerCase() || 'jpg'
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`
      const fullPath = `${datePrefix}/${fileName}`

      const arrayBuffer = await receipt.arrayBuffer()
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('receipts')
        .upload(fullPath, arrayBuffer, {
          contentType: receipt.type,
          upsert: false,
        })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        return NextResponse.json(
          { error: 'Erreur lors de l\'upload du justificatif' },
          { status: 500 }
        )
      }

      receiptPath = uploadData.path
      receiptName = receipt.name
    }

    try {
      const expense = await prisma.expense.create({
        data: {
          amount: parseFloat(amount),
          category: category as any,
          description,
          createdBy: sessionCode || 'unknown',
          receiptUrl: receiptPath,
          receiptName,
        },
      })
      return NextResponse.json({ success: true, expense })
    } catch (dbError) {
      // Nettoyage : si la BDD échoue, on supprime le fichier orphelin
      if (receiptPath) {
        await supabase.storage.from('receipts').remove([receiptPath])
      }
      throw dbError
    }
  } catch (error) {
    console.error('Erreur expense:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}