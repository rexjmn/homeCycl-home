'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { AppShell } from '@/components/app/app-shell'
import { Card } from '@/components/app/field'
import { PageHeader, StatusChip } from '@/components/app/page-ui'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth/auth-context'
import { appointmentsApi } from '@/lib/api/resources'
import { formatEuro, formatDateTime, statusMeta, bikeTypeLabel } from '@/lib/format'
import type { Appointment } from '@/lib/types/domain'

export default function MesRendezVousPage() {
  return (
    <AppShell allow={['CLIENT']}>
      <ClientAppointments />
    </AppShell>
  )
}

function ClientAppointments() {
  const { token } = useAuth()
  const [items, setItems] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!token) return
    setItems(await appointmentsApi.mine({ token }))
    setLoading(false)
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  async function cancel(id: string) {
    if (!token) return
    await appointmentsApi.cancel(id, 'Annulée par le client', { token })
    load()
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Mes rendez-vous"
        description="Historique et interventions à venir."
        action={
          <Button asChild variant="brand" size="lg">
            <Link href="/reserver">Nouvelle réservation</Link>
          </Button>
        }
      />

      {loading ? (
        <p className="text-sm text-white/50">Chargement…</p>
      ) : items.length === 0 ? (
        <Card>
          <p className="text-sm text-white/50 lg:text-base">
            Aucun rendez-vous pour l&apos;instant.{' '}
            <Link href="/reserver" className="text-[#22c55e] hover:underline">
              Réservez votre première intervention.
            </Link>
          </p>
        </Card>
      ) : (
        <div className="space-y-3 lg:space-y-4">
          {items.map((a) => {
            const meta = statusMeta(a.status)
            const canCancel = a.status !== 'COMPLETED' && a.status !== 'CANCELLED'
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
                    {a.bike && (
                      <p className="text-sm text-white/50 lg:text-base">
                        {a.bike.brand} {a.bike.model} — {bikeTypeLabel(a.bike.type)}
                      </p>
                    )}
                    {a.operationDescription && (
                      <p className="mt-2 text-sm text-white/60 lg:text-base">« {a.operationDescription} »</p>
                    )}
                    {a.technicianComment && (
                      <p className="mt-1 text-sm text-[#22c55e] lg:text-base">
                        Technicien : {a.technicianComment}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#22c55e] lg:text-lg">
                      {a.forfait && formatEuro(a.forfait.priceCents)}
                    </p>
                    {canCancel && (
                      <Button
                        variant="destructive"
                        size="sm"
                        className="mt-2"
                        onClick={() => cancel(a.id)}
                      >
                        Annuler
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
