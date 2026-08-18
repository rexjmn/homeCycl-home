'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth/auth-context'

const HOME_BY_ROLE = {
  CLIENT: '/reserver',
  TECHNICIAN: '/technicien',
  ADMIN: '/admin',
} as const

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    if (!user) router.replace('/login')
    else router.replace(HOME_BY_ROLE[user.role])
  }, [user, loading, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] text-white/50">
      Redirection…
    </div>
  )
}
