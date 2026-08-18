/**
 * Client HTTP centralisé — toutes les requêtes API passent par ici.
 * @see ../AGENTS.md
 */

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:4000'

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export interface ApiClientOptions {
  token?: string | null
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  options: ApiClientOptions = {},
): Promise<T> {
  const url = `${API_BASE}/api/v1${path.startsWith('/') ? path : `/${path}`}`

  const headers = new Headers(init.headers)
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json')
  }
  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`)
  }

  const response = await fetch(url, { ...init, headers })

  if (!response.ok) {
    let message = `Erreur API (${response.status})`
    let details: unknown
    try {
      details = await response.json()
      if (details && typeof details === 'object' && 'message' in details) {
        message = String((details as { message: unknown }).message)
      }
    } catch {
      // ignore parse errors
    }
    throw new ApiError(response.status, message, details)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export { API_BASE }
