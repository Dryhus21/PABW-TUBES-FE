// Modul Persetujuan (UC-07), pemilik: Hafid.
// Tambah halaman baru di sini, jangan di App.jsx.
import PersetujuanPage from './pages/PersetujuanPage'

const persetujuanFeature = {
  name: 'Persetujuan',
  routes: [
    { path: '/orangtua/persetujuan', roles: ['orang_tua'], layout: 'mobile', element: <PersetujuanPage /> },
  ],
  menu: {
    orang_tua: [
      { to: '/orangtua/persetujuan', icon: 'ri-shield-check-line', label: 'Persetujuan Data' },
    ],
  },
}

export default persetujuanFeature
