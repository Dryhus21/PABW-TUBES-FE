import api from '../../services/api'

const V1_BASE = '/api/v1'

// TODO: Hapus daftar ABK seeder ini setelah endpoint GET /api/v1/abk tersedia di semua branch backend.
export const ABK_SEEDER_FALLBACK = [
  { id_abk: 1, nama: 'Farhan Maulana', nisn: '0051234001' },
  { id_abk: 2, nama: 'Sari Dewi', nisn: '0061234002' },
  { id_abk: 3, nama: 'Rizky Pratama', nisn: '0051234003' },
  { id_abk: 4, nama: 'Ayu Lestari', nisn: '0061234004' },
]

export const FREKUENSI_OPSI = [
  { value: 'mingguan', label: 'Mingguan' },
  { value: 'bulanan', label: 'Bulanan' },
  { value: 'semesteran', label: 'Semesteran' },
]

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

export function formatTanggal(iso) {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return String(iso)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

function ekstrakNamaFile(header, fallback) {
  if (!header) return fallback
  const match = String(header).match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i)
  return match?.[1] ? decodeURIComponent(match[1].trim()) : fallback
}

export async function unduhBerkasBlob(requestFn, defaultFilename) {
  try {
    const res = await requestFn()
    const blob = res?.data instanceof Blob ? res.data : new Blob([res?.data])
    const namaFile = ekstrakNamaFile(res?.headers?.['content-disposition'], defaultFilename)
    const url = window.URL.createObjectURL(blob)
    const tautan = document.createElement('a')
    tautan.href = url
    tautan.download = namaFile
    document.body.appendChild(tautan)
    tautan.click()
    tautan.remove()
    window.URL.revokeObjectURL(url)
    return namaFile
  } catch (err) {
    if (err?.response?.data instanceof Blob) {
      try {
        const teks = await err.response.data.text()
        const json = JSON.parse(teks)
        const errorBaru = new Error(json?.message || 'Gagal mengunduh berkas.')
        errorBaru.status = err.response.status
        errorBaru.response = { ...err.response, data: json }
        throw errorBaru
      } catch (parseErr) {
        if (parseErr?.response) throw parseErr
      }
    }
    throw err
  }
}

// Progres & Laporan ABK
export const ambilProgresAbk = (idAbk, config) =>
  api.get(`${V1_BASE}/abk/${idAbk}/progres`, config)

export const ambilDaftarLaporanAbk = (idAbk, params, config) =>
  api.get(`${V1_BASE}/abk/${idAbk}/laporan`, { params, ...config })

export const buatLaporanAbk = (idAbk, payload) =>
  api.post(`${V1_BASE}/abk/${idAbk}/laporan`, payload)

export const ambilDetailLaporan = (idLaporan, config) =>
  api.get(`${V1_BASE}/laporan/${idLaporan}`, config)

export const unduhPdfLaporan = (idLaporan) =>
  unduhBerkasBlob(
    () => api.get(`${V1_BASE}/laporan/${idLaporan}/unduh`, { responseType: 'blob' }),
    `laporan-perkembangan-${idLaporan}.pdf`
  )

export const tambahJadwalLaporan = (idLaporan, payload) =>
  api.post(`${V1_BASE}/laporan/${idLaporan}/jadwal`, payload)

export const hapusJadwalLaporan = (idLaporan, idJadwal) =>
  api.delete(`${V1_BASE}/laporan/${idLaporan}/jadwal/${idJadwal}`)

// Analitik Disnaker
export const ambilRingkasanAnalitik = (params, config) =>
  api.get(`${V1_BASE}/analitik/ringkasan`, { params, ...config })

export const ambilSebaranAnalitik = (config) =>
  api.get(`${V1_BASE}/analitik/sebaran`, config)

export const eksporCsvAnalitik = (params) =>
  unduhBerkasBlob(
    () => api.get(`${V1_BASE}/analitik/ekspor`, { params, responseType: 'blob' }),
    'analitik-inkluskill.csv'
  )

export const eksporExcelAnalitik = (params) =>
  unduhBerkasBlob(
    () => api.get(`${V1_BASE}/analitik/ekspor`, { params: { ...params, format: 'xls' }, responseType: 'blob' }),
    'analitik-inkluskill.xls'
  )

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
