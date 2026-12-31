// Modul Pelatihan (UC-13, UC-14), pemilik: Fariza.
// Tambah halaman baru di sini, jangan di App.jsx.
import PelatihanPage from './pages/PelatihanPage'

const pelatihanFeature = {
  name: 'Pelatihan',
  routes: [
    { path: '/guru/pelatihan', roles: ['guru'], layout: 'dash', element: <PelatihanPage /> },
    { path: '/dinas/pelatihan', roles: ['dinas'], layout: 'dash', element: <PelatihanPage /> },
    { path: '/orangtua/pelatihan', roles: ['orang_tua'], layout: 'mobile', element: <PelatihanPage /> },
  ],
  menu: {
    guru: [
      { to: '/guru/pelatihan', icon: 'ri-book-open-line', label: 'Pelatihan' },
    ],
    orang_tua: [
      { to: '/orangtua/pelatihan', icon: 'ri-book-open-line', label: 'Pelatihan' },
    ],
    dinas: [
      { to: '/dinas/pelatihan', icon: 'ri-book-open-line', label: 'Pelatihan' },
    ],
  },
}

export default pelatihanFeature
