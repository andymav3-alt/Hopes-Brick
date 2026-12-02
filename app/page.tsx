import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

export default async function HomePage() {
  const cookieStore = await cookies()
  const sessionCode = cookieStore.get('session_code')?.value

  // Si connecté → dashboard
  if (sessionCode) {
    redirect('/dashboard')
  }

  // Si aucun utilisateur en base → setup
  const userCount = await prisma.user.count()
  if (userCount === 0) {
    redirect('/setup')
  }

  // Sinon → login
  redirect('/login')
}