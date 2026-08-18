import { apiFetch } from './client'
import type {
  Appointment,
  AppUser,
  Bike,
  Forfait,
  Slot,
  Zone,
} from '@/lib/types/domain'

type Auth = { token: string }

// ── Zones ──────────────────────────────────────────────
export const zonesApi = {
  list: () => apiFetch<Zone[]>('/zones'),
  create: (
    data: Pick<Zone, 'name' | 'postalCodes'> &
      Partial<Pick<Zone, 'boundary' | 'color'>>,
    { token }: Auth,
  ) => apiFetch<Zone>('/zones', { method: 'POST', body: JSON.stringify(data) }, { token }),
  update: (
    id: string,
    data: Partial<Pick<Zone, 'name' | 'postalCodes' | 'boundary' | 'color'>>,
    { token }: Auth,
  ) => apiFetch<Zone>(`/zones/${id}`, { method: 'PUT', body: JSON.stringify(data) }, { token }),
  remove: (id: string, { token }: Auth) =>
    apiFetch<{ deleted: boolean }>(`/zones/${id}`, { method: 'DELETE' }, { token }),
}

// ── Forfaits ───────────────────────────────────────────
export const forfaitsApi = {
  list: (zoneId?: string) =>
    apiFetch<Forfait[]>(`/forfaits${zoneId ? `?zoneId=${zoneId}` : ''}`),
  listAdmin: ({ token }: Auth) => apiFetch<Forfait[]>('/forfaits/admin', {}, { token }),
  create: (
    data: {
      name: string
      description?: string
      durationMinutes: number
      priceCents: number
      zoneId: string
    },
    { token }: Auth,
  ) => apiFetch<Forfait>('/forfaits', { method: 'POST', body: JSON.stringify(data) }, { token }),
  remove: (id: string, { token }: Auth) =>
    apiFetch<Forfait>(`/forfaits/${id}`, { method: 'DELETE' }, { token }),
}

// ── Bikes ──────────────────────────────────────────────
export const bikesApi = {
  list: ({ token }: Auth) => apiFetch<Bike[]>('/bikes', {}, { token }),
  create: (
    data: { brand: string; model: string; year: number; type: Bike['type'] },
    { token }: Auth,
  ) => apiFetch<Bike>('/bikes', { method: 'POST', body: JSON.stringify(data) }, { token }),
  remove: (id: string, { token }: Auth) =>
    apiFetch<{ deleted: boolean }>(`/bikes/${id}`, { method: 'DELETE' }, { token }),
}

// ── Slots ──────────────────────────────────────────────
export const slotsApi = {
  available: (forfaitId: string, zoneId?: string) =>
    apiFetch<Slot[]>(`/slots?forfaitId=${forfaitId}${zoneId ? `&zoneId=${zoneId}` : ''}`),
}

// ── Appointments ───────────────────────────────────────
export const appointmentsApi = {
  create: (
    data: {
      forfaitId: string
      slotId: string
      bikeId: string
      operationDescription?: string
    },
    { token }: Auth,
  ) =>
    apiFetch<Appointment>('/appointments', { method: 'POST', body: JSON.stringify(data) }, { token }),
  mine: ({ token }: Auth) => apiFetch<Appointment[]>('/appointments/mine', {}, { token }),
  assigned: ({ token }: Auth) => apiFetch<Appointment[]>('/appointments/assigned', {}, { token }),
  all: ({ token }: Auth) => apiFetch<Appointment[]>('/appointments', {}, { token }),
  assign: (id: string, technicianId: string, { token }: Auth) =>
    apiFetch<Appointment>(
      `/appointments/${id}/assign`,
      { method: 'PATCH', body: JSON.stringify({ technicianId }) },
      { token },
    ),
  updateStatus: (
    id: string,
    body: { status: Appointment['status']; technicianComment?: string },
    { token }: Auth,
  ) =>
    apiFetch<Appointment>(
      `/appointments/${id}/status`,
      { method: 'PATCH', body: JSON.stringify(body) },
      { token },
    ),
  cancel: (id: string, reason: string | undefined, { token }: Auth) =>
    apiFetch<Appointment>(
      `/appointments/${id}/cancel`,
      { method: 'PATCH', body: JSON.stringify({ reason }) },
      { token },
    ),
}

// ── Users (admin) ──────────────────────────────────────
export const usersApi = {
  list: (role: string | undefined, { token }: Auth) =>
    apiFetch<AppUser[]>(`/users${role ? `?role=${role}` : ''}`, {}, { token }),
  createTechnician: (
    data: {
      email: string
      password: string
      firstName: string
      lastName: string
      phone?: string
      zoneId?: string
    },
    { token }: Auth,
  ) =>
    apiFetch<AppUser>(
      '/users/technicians',
      { method: 'POST', body: JSON.stringify(data) },
      { token },
    ),
  setActive: (id: string, active: boolean, { token }: Auth) =>
    apiFetch<AppUser>(
      `/users/${id}/${active ? 'activate' : 'deactivate'}`,
      { method: 'PATCH' },
      { token },
    ),
  assignZone: (id: string, zoneId: string | null, { token }: Auth) =>
    apiFetch<AppUser>(
      `/users/${id}/zone`,
      { method: 'PATCH', body: JSON.stringify({ zoneId }) },
      { token },
    ),
}
