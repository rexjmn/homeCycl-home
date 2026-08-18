export function formatEuro(cents: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(cents / 100)
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso))
}

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  PENDING: { label: 'En attente', className: 'bg-amber-500/15 text-amber-400 border border-amber-500/25' },
  CONFIRMED: { label: 'Confirmée', className: 'bg-blue-500/15 text-blue-400 border border-blue-500/25' },
  IN_PROGRESS: { label: 'En cours', className: 'bg-purple-500/15 text-purple-400 border border-purple-500/25' },
  COMPLETED: { label: 'Terminée', className: 'bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/25' },
  CANCELLED: { label: 'Annulée', className: 'bg-red-500/15 text-red-400 border border-red-500/25' },
}

export function statusMeta(status: string) {
  return STATUS_LABELS[status] ?? { label: status, className: 'bg-white/10 text-white/60 border border-white/10' }
}

const BIKE_LABELS: Record<string, string> = {
  CLASSIC: 'Vélo classique',
  ELECTRIC: 'Vélo électrique (VAE)',
  CARGO: 'Vélo cargo',
  OTHER: 'Autre',
}

export function bikeTypeLabel(type: string): string {
  return BIKE_LABELS[type] ?? type
}
