import api from '../../services/api'

// Penyaluran (UC-19)
export const daftarPenyaluran = (params) => api.get('/api/v1/penyaluran', { params })
export const detailPenyaluran = (id) => api.get(`/api/v1/penyaluran/${id}`)
export const kirimPenyaluran = (id_shortlist) => api.post('/api/v1/penyaluran', { id_shortlist })
export const catatKeputusan = (id, payload) => api.patch(`/api/v1/penyaluran/${id}/status`, payload)
export const catatPenempatan = (id, payload) => api.post(`/api/v1/penyaluran/${id}/penempatan`, payload)
export const batalkanPenempatan = (id, alasan) => api.patch(`/api/v1/penempatan/${id}/batal`, { alasan })

// Data pendukung dari modul Karier
export const daftarLowonganDiterbitkan = (params) => api.get('/api/v1/lowongan', {
  params: { status: 'diterbitkan', ...params },
})
export const daftarShortlistLowongan = (idLowongan, params) => api.get(`/api/v1/lowongan/${idLowongan}/shortlist`, { params })
