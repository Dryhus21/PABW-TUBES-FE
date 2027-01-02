import { Routes, Route, Navigate } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'
import MobileLayout from './layouts/MobileLayout'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import { featureRoutes } from './features'
import UiKit from './pages/UiKit'
import ContohHalamanDaftar from './components/ui/contoh/ContohHalamanDaftar'
import ContohBerandaHP from './components/ui/contoh/ContohBerandaHP'

import Landing from './pages/Landing'
import Login from './pages/auth/Login'

const pub  = (el, transparent = false) => <PublicLayout transparentHeader={transparent}>{el}</PublicLayout>
const dash = (el, roles) => (
  <ProtectedRoute allowedRoles={roles}>
    <DashboardLayout>{el}</DashboardLayout>
  </ProtectedRoute>
)
const mobile = (el, roles) => (
  <ProtectedRoute allowedRoles={roles}>
    <MobileLayout>{el}</MobileLayout>
  </ProtectedRoute>
)

const DASHBOARD_PATH = {
  guru: '/guru/profil-asesmen',
  orang_tua: '/orangtua/pelaporan',
  dinas: '/dinas/pelaporan',
}

function getDashboardPath(user) {
  if (!user) return '/'
  return DASHBOARD_PATH[user.role] || '/'
}

export default function App() {
  const { user } = useAuth()

  const guardPublic = (el) => {
    if (user) return <Navigate to={getDashboardPath(user)} replace />
    return el
  }

  return (
    <Routes>
      {/* Public */}
      <Route path="/"         element={guardPublic(pub(<Landing />, true))} />
      <Route path="/login"    element={guardPublic(<Login />)} />

      {/* Modul baru */}
      {featureRoutes.map((r) => (
        <Route
          key={r.path}
          path={r.path}
          element={r.layout === 'public' ? guardPublic(r.element) : r.layout === 'mobile' ? mobile(r.element, r.roles) : dash(r.element, r.roles)}
        />
      ))}

      {/* Galeri UI kit, hanya saat npm run dev */}
      {import.meta.env.DEV && <>
        <Route path="/ui-kit" element={<UiKit />} />
        <Route path="/ui-kit/contoh" element={<DashboardLayout demoUser={{ name: 'Ahmad Fauzi', role: 'dinas' }}><ContohHalamanDaftar /></DashboardLayout>} />
        <Route path="/ui-kit/contoh-hp" element={<MobileLayout demoUser={{ name: 'Siti Aminah', role: 'orang_tua' }}><ContohBerandaHP /></MobileLayout>} />
      </>}

      {/* Redirect role */}
      <Route path="/guru"     element={<Navigate to="/guru/profil-asesmen" replace />} />
      <Route path="/orangtua" element={<Navigate to="/orangtua/pelaporan" replace />} />
      <Route path="/dinas"    element={<Navigate to="/dinas/pelaporan" replace />} />

      <Route path="*" element={<Navigate to={user ? getDashboardPath(user) : '/'} replace />} />
    </Routes>
  )
}
