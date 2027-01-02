export function formatTanggal(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatTanggalWaktu(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function keTanggalInput(value) {
  if (!value) return ''
  return String(value).slice(0, 10)
}

export function ambilError(err) {
  return {
    status: err?.response?.status,
    message: err?.response?.data?.message || err?.message || 'Terjadi kesalahan. Silakan coba lagi.',
    errors: err?.response?.data?.errors || {},
  }
}

export function pesanField(errors, key) {
  return errors?.[key]?.[0] || ''
}

export function isNotFound(err) {
  return err?.response?.status === 404
}
