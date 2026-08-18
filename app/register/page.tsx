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

export default function RegisterPage() {
  const { register } = useAuth()
  const router = useRouter()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function update(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await register({ ...form, role: 'CLIENT' })
      router.push('/dashboard')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur lors de la création du compte')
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
            <h1 className="font-heading text-2xl font-semibold lg:text-3xl">Créer un compte</h1>
            <p className="text-sm text-white/50 lg:text-base">Réservez la maintenance de votre vélo</p>
          </div>
          <Card>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Prénom" required value={form.firstName} onChange={update('firstName')} />
                <Field label="Nom" required value={form.lastName} onChange={update('lastName')} />
              </div>
              <Field
                label="Email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={update('email')}
              />
              <Field
                label="Mot de passe"
                type="password"
                autoComplete="new-password"
                required
                value={form.password}
                onChange={update('password')}
              />
              <p className="text-xs text-white/40">
                Min. 8 caractères, une majuscule, une minuscule et un chiffre.
              </p>
              {error && <p className="text-sm text-red-400">{error}</p>}
              <Button type="submit" variant="brand" size="lg" className="w-full" disabled={loading}>
                {loading ? 'Création…' : 'Créer mon compte'}
              </Button>
            </form>
          </Card>
          <p className="mt-4 text-center text-sm text-white/50 lg:text-base">
            Déjà inscrit ?{' '}
            <Link href="/login" className="font-medium text-[#22c55e] hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
