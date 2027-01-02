// Modul Akun (UC-01, UC-02, UC-03), pemilik: Sarah.
// Tambah halaman baru di sini, jangan di App.jsx.
import AktivasiPage from './pages/AktivasiPage'
import AkunPage from './pages/AkunPage'
import LupaPasswordPage from './pages/LupaPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'

const akunFeature = {
  name: 'Akun',
  routes: [
    { path: '/guru/akun', roles: ['guru'], layout: 'dash', element: <AkunPage /> },
    { path: '/dinas/akun', roles: ['dinas'], layout: 'dash', element: <AkunPage /> },
    { path: '/orangtua/akun', roles: ['orang_tua'], layout: 'mobile', element: <AkunPage /> },
    { path: '/aktivasi', layout: 'public', element: <AktivasiPage /> },
    { path: '/lupa-password', layout: 'public', element: <LupaPasswordPage /> },
    { path: '/reset-password', layout: 'public', element: <ResetPasswordPage /> },
  ],
  menu: {
    guru: [
      { to: '/guru/akun', icon: 'ri-user-settings-line', label: 'Akun & Notifikasi' },
    ],
    orang_tua: [
      { to: '/orangtua/akun', icon: 'ri-user-settings-line', label: 'Akun & Notifikasi' },
    ],
    dinas: [
      { to: '/dinas/akun', icon: 'ri-user-settings-line', label: 'Akun & Notifikasi' },
    ],
  },
}

export default akunFeature
