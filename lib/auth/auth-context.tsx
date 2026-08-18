'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { login as loginRequest, register as registerRequest } from '@/lib/api/auth'
import type { AuthUser, LoginInput, RegisterInput } from '@/lib/types/api'

const STORAGE_KEY = 'hch.auth'

interface StoredAuth {
  token: string
  user: AuthUser
}

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  loading: boolean
  login: (input: LoginInput) => Promise<AuthUser>
  register: (input: RegisterInput) => Promise<AuthUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<StoredAuth | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setAuth(JSON.parse(raw) as StoredAuth)
    } catch {
      // ignore corrupted storage
    }
    setLoading(false)
  }, [])

  const persist = useCallback((value: StoredAuth | null) => {
    setAuth(value)
    if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    else localStorage.removeItem(STORAGE_KEY)
  }, [])

  const login = useCallback(
    async (input: LoginInput) => {
      const res = await loginRequest(input)
      persist({ token: res.accessToken, user: res.user })
      return res.user
    },
    [persist],
  )

  const register = useCallback(
    async (input: RegisterInput) => {
      const res = await registerRequest(input)
      persist({ token: res.accessToken, user: res.user })
      return res.user
    },
    [persist],
  )

  const logout = useCallback(() => persist(null), [persist])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: auth?.user ?? null,
      token: auth?.token ?? null,
      loading,
      login,
      register,
      logout,
    }),
    [auth, loading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>')
  return ctx
}
