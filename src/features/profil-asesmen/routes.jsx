// Modul ProfilAsesmen (UC-04, UC-05), pemilik: Sarah.
// Tambah halaman baru di sini, jangan di App.jsx.
import ProfilAsesmenPage from './pages/ProfilAsesmenPage'
import DetailAbkPage from './pages/DetailAbkPage'

const profilasesmenFeature = {
  name: 'ProfilAsesmen',
  routes: [
    { path: '/guru/profil-asesmen', roles: ['guru'], layout: 'dash', element: <ProfilAsesmenPage /> },
    { path: '/guru/profil-asesmen/:id', roles: ['guru'], layout: 'dash', element: <DetailAbkPage /> },
  ],
  menu: {
    guru: [
      { to: '/guru/profil-asesmen', icon: 'ri-file-user-line', label: 'Profil & Asesmen ABK' },
    ],
  },
}

export default profilasesmenFeature
