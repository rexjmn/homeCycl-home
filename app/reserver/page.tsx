'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Clock } from 'lucide-react'
import { AppShell } from '@/components/app/app-shell'
import { Card, Field, SelectField } from '@/components/app/field'
import { ChoiceCard, PageHeader, SectionHeading, SelectChip } from '@/components/app/page-ui'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth/auth-context'
import { forfaitsApi, slotsApi, bikesApi, appointmentsApi } from '@/lib/api/resources'
import { ApiError } from '@/lib/api/client'
import { formatEuro, formatDateTime, bikeTypeLabel } from '@/lib/format'
import type { Bike, Forfait, Slot } from '@/lib/types/domain'

export default function ReserverPage() {
  return (
    <AppShell allow={['CLIENT']}>
      <BookingFlow />
    </AppShell>
  )
}

function BookingFlow() {
  const { token } = useAuth()
  const router = useRouter()

  const [forfaits, setForfaits] = useState<Forfait[]>([])
  const [bikes, setBikes] = useState<Bike[]>([])
  const [slots, setSlots] = useState<Slot[]>([])

  const [forfait, setForfait] = useState<Forfait | null>(null)
  const [slotId, setSlotId] = useState('')
  const [bikeId, setBikeId] = useState('')
  const [description, setDescription] = useState('')

  const [newBike, setNewBike] = useState({ brand: '', model: '', year: 2023, type: 'CLASSIC' })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const loadBikes = useCallback(async () => {
    if (!token) return
    const b = await bikesApi.list({ token })
    setBikes(b)
    if (b.length && !bikeId) setBikeId(b[0].id)
  }, [token, bikeId])

  useEffect(() => {
    forfaitsApi.list().then(setForfaits).catch(() => setError('Impossible de charger les forfaits'))
    loadBikes()
  }, [loadBikes])

  async function selectForfait(f: Forfait) {
    setForfait(f)
    setSlotId('')
    const s = await slotsApi.available(f.id)
    setSlots(s)
  }

  async function addBike(e: React.FormEvent) {
    e.preventDefault()
    if (!token) return
    const created = await bikesApi.create(
      { ...newBike, year: Number(newBike.year), type: newBike.type as Bike['type'] },
      { token },
    )
    setNewBike({ brand: '', model: '', year: 2023, type: 'CLASSIC' })
    await loadBikes()
    setBikeId(created.id)
  }

  async function confirm() {
    if (!token || !forfait || !slotId || !bikeId) return
    setError(null)
    setSubmitting(true)
    try {
      await appointmentsApi.create(
        { forfaitId: forfait.id, slotId, bikeId, operationDescription: description || undefined },
        { token },
      )
      router.push('/mes-rendez-vous')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur lors de la réservation')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8 lg:space-y-10">
      <PageHeader
        title="Réserver une intervention"
        description="Choisissez une prestation, un créneau et votre vélo."
      />

      <section>
        <SectionHeading step={1}>Choisissez une prestation</SectionHeading>
        <div className="grid gap-3 sm:grid-cols-3 lg:gap-4">
          {forfaits.map((f) => (
            <ChoiceCard key={f.id} selected={forfait?.id === f.id} onClick={() => selectForfait(f)}>
              <div className="flex items-center justify-between">
                <span className="font-medium text-white lg:text-lg">{f.name}</span>
                {forfait?.id === f.id && <Check className="size-4 text-[#22c55e]" />}
              </div>
              <p className="mt-1 text-sm text-white/45">{f.description}</p>
              <div className="mt-3 flex items-center justify-between text-sm lg:text-base">
                <span className="font-semibold text-[#22c55e]">{formatEuro(f.priceCents)}</span>
                <span className="flex items-center gap-1 text-white/40">
                  <Clock className="size-3.5" /> {f.durationMinutes} min
                </span>
              </div>
            </ChoiceCard>
          ))}
        </div>
      </section>

      {forfait && (
        <section>
          <SectionHeading step={2}>Choisissez un créneau</SectionHeading>
          {slots.length === 0 ? (
            <p className="text-sm text-white/50">Aucun créneau disponible pour cette prestation.</p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {slots.slice(0, 24).map((s) => (
                <SelectChip key={s.id} selected={slotId === s.id} onClick={() => setSlotId(s.id)}>
                  {formatDateTime(s.startsAt)}
                </SelectChip>
              ))}
            </div>
          )}
        </section>
      )}

      {forfait && slotId && (
        <section className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <Card>
            <SectionHeading step={3}>Votre vélo</SectionHeading>
            {bikes.length > 0 && (
              <SelectField
                label="Sélectionnez un vélo"
                value={bikeId}
                onChange={(e) => setBikeId(e.target.value)}
              >
                {bikes.map((b) => (
                  <option key={b.id} value={b.id} className="bg-[#0a0a0a]">
                    {b.brand} {b.model} — {bikeTypeLabel(b.type)}
                  </option>
                ))}
              </SelectField>
            )}
            <form onSubmit={addBike} className="mt-4 space-y-3 border-t border-white/5 pt-4">
              <p className="text-xs font-medium text-white/45">Ajouter un vélo</p>
              <div className="grid grid-cols-2 gap-2">
                <Field
                  label="Marque"
                  value={newBike.brand}
                  onChange={(e) => setNewBike({ ...newBike, brand: e.target.value })}
                />
                <Field
                  label="Modèle"
                  value={newBike.model}
                  onChange={(e) => setNewBike({ ...newBike, model: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field
                  label="Année"
                  type="number"
                  value={newBike.year}
                  onChange={(e) => setNewBike({ ...newBike, year: Number(e.target.value) })}
                />
                <SelectField
                  label="Type"
                  value={newBike.type}
                  onChange={(e) => setNewBike({ ...newBike, type: e.target.value })}
                >
                  <option value="CLASSIC" className="bg-[#0a0a0a]">Classique</option>
                  <option value="ELECTRIC" className="bg-[#0a0a0a]">Électrique (VAE)</option>
                  <option value="CARGO" className="bg-[#0a0a0a]">Cargo</option>
                  <option value="OTHER" className="bg-[#0a0a0a]">Autre</option>
                </SelectField>
              </div>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                disabled={!newBike.brand}
                className="border-white/15 text-white/80 hover:bg-white/5 hover:text-white"
              >
                Ajouter ce vélo
              </Button>
            </form>
          </Card>

          <Card>
            <SectionHeading step={4}>Décrivez le problème</SectionHeading>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              placeholder="Ex : les freins grincent, la chaîne saute…"
              className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#22c55e]/50 focus:ring-2 focus:ring-[#22c55e]/20 lg:text-base"
            />
            <div className="mt-4 rounded-lg border border-white/5 bg-white/5 p-3 text-sm lg:p-4 lg:text-base">
              <div className="flex justify-between">
                <span className="text-white/50">Prestation</span>
                <span className="font-medium text-white">{forfait.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Total</span>
                <span className="font-semibold text-[#22c55e]">{formatEuro(forfait.priceCents)}</span>
              </div>
            </div>
            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
            <Button
              onClick={confirm}
              variant="brand"
              size="lg"
              className="mt-4 w-full"
              disabled={submitting || !bikeId}
            >
              {submitting ? 'Réservation…' : 'Confirmer la réservation'}
            </Button>
          </Card>
        </section>
      )}
    </div>
  )
}
