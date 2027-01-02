import api from '../../services/api'

// Mitra industri (UC-16)
export const daftarMitra = (params) => api.get('/api/v1/mitra-industri', { params })
export const detailMitra = (id) => api.get(`/api/v1/mitra-industri/${id}`)
export const tambahMitra = (payload) => api.post('/api/v1/mitra-industri', payload)
export const ubahMitra = (id, payload) => api.put(`/api/v1/mitra-industri/${id}`, payload)
export const ubahStatusMitra = (id, status_kerja_sama) => api.patch(`/api/v1/mitra-industri/${id}/status`, { status_kerja_sama })

// Lowongan kerja (UC-17)
export const daftarLowongan = (params) => api.get('/api/v1/lowongan', { params })
export const detailLowongan = (id) => api.get(`/api/v1/lowongan/${id}`)
export const tambahLowongan = (payload) => api.post('/api/v1/lowongan', payload)
export const ubahLowongan = (id, payload) => api.put(`/api/v1/lowongan/${id}`, payload)
export const hapusLowongan = (id) => api.delete(`/api/v1/lowongan/${id}`)
export const terbitkanLowongan = (id) => api.post(`/api/v1/lowongan/${id}/terbitkan`)
export const tutupLowongan = (id) => api.post(`/api/v1/lowongan/${id}/tutup`)
export const simpanKriteria = (id, kriteria) => api.put(`/api/v1/lowongan/${id}/kriteria`, { kriteria })

// Matching, kandidat, dan shortlist (UC-18)
export const daftarKandidat = (id, params) => api.get(`/api/v1/lowongan/${id}/kandidat`, { params })
export const daftarShortlist = (id, params) => api.get(`/api/v1/lowongan/${id}/shortlist`, { params })
export const tambahShortlist = (id, id_abk) => api.post(`/api/v1/lowongan/${id}/shortlist`, { id_abk })
export const batalkanShortlist = (id, idAbk) => api.delete(`/api/v1/lowongan/${id}/shortlist/${idAbk}`)

// Rekomendasi dan minat pekerjaan (UC-15)
export const rekomendasiPekerjaan = (idAbk, params) => api.get(`/api/v1/abk/${idAbk}/rekomendasi-pekerjaan`, { params })
export const daftarMinatPekerjaan = (idAbk, params) => api.get(`/api/v1/abk/${idAbk}/minat-pekerjaan`, { params })
export const tambahMinatPekerjaan = (idAbk, payload) => api.post(`/api/v1/abk/${idAbk}/minat-pekerjaan`, payload)

// Riwayat penyaluran ABK (modul Penyaluran)
export const riwayatPenyaluran = (idAbk, params) => api.get(`/api/v1/abk/${idAbk}/penyaluran`, { params })

// Daftar ABK untuk pilihan siswa/anak. Endpoint ini milik modul ProfilAsesmen.
export const daftarAbk = (params) => api.get('/api/v1/abk', { params })
