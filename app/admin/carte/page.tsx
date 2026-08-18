'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { AppShell } from '@/components/app/app-shell'
import { PageHeader, SectionHeading, SelectChip } from '@/components/app/page-ui'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth/auth-context'
import { ApiError } from '@/lib/api/client'
import { usersApi, zonesApi } from '@/lib/api/resources'
import { LYON_ARRONDISSEMENTS } from '@/lib/data/lyon-arrondissements'
import type { Highlight } from '@/components/app/lyon-map'
import type { AppUser, Zone } from '@/lib/types/domain'

const LyonMap = dynamic(() => import('@/components/app/lyon-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-140 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-white/50 lg:h-160">
      Chargement de la carte…
    </div>
  ),
})

const COLORS = ['#22c55e', '#2563eb', '#f59e0b', '#ef4444', '#a855f7', '#14b8a6', '#ec4899', '#f97316']

type LatLng = [number, number]

function ringsForCodes(codes: string[]): LatLng[][] {
  return LYON_ARRONDISSEMENTS.filter((a) => codes.includes(a.code)).flatMap(
    (a) => a.rings as LatLng[][],
  )
}

export default function CartePage() {
  return (
    <AppShell allow={['ADMIN']}>
      <CarteAdmin />
    </AppShell>
  )
}

function CarteAdmin() {
  const { token } = useAuth()
  const [zones, setZones] = useState<Zone[]>([])
  const [technicians, setTechnicians] = useState<AppUser[]>([])

  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!token) return
    const [z, t] = await Promise.all([
      zonesApi.list(),
      usersApi.list('TECHNICIAN', { token }),
    ])
    setZones(z)
    setTechnicians(t)
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const highlight = useMemo<Highlight>(() => {
    if (selected.length === 0) return null
    return { rings: ringsForCodes(selected), color }
  }, [selected, color])

  function resetForm() {
    setEditingId(null)
    setName('')
    setColor(COLORS[0])
    setSelected([])
    setError(null)
  }

  function toggle(code: string) {
    setSelected((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code].sort(),
    )
  }

  function startEdit(z: Zone) {
    setEditingId(z.id)
    setName(z.name)
    setColor(z.color ?? COLORS[0])
    setSelected([...z.postalCodes].sort())
    setError(null)
  }

  async function save() {
    if (!token) return
    setError(null)
    if (name.trim().length < 2 || selected.length === 0) {
      setError('Donnez un nom et sélectionnez au moins un arrondissement.')
      return
    }
    const boundary = ringsForCodes(selected)
    try {
      if (editingId) {
        await zonesApi.update(
          editingId,
          { name: name.trim(), postalCodes: selected, boundary, color },
          { token },
        )
      } else {
        await zonesApi.create(
          { name: name.trim(), postalCodes: selected, boundary, color },
          { token },
        )
      }
      resetForm()
      load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Enregistrement impossible')
    }
  }

  async function remove(id: string) {
    if (!token) return
    setError(null)
    try {
      await zonesApi.remove(id, { token })
      if (editingId === id) resetForm()
      load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Suppression impossible')
    }
  }

  async function assign(technicianId: string, zoneId: string | null) {
    if (!token) return
    await usersApi.assignZone(technicianId, zoneId, { token })
    load()
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Carte des zones"
        description="Composez une zone à partir des arrondissements de Lyon, puis affectez un technicien."
      />

      <div className="grid gap-6 lg:grid-cols-[400px_1fr] lg:gap-8">
        {/* Éditeur */}
        <div className="space-y-4 lg:space-y-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 lg:p-5">
            <SectionHeading>{editingId ? 'Modifier la zone' : 'Nouvelle zone'}</SectionHeading>

            <label className="mb-1.5 block text-sm text-white/55 lg:text-[0.9375rem]">Nom</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Lyon Presqu'île"
              className="mb-4 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#22c55e]/60 focus:ring-2 focus:ring-[#22c55e]/20 lg:px-4 lg:py-3 lg:text-base"
            />

            <label className="mb-1.5 block text-sm text-white/55 lg:text-[0.9375rem]">Couleur</label>
            <div className="mb-4 flex flex-wrap gap-2.5">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Couleur ${c}`}
                  className={`size-7 rounded-full border transition lg:size-8 ${
                    color === c ? 'border-white ring-2 ring-white/40' : 'border-white/20'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>

            <label className="mb-1.5 block text-sm text-white/55 lg:text-[0.9375rem]">
              Arrondissements ({selected.length} sélectionné{selected.length > 1 ? 's' : ''})
            </label>
            <div className="mb-4 flex flex-wrap gap-2">
              {LYON_ARRONDISSEMENTS.map((a) => {
                const on = selected.includes(a.code)
                return (
                  <SelectChip key={a.code} selected={on} onClick={() => toggle(a.code)}>
                    {a.name} <span className="text-white/40">· {a.code}</span>
                  </SelectChip>
                )
              })}
            </div>

            {error && <p className="mb-3 text-sm text-red-400">{error}</p>}

            <div className="flex gap-2">
              <Button variant="brand" className="flex-1" onClick={save}>
                {editingId ? 'Enregistrer' : 'Créer la zone'}
              </Button>
              {editingId && (
                <Button variant="outline" className="border-white/15 text-white/70 hover:bg-white/5" onClick={resetForm}>
                  Annuler
                </Button>
              )}
            </div>
          </div>

          {/* Liste des zones */}
          <div className="space-y-2.5">
            {zones.map((z) => {
              const techs = technicians.filter((t) => t.zoneId === z.id)
              return (
                <div
                  key={z.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="size-3 shrink-0 rounded-full"
                        style={{ backgroundColor: z.color ?? '#22c55e' }}
                      />
                      <span className="text-sm font-medium lg:text-base">{z.name}</span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => startEdit(z)}
                        className="cursor-pointer rounded-md px-2 py-1 text-sm text-white/60 hover:bg-white/10 hover:text-white"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => remove(z.id)}
                        className="cursor-pointer rounded-md px-2 py-1 text-sm text-red-400 hover:bg-red-500/10"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-sm text-white/40">{z.postalCodes.join(', ')}</p>
                  <p className="mt-0.5 text-sm text-white/40">
                    {techs.length === 0
                      ? 'Aucun technicien'
                      : techs.map((t) => `${t.firstName} ${t.lastName}`).join(', ')}
                  </p>
                </div>
              )
            })}
            {zones.length === 0 && (
              <p className="text-sm text-white/40">Aucune zone. Créez-en une.</p>
            )}
          </div>
        </div>

        {/* Carte */}
        <LyonMap
          zones={zones}
          technicians={technicians}
          highlight={highlight}
          onAssign={assign}
        />
      </div>
    </div>
  )
}
