// Mengubah error dari backend menjadi { pesan, kolom } untuk ditampilkan di form.
export function bacaGalat(err) {
  const body = err?.response?.data
  const rinci = body?.errors || body?.data || {}
  const kolom = {}
  Object.entries(rinci).forEach(([nama, isi]) => {
    kolom[nama] = Array.isArray(isi) ? isi[0] : isi
  })
  return { pesan: body?.message || 'Tidak bisa terhubung ke server. Coba lagi.', kolom }
}
