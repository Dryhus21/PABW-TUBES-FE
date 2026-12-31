// Modul Pelaporan (UC-11, UC-12, UC-20), pemilik: Hafid.
// Tambah halaman baru di sini, jangan di App.jsx.
import PelaporanPage from './pages/PelaporanPage'

const pelaporanFeature = {
  name: 'Pelaporan',
  routes: [
    { path: '/guru/pelaporan', roles: ['guru'], layout: 'dash', element: <PelaporanPage /> },
    { path: '/orangtua/pelaporan', roles: ['orang_tua'], layout: 'mobile', element: <PelaporanPage /> },
    { path: '/dinas/pelaporan', roles: ['dinas'], layout: 'dash', element: <PelaporanPage /> },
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
