import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const HOME_BY_ROLE = {
  guru: '/guru/profil-asesmen',
  orang_tua: '/orangtua/pelaporan',
  dinas: '/dinas/pelaporan',
}

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role))
    return <Navigate to={HOME_BY_ROLE[user.role] || '/'} replace />
  return children
}
