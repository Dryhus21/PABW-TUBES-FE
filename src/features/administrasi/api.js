import api from '../../services/api'

const ADMIN_BASE = '/api/v1/admin'

export function isAbortError(err) {
  return err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError' || err?.name === 'AbortError'
}

export function ekstrakPaginasi(res) {
  const payload = res?.data?.data
  if (Array.isArray(payload)) {
    return {
      items: payload,
      meta: { current_page: 1, last_page: 1, total: payload.length, per_page: payload.length || 15 },
    }
  }
  const items = Array.isArray(payload?.data) ? payload.data : []
  return {
    items,
    meta: {
      current_page: Number(payload?.current_page) || 1,
      last_page: Number(payload?.last_page) || 1,
      total: Number(payload?.total) || items.length,
      per_page: Number(payload?.per_page) || 15,
    },
  }
}

export function ekstrakError(err, fallback = 'Terjadi kesalahan saat memproses permintaan.') {
  const resData = err?.response?.data
  const rawErrors = resData?.errors
  const fieldErrors = {}
  if (rawErrors && typeof rawErrors === 'object') {
    for (const [kunci, nilai] of Object.entries(rawErrors)) {
      fieldErrors[kunci] = Array.isArray(nilai) ? nilai[0] : String(nilai ?? '')
    }
  }
  const message = resData?.message || err?.message || fallback
  return {
    status: err?.response?.status ?? null,
    message,
    fieldErrors,
  }
}

// Pengguna
export const ambilPengguna = (params, config) =>
  api.get(`${ADMIN_BASE}/pengguna`, { params, ...config })

export const detailPengguna = (id, config) =>
  api.get(`${ADMIN_BASE}/pengguna/${id}`, config)

export const buatPengguna = (payload) =>
  api.post(`${ADMIN_BASE}/pengguna`, payload)

export const ubahPengguna = (id, payload) =>
  api.put(`${ADMIN_BASE}/pengguna/${id}`, payload)

export const ubahStatusPengguna = (id, payload) =>
  api.patch(`${ADMIN_BASE}/pengguna/${id}/status`, payload)

export const resetPasswordPengguna = (id) =>
  api.post(`${ADMIN_BASE}/pengguna/${id}/reset-password`)

export const kirimUlangUndanganPengguna = (id) =>
  api.post(`${ADMIN_BASE}/pengguna/${id}/kirim-ulang-undangan`)

// Sekolah
export const ambilSekolah = (params, config) =>
  api.get(`${ADMIN_BASE}/sekolah`, { params, ...config })

export const buatSekolah = (payload) =>
  api.post(`${ADMIN_BASE}/sekolah`, payload)

export const ubahSekolah = (id, payload) =>
  api.put(`${ADMIN_BASE}/sekolah/${id}`, payload)

export const verifikasiSekolah = (id, payload) =>
  api.patch(`${ADMIN_BASE}/sekolah/${id}/verifikasi`, payload)

// Master data
export const ambilMasterData = (kategori, params, config) =>
  api.get(`${ADMIN_BASE}/master/${encodeURIComponent(kategori)}`, { params, ...config })

export const buatMasterData = (kategori, payload) =>
  api.post(`${ADMIN_BASE}/master/${encodeURIComponent(kategori)}`, payload)

export const ubahMasterData = (kategori, id, payload) =>
  api.put(`${ADMIN_BASE}/master/${encodeURIComponent(kategori)}/${id}`, payload)

export const hapusMasterData = (kategori, id) =>
  api.delete(`${ADMIN_BASE}/master/${encodeURIComponent(kategori)}/${id}`)

export const imporMasterData = (kategori, file) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post(`${ADMIN_BASE}/master/${encodeURIComponent(kategori)}/impor`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

// Keterampilan & Rubrik
export const ambilKeterampilan = (params, config) =>
  api.get(`${ADMIN_BASE}/keterampilan`, { params, ...config })

export const buatKeterampilan = (payload) =>
  api.post(`${ADMIN_BASE}/keterampilan`, payload)

export const ubahKeterampilan = (id, payload) =>
  api.put(`${ADMIN_BASE}/keterampilan/${id}`, payload)

export const ambilRubrik = (params, config) =>
  api.get(`${ADMIN_BASE}/rubrik`, { params, ...config })

export const buatRubrik = (payload) =>
  api.post(`${ADMIN_BASE}/rubrik`, payload)

export const ubahRubrik = (id, payload) =>
  api.put(`${ADMIN_BASE}/rubrik/${id}`, payload)

// Log aktivitas
export const ambilLogAktivitas = (params, config) =>
  api.get(`${ADMIN_BASE}/log-aktivitas`, { params, ...config })
