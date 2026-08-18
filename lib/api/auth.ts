import type { AuthResponse, LoginInput, RegisterInput, HealthResponse } from '@/lib/types/api'
import { apiFetch } from './client'

export function register(data: RegisterInput) {
  return apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function login(data: LoginInput) {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function getMe(token: string) {
  return apiFetch('/auth/me', {}, { token })
}

export function getHealth() {
  return apiFetch<HealthResponse>('/health')
}
