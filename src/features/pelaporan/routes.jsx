// Modul Pelaporan (UC-11, UC-12, UC-20), pemilik: Hafid.
// Tambah halaman baru di sini, jangan di App.jsx.
import DinasAnalitikPage from './pages/DinasAnalitikPage'
import GuruPelaporanPage from './pages/GuruPelaporanPage'
import OrangTuaPelaporanPage from './pages/OrangTuaPelaporanPage'

const pelaporanFeature = {
  name: 'Pelaporan',
  routes: [
    { path: '/guru/pelaporan', roles: ['guru'], layout: 'dash', element: <GuruPelaporanPage /> },
    { path: '/orangtua/pelaporan', roles: ['orang_tua'], layout: 'mobile', element: <OrangTuaPelaporanPage /> },
    { path: '/dinas/pelaporan', roles: ['dinas'], layout: 'dash', element: <DinasAnalitikPage /> },
  ],
  menu: {
    guru: [
      { to: '/guru/pelaporan', icon: 'ri-bar-chart-box-line', label: 'Laporan Perkembangan' },
    ],
    orang_tua: [
      { to: '/orangtua/pelaporan', icon: 'ri-bar-chart-box-line', label: 'Laporan Anak' },
    ],
    dinas: [
      { to: '/dinas/pelaporan', icon: 'ri-bar-chart-box-line', label: 'Laporan & Analitik' },
    ],
  },
}

export default pelaporanFeature
