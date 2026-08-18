'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '@/components/app/app-shell'
import { Card, Field, SelectField } from '@/components/app/field'
import { PageHeader, SectionHeading, StatusChip } from '@/components/app/page-ui'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth/auth-context'
import {
  appointmentsApi,
  forfaitsApi,
  usersApi,
  zonesApi,
} from '@/lib/api/resources'
import { formatEuro, formatDateTime, statusMeta } from '@/lib/format'
import type { Appointment, AppUser, Forfait, Zone } from '@/lib/types/domain'

type Tab = 'interventions' | 'techniciens' | 'forfaits' | 'zones' | 'clients'

const TABS: { key: Tab; label: string }[] = [
  { key: 'interventions', label: 'Interventions' },
  { key: 'techniciens', label: 'Techniciens' },
  { key: 'forfaits', label: 'Forfaits' },
  { key: 'zones', label: 'Zones' },
  { key: 'clients', label: 'Clients' },
]

export default function AdminPage() {
  return (
    <AppShell allow={['ADMIN']}>
      <AdminDashboard />
    </AppShell>
  )
}

function AdminDashboard() {
  const [tab, setTab] = useState<Tab>('interventions')
  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader title="Administration" description="Gestion de la plateforme HomeCycl'Home." />
      <div className="flex flex-wrap gap-1 border-b border-white/10">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`-mb-px cursor-pointer border-b-2 px-4 py-2.5 text-sm font-medium transition-colors lg:px-5 lg:py-3 lg:text-base ${
              tab === t.key
                ? 'border-[#22c55e] text-[#22c55e]'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'interventions' && <InterventionsTab />}
      {tab === 'techniciens' && <TechniciensTab />}
      {tab === 'forfaits' && <ForfaitsTab />}
      {tab === 'zones' && <ZonesTab />}
      {tab === 'clients' && <ClientsTab />}
    </div>
  )
}

function InterventionsTab() {
  const { token } = useAuth()
  const [items, setItems] = useState<Appointment[]>([])
  const [techs, setTechs] = useState<AppUser[]>([])

  const load = useCallback(async () => {
    if (!token) return
    const [a, t] = await Promise.all([
      appointmentsApi.all({ token }),
      usersApi.list('TECHNICIAN', { token }),
    ])
    setItems(a)
    setTechs(t)
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  async function assign(id: string, technicianId: string) {
    if (!token || !technicianId) return
    await appointmentsApi.assign(id, technicianId, { token })
    load()
  }

  return (
    <div className="space-y-3 lg:space-y-4">
      {items.map((a) => {
        const meta = statusMeta(a.status)
        return (
          <Card key={a.id}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-medium text-white lg:text-lg">{a.forfait?.name}</span>
                  <StatusChip label={meta.label} className={meta.className} />
                </div>
                <p className="mt-1.5 text-sm text-white/50 lg:text-base">
                  {a.slot && formatDateTime(a.slot.startsAt)} · {a.zone?.name} ·{' '}
                  {a.client?.firstName} {a.client?.lastName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  defaultValue={a.technician?.id ?? ''}
                  onChange={(e) => assign(a.id, e.target.value)}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#22c55e]/50 lg:text-base"
                >
                  <option value="">— Assigner un technicien —</option>
                  {techs.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.firstName} {t.lastName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>
        )
      })}
      {items.length === 0 && <p className="text-sm text-white/50">Aucune intervention.</p>}
    </div>
  )
}

function TechniciensTab() {
  const { token } = useAuth()
  const [techs, setTechs] = useState<AppUser[]>([])
  const [zones, setZones] = useState<Zone[]>([])
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', zoneId: '' })
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!token) return
    setTechs(await usersApi.list('TECHNICIAN', { token }))
    setZones(await zonesApi.list())
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  async function create(e: React.FormEvent) {
    e.preventDefault()
    if (!token) return
    setError(null)
    try {
      await usersApi.createTechnician(
        { ...form, zoneId: form.zoneId || undefined },
        { token },
      )
      setForm({ firstName: '', lastName: '', email: '', password: '', zoneId: '' })
      load()
    } catch {
      setError('Création impossible (email existant ou mot de passe trop faible)')
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
      <Card className="lg:col-span-1">
        <SectionHeading>Ajouter un technicien</SectionHeading>
        <form onSubmit={create} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Prénom" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            <Field label="Nom" required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
          </div>
          <Field label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Field label="Mot de passe" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <SelectField label="Zone" value={form.zoneId} onChange={(e) => setForm({ ...form, zoneId: e.target.value })}>
            <option value="">— Aucune —</option>
            {zones.map((z) => (
              <option key={z.id} value={z.id}>{z.name}</option>
            ))}
          </SelectField>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" variant="brand" className="w-full">Créer</Button>
        </form>
      </Card>
      <div className="space-y-2.5 lg:col-span-2">
        {techs.map((t) => (
          <Card key={t.id}>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-white lg:text-lg">{t.firstName} {t.lastName}</p>
                <p className="text-sm text-white/50 lg:text-base">{t.email}{t.phone ? ` · ${t.phone}` : ''}</p>
              </div>
              <ActiveToggle user={t} onChange={load} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function ActiveToggle({ user, onChange }: { user: AppUser; onChange: () => void }) {
  const { token } = useAuth()
  async function toggle() {
    if (!token) return
    await usersApi.setActive(user.id, !user.isActive, { token })
    onChange()
  }
  return (
    <Button variant={user.isActive ? 'destructive' : 'outline'} size="sm" onClick={toggle}>
      {user.isActive ? 'Désactiver' : 'Réactiver'}
    </Button>
  )
}

function ForfaitsTab() {
  const { token } = useAuth()
  const [items, setItems] = useState<Forfait[]>([])
  const [zones, setZones] = useState<Zone[]>([])
  const [form, setForm] = useState({ name: '', description: '', durationMinutes: 60, priceEuros: 49, zoneId: '' })

  const load = useCallback(async () => {
    if (!token) return
    setItems(await forfaitsApi.listAdmin({ token }))
    const z = await zonesApi.list()
    setZones(z)
    if (z.length && !form.zoneId) setForm((f) => ({ ...f, zoneId: z[0].id }))
  }, [token, form.zoneId])

  useEffect(() => {
    load()
  }, [load])

  async function create(e: React.FormEvent) {
    e.preventDefault()
    if (!token || !form.zoneId) return
    await forfaitsApi.create(
      {
        name: form.name,
        description: form.description || undefined,
        durationMinutes: Number(form.durationMinutes),
        priceCents: Math.round(Number(form.priceEuros) * 100),
        zoneId: form.zoneId,
      },
      { token },
    )
    setForm({ ...form, name: '', description: '', priceEuros: 49 })
    load()
  }

  async function remove(id: string) {
    if (!token) return
    await forfaitsApi.remove(id, { token })
    load()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
      <Card className="lg:col-span-1">
        <SectionHeading>Nouveau forfait</SectionHeading>
        <form onSubmit={create} className="space-y-3">
          <Field label="Nom" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Field label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <Field label="Durée (min)" type="number" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} />
            <Field label="Prix (€)" type="number" value={form.priceEuros} onChange={(e) => setForm({ ...form, priceEuros: Number(e.target.value) })} />
          </div>
          <SelectField label="Zone" value={form.zoneId} onChange={(e) => setForm({ ...form, zoneId: e.target.value })}>
            {zones.map((z) => (
              <option key={z.id} value={z.id}>{z.name}</option>
            ))}
          </SelectField>
          <Button type="submit" variant="brand" className="w-full">Créer</Button>
        </form>
      </Card>
      <div className="space-y-2.5 lg:col-span-2">
        {items.map((f) => (
          <Card key={f.id}>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-white lg:text-lg">
                  {f.name}{' '}
                  {!f.isActive && <span className="text-sm text-white/40">(archivé)</span>}
                </p>
                <p className="text-sm text-white/50 lg:text-base">
                  {formatEuro(f.priceCents)} · {f.durationMinutes} min · {f.zone?.name}
                </p>
              </div>
              {f.isActive && (
                <Button variant="destructive" size="sm" onClick={() => remove(f.id)}>
                  Archiver
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function ZonesTab() {
  const [items, setItems] = useState<Zone[]>([])

  const load = useCallback(async () => {
    setItems(await zonesApi.list())
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white/80">Périmètres géographiques</h3>
            <p className="text-sm text-white/50">
              Créez, modifiez ou supprimez les zones et affectez les techniciens depuis la carte.
            </p>
          </div>
          <Link
            href="/admin/carte"
            className="rounded-lg bg-[#22c55e] px-4 py-2 text-sm font-semibold text-black transition hover:bg-[#16a34a]"
          >
            Ouvrir la carte
          </Link>
        </div>
      </Card>
      <div className="space-y-2">
        {items.map((z) => (
          <Card key={z.id}>
            <div className="flex items-center gap-2">
              <span
                className="size-3 rounded-full"
                style={{ backgroundColor: z.color ?? '#22c55e' }}
              />
              <span className="font-medium text-white">{z.name}</span>
              <span className="text-sm text-white/50">· {z.postalCodes.join(', ')}</span>
            </div>
          </Card>
        ))}
        {items.length === 0 && <p className="text-sm text-white/50">Aucune zone.</p>}
      </div>
    </div>
  )
}

function ClientsTab() {
  const { token } = useAuth()
  const [items, setItems] = useState<AppUser[]>([])

  const load = useCallback(async () => {
    if (!token) return
    setItems(await usersApi.list('CLIENT', { token }))
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="space-y-2.5">
      {items.map((c) => (
        <Card key={c.id}>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-white lg:text-lg">
                {c.firstName} {c.lastName}{' '}
                {!c.isActive && <span className="text-sm text-red-400">(désactivé)</span>}
              </p>
              <p className="text-sm text-white/50 lg:text-base">{c.email}{c.phone ? ` · ${c.phone}` : ''}</p>
            </div>
            <ActiveToggle user={c} onChange={load} />
          </div>
        </Card>
      ))}
      {items.length === 0 && <p className="text-sm text-white/50">Aucun client.</p>}
    </div>
  )
}
