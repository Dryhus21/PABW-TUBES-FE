// Modul Administrasi (UC-10), pemilik: Hafid.
// Tambah halaman baru di sini, jangan di App.jsx.
import AdministrasiPage from './pages/AdministrasiPage'

const administrasiFeature = {
  name: 'Administrasi',
  routes: [
    { path: '/dinas/administrasi', roles: ['dinas'], layout: 'dash', element: <AdministrasiPage /> },
  ],
  menu: {
    dinas: [
      { to: '/dinas/administrasi', icon: 'ri-settings-4-line', label: 'Administrasi' },
    ],
  },
}

export default administrasiFeature
