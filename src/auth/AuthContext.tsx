import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type AuthUser = { id: number; username: string; displayName?: string; avatar?: string; surveyCompleted?: boolean; role: 'user' | 'admin' }
type AuthContextValue = {
  user: AuthUser | null; loading: boolean
  login: (username: string, password: string, remember: boolean) => Promise<void>
  register: (username: string, password: string, remember: boolean) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}
const AuthContext = createContext<AuthContextValue | null>(null)
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { ...init, headers: { 'Content-Type': 'application/json', 'X-Frosti-Request': '1', ...init?.headers } })
  if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.error ?? 'İşlem tamamlanamadı.') }
  return response.status === 204 ? undefined as T : response.json()
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const refreshUser = async () => { const data = await api<{ user: AuthUser | null }>('/api/auth/me'); setUser(data.user) }
  useEffect(() => { refreshUser().catch(() => setUser(null)).finally(() => setLoading(false)) }, [])
  const authenticate = async (mode: 'login' | 'register', username: string, password: string, remember: boolean) => {
    const data = await api<{ user: AuthUser }>(`/api/auth/${mode}`, { method: 'POST', body: JSON.stringify({ username, password, remember }) })
    setUser(data.user)
  }
  return <AuthContext.Provider value={{ user, loading, refreshUser, login: (...args) => authenticate('login', ...args), register: (...args) => authenticate('register', ...args), logout: async () => { await api('/api/auth/logout', { method: 'POST' }); setUser(null) } }}>{children}</AuthContext.Provider>
}
export const useAuth = () => { const value = useContext(AuthContext); if (!value) throw new Error('AuthProvider eksik'); return value }
