// Modul Karier (UC-15, UC-16, UC-17, UC-18), pemilik: Dryhus.
// Tambah halaman baru di sini, jangan di App.jsx.
import KarierPage from './pages/KarierPage'

const karierFeature = {
  name: 'Karier',
  routes: [
    { path: '/dinas/karier', roles: ['dinas'], layout: 'dash', element: <KarierPage /> },
    { path: '/guru/karier', roles: ['guru'], layout: 'dash', element: <KarierPage /> },
    { path: '/orangtua/karier', roles: ['orang_tua'], layout: 'mobile', element: <KarierPage /> },
  ],
  menu: {
    guru: [
      { to: '/guru/karier', icon: 'ri-briefcase-4-line', label: 'Rekomendasi Pekerjaan' },
    ],
    orang_tua: [
      { to: '/orangtua/karier', icon: 'ri-briefcase-4-line', label: 'Rekomendasi Pekerjaan' },
    ],
    dinas: [
      { to: '/dinas/karier', icon: 'ri-briefcase-4-line', label: 'Mitra, Lowongan & Matching' },
    ],
  },
}

export default karierFeature
