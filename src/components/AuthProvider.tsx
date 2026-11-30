import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from '../context/authContext'
import type { RegisterPayload } from '../context/authContext'
import { api, getToken, setToken } from '../lib/api'
import type { User } from '../types'

type MeResponse = { data: User }
type LoginResponse = { token: string; user: User }
type RegisterResponse = {
  message: string
  user: User
  verification_token?: string
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  async function refresh(): Promise<void> {
    if (getToken() === null) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      const response = await api<MeResponse>('/me')
      setUser(response.data)
    } catch {
      setToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  async function login(email: string, password: string): Promise<void> {
    const response = await api<LoginResponse>('/login', {
      method: 'POST',
      body: { email, password },
    })

    setToken(response.token)
    setUser(response.user)
  }

  async function register(payload: RegisterPayload): Promise<string | null> {
    const form = new FormData()
    form.append('name', payload.name)
    form.append('email', payload.email)
    form.append('phone', payload.phone)
    form.append('password', payload.password)
    form.append('password_confirmation', payload.password_confirmation)
    form.append('partner_type', payload.partner_type)
    form.append('consent', '1')
    form.append('show_phone', payload.show_phone ? '1' : '0')
    form.append('show_email', payload.show_email ? '1' : '0')

    if (payload.partner_type === 'professional') {
      form.append('company_name', payload.company_name ?? '')
      form.append('registration_number', payload.registration_number ?? '')

      if (payload.professional_document !== null && payload.professional_document !== undefined) {
        form.append('professional_document', payload.professional_document)
      }
    }

    const response = await api<RegisterResponse>('/register', { method: 'POST', body: form })
    return response.verification_token ?? null
  }

  async function verifyEmail(token: string): Promise<void> {
    await api('/email/verify', { method: 'POST', body: { token } })
    await refresh()
  }

  async function logout(): Promise<void> {
    try {
      await api('/logout', { method: 'POST' })
    } finally {
      setToken(null)
      setUser(null)
    }
  }

  const value = useMemo(() => ({
    user,
    loading,
    login,
    register,
    verifyEmail,
    logout,
    refresh,
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
