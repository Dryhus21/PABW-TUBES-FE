// Modul PortofolioValidasi (UC-06, UC-08, UC-09), pemilik: Fariza.
// Tambah halaman baru di sini, jangan di App.jsx.
import PortofolioValidasiPage from './pages/PortofolioValidasiPage'
import OrangTuaPortofolioPage from './pages/OrangTuaPortofolioPage'
import AntreanValidasiPage from './pages/AntreanValidasiPage'
import DetailValidasiPage from './pages/DetailValidasiPage'

const portofoliovalidasiFeature = {
  name: 'PortofolioValidasi',
  routes: [
    { path: '/guru/portofolio-validasi', roles: ['guru'], layout: 'dash', element: <PortofolioValidasiPage /> },
    { path: '/dinas/portofolio-validasi', roles: ['dinas'], layout: 'dash', element: <AntreanValidasiPage /> },
    { path: '/dinas/portofolio-validasi/:id', roles: ['dinas'], layout: 'dash', element: <DetailValidasiPage /> },
    { path: '/orangtua/portofolio', roles: ['orang_tua'], layout: 'mobile', element: <OrangTuaPortofolioPage /> },
  ],
  menu: {
    guru: [
      { to: '/guru/portofolio-validasi', icon: 'ri-award-line', label: 'Portofolio & Validasi' },
    ],
    orang_tua: [
      { to: '/orangtua/portofolio', icon: 'ri-award-line', label: 'Portofolio Anak' },
    ],
    dinas: [
      { to: '/dinas/portofolio-validasi', icon: 'ri-award-line', label: 'Validasi Kompetensi' },
    ],
  },
}

export default portofoliovalidasiFeature
