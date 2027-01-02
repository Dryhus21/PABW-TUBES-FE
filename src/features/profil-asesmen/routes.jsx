// Modul ProfilAsesmen (UC-04, UC-05), pemilik: Sarah.
// Tambah halaman baru di sini, jangan di App.jsx.
import ProfilAsesmenPage from './pages/ProfilAsesmenPage'
import DetailAbkPage from './pages/DetailAbkPage'
import ProfilAnakPage from './pages/ProfilAnakPage'

const profilasesmenFeature = {
  name: 'ProfilAsesmen',
  routes: [
    { path: '/guru/profil-asesmen', roles: ['guru'], layout: 'dash', element: <ProfilAsesmenPage /> },
    { path: '/guru/profil-asesmen/:id', roles: ['guru'], layout: 'dash', element: <DetailAbkPage /> },
    { path: '/orangtua/profil-anak', roles: ['orang_tua'], layout: 'mobile', element: <ProfilAnakPage /> },
  ],
  menu: {
    orang_tua: [
      { to: '/orangtua/profil-anak', icon: 'ri-user-heart-line', label: 'Profil anak' },
    ],
    guru: [
      { to: '/guru/profil-asesmen', icon: 'ri-file-user-line', label: 'Profil & Asesmen ABK' },
    ],
  },
}

export default profilasesmenFeature
