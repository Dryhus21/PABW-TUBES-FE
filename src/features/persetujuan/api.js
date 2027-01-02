import api from '../../services/api'

const V1_BASE = '/api/v1'

// TODO: Hapus daftar ABK seeder ini setelah endpoint GET /api/v1/abk tersedia di semua branch backend.
export const ABK_SEEDER_FALLBACK = [
  { id_abk: 1, nama: 'Farhan Maulana', nisn: '0051234001' },
  { id_abk: 2, nama: 'Sari Dewi', nisn: '0061234002' },
  { id_abk: 3, nama: 'Rizky Pratama', nisn: '0051234003' },
  { id_abk: 4, nama: 'Ayu Lestari', nisn: '0061234004' },
]

export const JENIS_DATA_OPSI = [
  { value: 'profil', label: 'Profil siswa & kebutuhan akomodasi' },
  { value: 'asesmen', label: 'Hasil asesmen perkembangan' },
  { value: 'portofolio', label: 'Portofolio & bukti keterampilan' },
]

export const JENIS_DATA_RINGKAS = {
  profil: 'Profil',
  asesmen: 'Asesmen',
  portofolio: 'Portofolio',
}

export const PIHAK_MELIHAT_LABEL = {
  guru: 'Guru pendamping',
  dinas: 'Disnaker',
}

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
  return {
    status: err?.response?.status ?? null,
    message: resData?.message || err?.message || fallback,
    fieldErrors,
  }
}

export function parseJenisData(nilai) {
  if (Array.isArray(nilai)) return nilai.map((v) => String(v).trim()).filter(Boolean)
  if (!nilai) return []
  return String(nilai)
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)
}

export function formatTanggal(iso) {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return String(iso)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatPeriode(mulai, selesai) {
  if (!mulai && !selesai) return 'Periode belum ditentukan'
  return `${formatTanggal(mulai)} – ${formatTanggal(selesai)}`
}

// Orang Tua
export const ambilDaftarPersetujuan = (params, config) =>
  api.get(`${V1_BASE}/persetujuan`, { params, ...config })

export const ambilDetailPersetujuan = (id, config) =>
  api.get(`${V1_BASE}/persetujuan/${id}`, config)

export const setujuiPersetujuan = (id, jenisData) =>
  api.post(`${V1_BASE}/persetujuan/${id}/setujui`, {
    jenis_data: Array.isArray(jenisData) ? jenisData.join(',') : jenisData,
  })

export const tolakPersetujuan = (id) =>
  api.post(`${V1_BASE}/persetujuan/${id}/tolak`)

export const cabutPersetujuan = (id) =>
  api.post(`${V1_BASE}/persetujuan/${id}/cabut`)

// Guru
export const ambilStatusPersetujuanAbk = (idAbk, config) =>
  api.get(`${V1_BASE}/abk/${idAbk}/status-persetujuan`, config)

export const ajukanPersetujuanAbk = (idAbk, payload) =>
  api.post(`${V1_BASE}/abk/${idAbk}/persetujuan`, payload)

export async function ambilDaftarAbkDenganFallback(config) {
  try {
    const res = await api.get(`${V1_BASE}/abk`, { params: { per_page: 100 }, ...config })
    const payload = res?.data?.data
    const items = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : []
    return { items, isFallback: false }
  } catch (err) {
    if (isAbortError(err)) throw err
    // TODO: Hapus fallback seeder ini saat endpoint GET /api/v1/abk sudah aktif di backend.
    return { items: ABK_SEEDER_FALLBACK, isFallback: true }
  }
}
