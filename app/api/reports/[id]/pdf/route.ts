import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { renderToBuffer } from '@react-pdf/renderer'
import { GerantReportPDF } from '@/lib/pdf/GerantReportPDF'
import { ChefChantierReportPDF } from '@/lib/pdf/ChefChantierReportPDF'
import React from 'react'
import type { DocumentProps } from '@react-pdf/renderer'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies()
    const role = cookieStore.get('user_role')?.value

    if (role !== 'DIRECTEUR_GENERAL') {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
    }

    const { id } = await params
    const report = await prisma.dailyReport.findUnique({ where: { id } })

    if (!report) {
      return NextResponse.json({ error: 'Rapport introuvable' }, { status: 404 })
    }

    const content = report.content as any

    // ✅ On type explicitement comme ReactElement<DocumentProps>
    let pdfElement: React.ReactElement<DocumentProps>

    if (report.role === 'GERANT') {
      pdfElement = React.createElement(GerantReportPDF, {
        dayKey: report.dayKey,
        userName: report.userName,
        content,
      }) as React.ReactElement<DocumentProps>
    } else {
      pdfElement = React.createElement(ChefChantierReportPDF, {
        dayKey: report.dayKey,
        userName: report.userName,
        content,
      }) as React.ReactElement<DocumentProps>
    }

    const buffer = await renderToBuffer(pdfElement)

    // ✅ Conversion en Uint8Array pour satisfaire BodyInit
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="rapport-${report.role.toLowerCase()}-${report.dayKey}.pdf"`,
      },
    })
  } catch (error) {
    console.error('Erreur PDF:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}