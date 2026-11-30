import { createContext } from 'react'
import type { User } from '../types'

export type RegisterPayload = {
  name: string
  email: string
  phone: string
  password: string
  password_confirmation: string
  partner_type: 'individual' | 'professional'
  consent: boolean
  show_phone: boolean
  show_email: boolean
  company_name?: string
  registration_number?: string
  professional_document?: File | null
}

export type AuthContextValue = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (payload: RegisterPayload) => Promise<string | null>
  verifyEmail: (token: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
