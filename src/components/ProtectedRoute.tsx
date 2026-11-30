import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../hooks/useAuth'

type Props = {
  children: ReactNode
  roles?: string[]
}

export function ProtectedRoute({ children, roles }: Props) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="container page-state">Chargement de votre session…</div>
  }

  if (user == null) {
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />
  }

  if (roles !== undefined && !roles.some((slug) => (user.roles ?? []).some((role) => role.slug === slug))) {
    return <Navigate to="/espace" replace />
  }

  return <>{children}</>
}
