import api from '../../services/api'

// Semua endpoint modul ProfilAsesmen (UC-04, UC-05).
const berkas = (nama, file) => {
  const fd = new FormData()
  fd.append(nama, file)
  return fd
}
const multipart = { headers: { 'Content-Type': 'multipart/form-data' } }

export const daftarAbk = (params) => api.get('/api/v1/abk', { params })
export const detailAbk = (id) => api.get(`/api/v1/abk/${id}`)
export const tambahAbk = (data) => api.post('/api/v1/abk', data)
export const ubahAbk = (id, data) => api.put(`/api/v1/abk/${id}`, data)
export const ubahStatusAbk = (id, status_profil) => api.patch(`/api/v1/abk/${id}/status`, { status_profil })
export const unggahDokumen = (id, file) => api.post(`/api/v1/abk/${id}/dokumen`, berkas('dokumen', file), multipart)
export const daftarRubrik = () => api.get('/api/v1/rubrik')
export const daftarAsesmen = (idAbk) => api.get(`/api/v1/abk/${idAbk}/asesmen`)
export const buatAsesmen = (idAbk, data) => api.post(`/api/v1/abk/${idAbk}/asesmen`, data)
export const detailAsesmen = (id) => api.get(`/api/v1/asesmen/${id}`)
export const ubahAsesmen = (id, data) => api.put(`/api/v1/asesmen/${id}`, data)
export const unggahBukti = (id, idDetail, file) =>
  api.post(`/api/v1/asesmen/${id}/detail/${idDetail}/bukti`, berkas('file_bukti', file), multipart)
export const kirimAsesmen = (id) => api.post(`/api/v1/asesmen/${id}/kirim`)
