'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useAuth } from '@/lib/auth/auth-context'
import { ApiError } from '@/lib/api/client'
import { Button } from '@/components/ui/button'
import { Field, Card } from '@/components/app/field'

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

export default function LoginPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login({ email, password })
      router.push('/dashboard')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur de connexion')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0a0a0a] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(34,197,94,0.1),transparent)]"
      />
      <header className="relative z-10 border-b border-white/5 px-6 py-4 lg:px-8">
        <Link href="/" className="group inline-flex cursor-pointer items-center gap-2.5">
          <BicycleIcon className="h-7 w-7 text-[#22c55e] transition-transform duration-300 group-hover:rotate-6" />
          <span className="font-heading text-lg font-semibold tracking-tight">
            HomeCycl<span className="text-[#22c55e]">&apos;</span>Home
          </span>
        </Link>
      </header>
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex flex-col items-center gap-2 text-center lg:mb-8">
            <h1 className="font-heading text-2xl font-semibold lg:text-3xl">Connexion</h1>
            <p className="text-sm text-white/50 lg:text-base">Connectez-vous à votre espace</p>
          </div>
          <Card>
            <form onSubmit={onSubmit} className="space-y-4">
              <Field
                label="Email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Field
                label="Mot de passe"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {error && <p className="text-sm text-red-400">{error}</p>}
              <Button type="submit" variant="brand" size="lg" className="w-full" disabled={loading}>
                {loading ? 'Connexion…' : 'Se connecter'}
              </Button>
            </form>
          </Card>
          <p className="mt-4 text-center text-sm text-white/50 lg:text-base">
            Pas encore de compte ?{' '}
            <Link href="/register" className="font-medium text-[#22c55e] hover:underline">
              Créer un compte
            </Link>
          </p>
          <div className="mt-6 rounded-2xl border border-white/8 bg-white/2 p-3 text-sm text-white/45 lg:p-4">
            <p className="mb-1 font-medium text-white/60">Comptes de démonstration :</p>
            <p>admin@homecyclhome.fr / Admin123!</p>
            <p>tech@homecyclhome.fr / Tech123!</p>
            <p>client@homecyclhome.fr / Client123!</p>
          </div>
        </div>
      </div>
    </div>
  )
}
