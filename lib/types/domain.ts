/** Types métier alignés sur le contrat OpenAPI de l'API (Swagger : /api/docs). */

export type BikeType = 'CLASSIC' | 'ELECTRIC' | 'CARGO' | 'OTHER'

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'

export interface Zone {
  id: string
  name: string
  postalCodes: string[]
  /** Périmètre géographique : liste d'anneaux, chacun étant une liste de points [lat, lng]. */
  boundary?: number[][][] | null
  color?: string | null
}

export interface Forfait {
  id: string
  name: string
  description?: string | null
  durationMinutes: number
  priceCents: number
  isActive?: boolean
  zoneId: string
  zone?: { id: string; name: string }
}

export interface Bike {
  id: string
  brand: string
  model: string
  year: number
  type: BikeType
}

export interface Slot {
  id: string
  zoneId: string
  forfaitId: string
  startsAt: string
  endsAt: string
  isBooked: boolean
}

export interface AppUser {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string | null
  role: 'CLIENT' | 'TECHNICIAN' | 'ADMIN'
  isActive: boolean
  zoneId?: string | null
  createdAt: string
}

export interface Appointment {
  id: string
  status: AppointmentStatus
  scheduledAt: string
  operationDescription?: string | null
  technicianComment?: string | null
  cancelReason?: string | null
  photoUrls: string[]
  forfait?: { id: string; name: string; priceCents: number; durationMinutes: number }
  zone?: { id: string; name: string }
  slot?: { id: string; startsAt: string; endsAt: string }
  bike?: { id: string; brand: string; model: string; type: BikeType }
  client?: { id: string; firstName: string; lastName: string; email: string }
  technician?: { id: string; firstName: string; lastName: string } | null
}
