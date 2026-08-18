/** Types alignés sur le contrat OpenAPI de homecyclhome-api (Swagger : /api/docs) */

export type UserRole = 'CLIENT' | 'TECHNICIAN' | 'ADMIN'

export interface RegisterInput {
  email: string
  password: string
  firstName: string
  lastName: string
  role?: UserRole
}

export interface LoginInput {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
}

export interface AuthResponse {
  accessToken: string
  user: AuthUser
}

export interface HealthResponse {
  status: string
  timestamp: string
  services: { database: 'up' | 'down' }
}
