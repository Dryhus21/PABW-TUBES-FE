// Modul Penyaluran (UC-19), pemilik: Dryhus.
// Tambah halaman baru di sini, jangan di App.jsx.
import PenyaluranPage from './pages/PenyaluranPage'

const penyaluranFeature = {
  name: 'Penyaluran',
  routes: [
    { path: '/dinas/penyaluran-kerja', roles: ['dinas'], layout: 'dash', element: <PenyaluranPage /> },
  ],
  menu: {
    dinas: [
      { to: '/dinas/penyaluran-kerja', icon: 'ri-hand-heart-line', label: 'Penyaluran & Penempatan' },
    ],
  },
}

export default penyaluranFeature
