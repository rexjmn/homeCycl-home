'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { LogOut } from 'lucide-react'
import { useAuth } from '@/lib/auth/auth-context'
import { Button } from '@/components/ui/button'
import type { UserRole } from '@/lib/types/api'

const NAV: Record<UserRole, { href: string; label: string }[]> = {
  CLIENT: [
    { href: '/reserver', label: 'Réserver' },
    { href: '/mes-rendez-vous', label: 'Mes rendez-vous' },
  ],
  TECHNICIAN: [{ href: '/technicien', label: 'Mes interventions' }],
  ADMIN: [
    { href: '/admin', label: 'Administration' },
    { href: '/admin/carte', label: 'Carte' },
  ],
}

function BicycleIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="6" cy="15" r="4" />
      <circle cx="18" cy="15" r="4" />
      <path d="M6 15l4-7h4l2 4" />
      <path d="M10 8l2 7" />
      <path d="M14 5h3" />
    </svg>
  )
}

export function AppShell({
  children,
  allow,
}: {
  children: React.ReactNode
  allow?: UserRole[]
}) {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (loading) return
    if (!user) {
      router.replace('/login')
      return
    }
    if (allow && !allow.includes(user.role)) {
      router.replace('/dashboard')
    }
  }, [user, loading, allow, router])

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] text-white/50">
        Chargement…
      </div>
    )
  }

  const links = NAV[user.role]

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0a0a0a]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:h-20 lg:px-8">
          <Link href="/" className="group flex cursor-pointer items-center gap-2.5">
            <BicycleIcon className="h-7 w-7 text-[#22c55e] transition-transform duration-300 group-hover:rotate-6" />
            <span className="font-heading text-lg font-semibold tracking-tight text-white">
              HomeCycl<span className="text-[#22c55e]">&apos;</span>Home
            </span>
          </Link>
          <nav className="flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-2 text-sm transition-colors duration-200 lg:px-4 lg:py-2.5 lg:text-base ${
                  pathname === l.href
                    ? 'bg-[#22c55e]/10 text-[#22c55e]'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`}
              >
                {l.label}
              </Link>
            ))}
            <span className="mx-2 hidden text-sm text-white/40 sm:inline lg:text-base">
              {user.firstName} · {user.role}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              aria-label="Se déconnecter"
              className="text-white/70 hover:bg-white/5 hover:text-white"
            >
              <LogOut className="size-4" />
            </Button>
          </nav>
        </div>
      </header>
      <main className="relative mx-auto max-w-7xl px-6 py-8 lg:px-8">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(34,197,94,0.08),transparent)]"
        />
        <div className="relative">{children}</div>
      </main>
    </div>
  )
}
