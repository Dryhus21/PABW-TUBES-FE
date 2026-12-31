// Daftar semua modul fitur. File ini diubah ketua saja.
import akun from './akun/routes'
import profilAsesmen from './profil-asesmen/routes'
import administrasi from './administrasi/routes'
import persetujuan from './persetujuan/routes'
import pelatihan from './pelatihan/routes'
import portofolioValidasi from './portofolio-validasi/routes'
import karier from './karier/routes'
import penyaluran from './penyaluran/routes'
import pelaporan from './pelaporan/routes'

export const features = [
  akun,
  profilAsesmen,
  administrasi,
  persetujuan,
  pelatihan,
  portofolioValidasi,
  karier,
  penyaluran,
  pelaporan,
]

export const featureRoutes = features.flatMap((f) => f.routes)
export const featureMenu = (role) => features.flatMap((f) => f.menu?.[role] || [])
