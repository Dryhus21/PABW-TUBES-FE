import api from '../../services/api'

// Fungsi pemanggil endpoint modul Akun.

// Autentikasi
export const masuk = (data) => api.post('/api/v1/auth/login', data)
export const keluar = () => api.post('/api/v1/auth/logout')
export const aktivasiAkun = (data) => api.post('/api/v1/auth/aktivasi', data)
export const lupaPassword = (email) => api.post('/api/v1/auth/lupa-password', { email })
export const resetPassword = (data) => api.post('/api/v1/auth/reset-password', data)

// Profil akun
export const ambilProfil = () => api.get('/api/v1/me')
export const ubahProfil = (data) => api.put('/api/v1/me', data)
export const ubahPassword = (data) => api.put('/api/v1/me/password', data)
export const unggahFoto = (file) => {
  const form = new FormData()
  form.append('foto', file)
  return api.post('/api/v1/me/foto', form, { headers: { 'Content-Type': 'multipart/form-data' } })
}

// Notifikasi
export const daftarNotifikasi = (params) => api.get('/api/v1/notifikasi', { params })
export const jumlahBelumDibaca = () => api.get('/api/v1/notifikasi/jumlah-belum-dibaca')
export const tandaiDibaca = (id) => api.patch(`/api/v1/notifikasi/${id}/dibaca`)
export const tandaiSemuaDibaca = () => api.patch('/api/v1/notifikasi/dibaca-semua')
