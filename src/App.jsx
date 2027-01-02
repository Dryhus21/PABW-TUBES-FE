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
import Register from './pages/auth/Register'

// Guru
import GuruDashboard     from './pages/guru/Dashboard'
import GuruSiswa         from './pages/guru/DaftarSiswa'
import GuruProfilSiswa   from './pages/guru/ProfilSiswa'
import GuruHeatmap       from './pages/guru/Heatmap'
import GuruModul         from './pages/guru/ModulAjar'
import GuruPengajuan     from './pages/guru/LaporanPengajuan'

// Orang Tua
import OrangtDashboard   from './pages/orangtua/Dashboard'
import OrangtAnak        from './pages/orangtua/ProfilAnak'
import OrangtGaleri      from './pages/orangtua/Galeri'
import OrangtModul       from './pages/orangtua/PanduanLatihan'
import OrangtAktivitas   from './pages/orangtua/LaporanAktivitas'

// Dinas
import DinasDashboard    from './pages/dinas/Dashboard'
import DinasSiswa        from './pages/dinas/DatabaseABK'
import DinasProfilABK    from './pages/dinas/ProfilABK'
import DinasPengajuan    from './pages/dinas/Pengajuan'
import DinasPenyaluran   from './pages/dinas/Penyaluran'
import DinasPipeline     from './pages/dinas/Pipeline'
import DinasMitra        from './pages/dinas/KelolaMitra'
import DinasLowongan     from './pages/dinas/Lowongan'
import DinasPeta         from './pages/dinas/PetaSebaran'
import DinasMaster       from './pages/dinas/MasterData'
import DinasSekolah      from './pages/dinas/DaftarSekolah'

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

function getDashboardPath(user) {
  if (!user) return '/'
  if (user.role === 'orang_tua') return '/orangtua/dashboard'
  return `/${user.role}/dashboard`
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
      <Route path="/register" element={guardPublic(<Register />)} />

      {/* Guru */}
      <Route path="/guru/dashboard"   element={dash(<GuruDashboard />,   ['guru'])} />
      <Route path="/guru/siswa"       element={dash(<GuruSiswa />,       ['guru'])} />
      <Route path="/guru/siswa/:id"   element={dash(<GuruProfilSiswa />, ['guru'])} />
      <Route path="/guru/heatmap"     element={dash(<GuruHeatmap />,     ['guru'])} />
      <Route path="/guru/modul"       element={dash(<GuruModul />,       ['guru'])} />
      <Route path="/guru/pengajuan"   element={dash(<GuruPengajuan />,   ['guru'])} />

      {/* Orang Tua — Mobile Layout */}
      <Route path="/orangtua/dashboard"   element={mobile(<OrangtDashboard />,   ['orang_tua'])} />
      <Route path="/orangtua/anak"        element={mobile(<OrangtAnak />,        ['orang_tua'])} />
      <Route path="/orangtua/aktivitas"   element={mobile(<OrangtAktivitas />,   ['orang_tua'])} />
      <Route path="/orangtua/galeri"      element={mobile(<OrangtGaleri />,      ['orang_tua'])} />
      <Route path="/orangtua/modul"       element={mobile(<OrangtModul />,       ['orang_tua'])} />

      {/* Dinas */}
      <Route path="/dinas/dashboard"       element={dash(<DinasDashboard />, ['dinas'])} />
      <Route path="/dinas/siswa"           element={dash(<DinasSiswa />,     ['dinas'])} />
      <Route path="/dinas/siswa/:id"       element={dash(<DinasProfilABK />, ['dinas'])} />
      <Route path="/dinas/pengajuan"       element={dash(<DinasPengajuan />, ['dinas'])} />
      <Route path="/dinas/penyaluran"      element={dash(<DinasPenyaluran />,['dinas'])} />
      <Route path="/dinas/pipeline"        element={dash(<DinasPipeline />,  ['dinas'])} />
      <Route path="/dinas/mitra"           element={dash(<DinasMitra />,     ['dinas'])} />
      <Route path="/dinas/lowongan"        element={dash(<DinasLowongan />,  ['dinas'])} />
      <Route path="/dinas/peta"            element={dash(<DinasPeta />,      ['dinas'])} />
      <Route path="/dinas/master"          element={dash(<DinasMaster />,    ['dinas'])} />
      <Route path="/dinas/sekolah"         element={dash(<DinasSekolah />,   ['dinas'])} />

      {/* Modul baru (Fase 0) */}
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
      <Route path="/guru"     element={<Navigate to="/guru/dashboard" replace />} />
      <Route path="/orangtua" element={<Navigate to="/orangtua/dashboard" replace />} />
      <Route path="/dinas"    element={<Navigate to="/dinas/dashboard" replace />} />

      <Route path="*" element={<Navigate to={user ? getDashboardPath(user) : '/'} replace />} />
    </Routes>
  )
}
