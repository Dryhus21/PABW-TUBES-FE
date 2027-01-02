import api from '../../services/api'

// Fungsi pemanggil endpoint modul Pelatihan (UC-13, UC-14).

// Instance axios bawaannya JSON, jadi unggah berkas harus menyebut multipart.
const multipart = { headers: { 'Content-Type': 'multipart/form-data' } }
const formData = (isi) => {
  const fd = new FormData()
  Object.entries(isi).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') fd.append(k, v) })
  return fd
}

// Modul pelatihan
export const daftarModul = (params) => api.get('/api/v1/modul-pelatihan', { params })
export const ambilModul = (id) => api.get(`/api/v1/modul-pelatihan/${id}`)
export const buatModul = (data) => api.post('/api/v1/modul-pelatihan', data)
export const ubahModul = (id, data) => api.put(`/api/v1/modul-pelatihan/${id}`, data)
export const unggahMateri = (id, berkas) => api.post(`/api/v1/modul-pelatihan/${id}/materi`, formData({ berkas }), multipart)
export const terbitkanModul = (id) => api.post(`/api/v1/modul-pelatihan/${id}/terbitkan`)
export const arsipkanModul = (id) => api.post(`/api/v1/modul-pelatihan/${id}/arsipkan`)

// Kebutuhan TNA (Disnaker)
export const daftarTna = (params) => api.get('/api/v1/kebutuhan-tna', { params })
export const buatTna = (data) => api.post('/api/v1/kebutuhan-tna', data)

// Jadwal dan hasil pelatihan
export const daftarJadwal = (params) => api.get('/api/v1/jadwal-pelatihan', { params })
export const buatJadwal = (data) => api.post('/api/v1/jadwal-pelatihan', data)
export const ubahJadwal = (id, data) => api.put(`/api/v1/jadwal-pelatihan/${id}`, data)
export const pesertaJadwal = (id) => api.get(`/api/v1/jadwal-pelatihan/${id}/peserta`)
export const simpanHasil = (id, data) => api.put(`/api/v1/jadwal-pelatihan/${id}/hasil`, data)
export const unggahDokumentasi = (idHasil, berkas) => api.post(`/api/v1/hasil-pelatihan/${idHasil}/dokumentasi`, formData({ berkas }), multipart)

// ABK dari modul ProfilAsesmen.
// TODO: hapus cadangan ini setelah GET /api/v1/abk (ProfilAsesmen) di-merge.
const ABK_SEEDER = [
  { id_abk: 1, nama: 'Farhan Maulana' }, { id_abk: 2, nama: 'Sari Dewi' },
  { id_abk: 3, nama: 'Rizky Pratama' }, { id_abk: 4, nama: 'Ayu Lestari' },
]
export const daftarAbk = () =>
  api.get('/api/v1/abk', { params: { per_page: 100 } })
    .then(res => res.data.data?.data ?? res.data.data)
    .catch(err => { if (err.response?.status === 404) return ABK_SEEDER; throw err })

// TODO: ganti dengan endpoint daftar guru kalau sudah ada. Untuk sementara sesuai data seeder.
export const GURU_SEEDER = [{ value: 2, label: 'Dita Rahayu' }, { value: 3, label: 'Budi Santoso' }]

export const formatTanggal = (t) =>
  t ? new Date(`${t.slice(0, 10)}T00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'

// Latihan di rumah
export const daftarModulOrtu = (idAbk, params) => api.get(`/api/v1/abk/${idAbk}/modul-ortu`, { params })
export const buatModulOrtu = (idAbk, data) => api.post(`/api/v1/abk/${idAbk}/modul-ortu`, data)
export const ubahStatusModulOrtu = (id, status) => api.patch(`/api/v1/modul-ortu/${id}/status`, { status })
export const daftarLog = (id) => api.get(`/api/v1/modul-ortu/${id}/log`)
export const buatLog = (id, { catatan, berkas }) => api.post(`/api/v1/modul-ortu/${id}/log`, formData({ catatan, berkas }), multipart)

// Alamat berkas yang tersimpan di backend (butuh: php artisan storage:link).
export const urlBerkas = (path) =>
  !path ? null : path.startsWith('http') ? path : `${api.defaults.baseURL}/storage/${path}`

export const pesanError = (err) => err?.response?.data?.message || 'Terjadi kesalahan. Periksa koneksi lalu coba lagi.'
