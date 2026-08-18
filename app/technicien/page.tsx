'use client'

import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '@/components/app/app-shell'
import { Card } from '@/components/app/field'
import { PageHeader, StatusChip } from '@/components/app/page-ui'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth/auth-context'
import { appointmentsApi } from '@/lib/api/resources'
import { formatDateTime, statusMeta, bikeTypeLabel } from '@/lib/format'
import type { Appointment, AppointmentStatus } from '@/lib/types/domain'

const NEXT_ACTION: Partial<Record<AppointmentStatus, { to: AppointmentStatus; label: string }>> = {
  CONFIRMED: { to: 'IN_PROGRESS', label: 'Démarrer' },
  IN_PROGRESS: { to: 'COMPLETED', label: 'Terminer' },
}

export default function TechnicienPage() {
  return (
    <AppShell allow={['TECHNICIAN']}>
      <TechnicianBoard />
    </AppShell>
  )
}

function TechnicianBoard() {
  const { token } = useAuth()
  const [items, setItems] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [comment, setComment] = useState<Record<string, string>>({})

  const load = useCallback(async () => {
    if (!token) return
    setItems(await appointmentsApi.assigned({ token }))
    setLoading(false)
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  async function advance(a: Appointment) {
    if (!token) return
    const action = NEXT_ACTION[a.status]
    if (!action) return
    await appointmentsApi.updateStatus(
      a.id,
      { status: action.to, technicianComment: comment[a.id] || undefined },
      { token },
    )
    load()
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader title="Mes interventions" description="Interventions qui vous sont assignées." />

      {loading ? (
        <p className="text-sm text-white/50">Chargement…</p>
      ) : items.length === 0 ? (
        <Card>
          <p className="text-sm text-white/50 lg:text-base">Aucune intervention assignée pour le moment.</p>
        </Card>
      ) : (
        <div className="space-y-3 lg:space-y-4">
          {items.map((a) => {
            const meta = statusMeta(a.status)
            const action = NEXT_ACTION[a.status]
            return (
              <Card key={a.id}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-medium text-white lg:text-lg">{a.forfait?.name}</span>
                      <StatusChip label={meta.label} className={meta.className} />
                    </div>
                    <p className="mt-1.5 text-sm text-white/50 lg:text-base">
                      {a.slot && formatDateTime(a.slot.startsAt)} · {a.zone?.name}
                    </p>
                    <p className="text-sm text-white/60 lg:text-base">
                      Client : {a.client?.firstName} {a.client?.lastName} · {a.client?.email}
                    </p>
                    {a.bike && (
                      <p className="text-sm text-white/50 lg:text-base">
                        {a.bike.brand} {a.bike.model} — {bikeTypeLabel(a.bike.type)}
                      </p>
                    )}
                    {a.operationDescription && (
                      <p className="mt-2 text-sm text-white/60 lg:text-base">« {a.operationDescription} »</p>
                    )}
                  </div>
                  {action && (
                    <div className="w-full max-w-xs space-y-2">
                      <textarea
                        rows={2}
                        placeholder="Commentaire technicien…"
                        value={comment[a.id] ?? ''}
                        onChange={(e) => setComment((c) => ({ ...c, [a.id]: e.target.value }))}
                        className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#22c55e]/50 focus:ring-2 focus:ring-[#22c55e]/20"
                      />
                      <Button variant="brand" size="sm" className="w-full" onClick={() => advance(a)}>
                        {action.label}
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
