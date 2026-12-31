// Modul Akun (UC-01, UC-02, UC-03), pemilik: Sarah.
// Tambah halaman baru di sini, jangan di App.jsx.
import AkunPage from './pages/AkunPage'

const akunFeature = {
  name: 'Akun',
  routes: [
    { path: '/guru/akun', roles: ['guru'], layout: 'dash', element: <AkunPage /> },
    { path: '/dinas/akun', roles: ['dinas'], layout: 'dash', element: <AkunPage /> },
    { path: '/orangtua/akun', roles: ['orang_tua'], layout: 'mobile', element: <AkunPage /> },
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
