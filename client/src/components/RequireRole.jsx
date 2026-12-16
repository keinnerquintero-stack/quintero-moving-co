import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../lib/auth.jsx'

// Client-side guard for a better experience. The API enforces the same rules.
export default function RequireRole({ role, children }) {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <p className="loading" role="status">Loading…</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/account'} replace />
  return children
}
