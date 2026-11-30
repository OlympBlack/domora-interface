import { useContext } from 'react'
import { AuthContext } from '../context/authContext'

export function useAuth() {
  const context = useContext(AuthContext)

  if (context === null) {
    throw new Error('useAuth doit être utilisé dans AuthProvider.')
  }

  return context
}

export function hasRole(roles: { slug: string }[] | undefined, slug: string): boolean {
  return roles?.some((role) => role.slug === slug) ?? false
}

export function isAdmin(roles: { slug: string }[] | undefined): boolean {
  return ['moderator', 'functional_admin', 'technical_admin', 'super_admin'].some((slug) => hasRole(roles, slug))
}
