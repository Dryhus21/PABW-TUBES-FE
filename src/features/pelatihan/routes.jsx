// Modul Pelatihan (UC-13, UC-14), pemilik: Fariza.
// Tambah halaman baru di sini, jangan di App.jsx.
import PelatihanPage from './pages/PelatihanPage'
import OrangTuaPelatihanPage from './pages/OrangTuaPelatihanPage'
import PesertaJadwalPage from './pages/PesertaJadwalPage'
import PanduanLatihanPage from './pages/PanduanLatihanPage'
import OrangTuaPanduanLatihanPage from './pages/OrangTuaPanduanLatihanPage'

const pelatihanFeature = {
  name: 'Pelatihan',
  routes: [
    { path: '/guru/pelatihan', roles: ['guru'], layout: 'dash', element: <PelatihanPage /> },
    { path: '/guru/pelatihan/jadwal/:id', roles: ['guru'], layout: 'dash', element: <PesertaJadwalPage /> },
    { path: '/guru/panduan-latihan', roles: ['guru'], layout: 'dash', element: <PanduanLatihanPage /> },
    { path: '/dinas/pelatihan', roles: ['dinas'], layout: 'dash', element: <PelatihanPage /> },
    { path: '/dinas/pelatihan/jadwal/:id', roles: ['dinas'], layout: 'dash', element: <PesertaJadwalPage /> },
    { path: '/orangtua/pelatihan', roles: ['orang_tua'], layout: 'mobile', element: <OrangTuaPelatihanPage /> },
    { path: '/orangtua/panduan-latihan', roles: ['orang_tua'], layout: 'mobile', element: <OrangTuaPanduanLatihanPage /> },
  ],
  menu: {
    guru: [
      { to: '/guru/pelatihan', icon: 'ri-book-open-line', label: 'Pelatihan' },
      { to: '/guru/panduan-latihan', icon: 'ri-home-heart-line', label: 'Panduan Latihan' },
    ],
    orang_tua: [
      { to: '/orangtua/pelatihan', icon: 'ri-book-open-line', label: 'Pelatihan' },
      { to: '/orangtua/panduan-latihan', icon: 'ri-home-heart-line', label: 'Panduan Latihan' },
    ],
    dinas: [
      { to: '/dinas/pelatihan', icon: 'ri-book-open-line', label: 'Pelatihan' },
    ],
  },
}

export default pelatihanFeature
