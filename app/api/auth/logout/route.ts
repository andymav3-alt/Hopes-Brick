import { NextResponse } from 'next/server'

export async function POST() {
  const response = NextResponse.json({ success: true })

  // Supprime les cookies de session
  response.cookies.delete('session_code')
  response.cookies.delete('user_role')

  return response
}