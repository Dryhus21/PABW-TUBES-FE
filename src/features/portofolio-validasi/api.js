import api from '../../services/api'

// Fungsi pemanggil endpoint modul PortofolioValidasi (UC-06, UC-08, UC-09).

// Instance axios bawaannya JSON, jadi unggah berkas harus menyebut multipart.
const multipart = { headers: { 'Content-Type': 'multipart/form-data' } }
const formData = (isi) => {
  const fd = new FormData()
  Object.entries(isi).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') fd.append(k, v) })
  return fd
}

// Portofolio dan bukti
export const ambilPortofolio = (idAbk) => api.get(`/api/v1/abk/${idAbk}/portofolio`)
export const daftarBukti = (idAbk, params) => api.get(`/api/v1/abk/${idAbk}/bukti`, { params })
export const ambilBukti = (id) => api.get(`/api/v1/bukti/${id}`)
export const unggahBukti = (idAbk, data) => api.post(`/api/v1/abk/${idAbk}/bukti`, formData(data), multipart)
export const gantiBukti = (id, data) => api.post(`/api/v1/bukti/${id}`, formData({ ...data, _method: 'PUT' }), multipart)
export const hapusBukti = (id) => api.delete(`/api/v1/bukti/${id}`)
export const ajukanBukti = (id) => api.post(`/api/v1/bukti/${id}/ajukan`)
export const tarikValidasi = (id) => api.post(`/api/v1/validasi/${id}/tarik`)

// Verifikasi (Disnaker)
export const daftarValidasi = (params) => api.get('/api/v1/validasi', { params })
export const ambilValidasi = (id) => api.get(`/api/v1/validasi/${id}`)
export const putuskanValidasi = (id, data) => api.post(`/api/v1/validasi/${id}/putuskan`, data)

// TODO: hapus data cadangan setelah GET /api/v1/abk (ProfilAsesmen) di-merge.
const ABK_SEEDER = [
  { id_abk: 1, nama: 'Farhan Maulana' }, { id_abk: 2, nama: 'Sari Dewi' },
  { id_abk: 3, nama: 'Rizky Pratama' }, { id_abk: 4, nama: 'Ayu Lestari' },
]
export const daftarAbk = () =>
  api.get('/api/v1/abk', { params: { per_page: 100 } })
    .then(res => res.data.data?.data ?? res.data.data)
    .catch(err => { if (err.response?.status === 404) return ABK_SEEDER; throw err })

// TODO: hapus data cadangan setelah GET /api/v1/admin/keterampilan (Administrasi) di-merge.
const KETERAMPILAN_SEEDER = [
  { id_keterampilan: 1, nama_keterampilan: 'Menjahit' }, { id_keterampilan: 2, nama_keterampilan: 'Tata Boga' },
  { id_keterampilan: 3, nama_keterampilan: 'Laundry' }, { id_keterampilan: 4, nama_keterampilan: 'Komputer Dasar' },
]
export const daftarKeterampilan = () =>
  api.get('/api/v1/admin/keterampilan', { params: { per_page: 100 } })
    .then(res => res.data.data?.data ?? res.data.data)
    .catch(err => { if ([403, 404].includes(err.response?.status)) return KETERAMPILAN_SEEDER; throw err })

// Alamat berkas yang tersimpan di backend (butuh: php artisan storage:link).
export const urlBerkas = (path) => (path ? `${api.defaults.baseURL}/storage/${path}` : null)

export const formatTanggal = (t) =>
  t ? new Date(`${t.slice(0, 10)}T00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'

export const pesanError = (err) => err?.response?.data?.message || 'Terjadi kesalahan. Periksa koneksi lalu coba lagi.'
