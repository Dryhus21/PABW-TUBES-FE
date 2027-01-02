import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, EmptyState, ErrorState, ListRow, Segmented, Skeleton } from '../../../components/ui'
import { daftarNotifikasi, tandaiDibaca, tandaiSemuaDibaca } from '../api'
import { bacaGalat } from './galat'

const SARINGAN = [
  { value: 'semua', label: 'Semua' },
  { value: 'belum', label: 'Belum dibaca' },
]

// Contoh hasil: "5 menit yang lalu".
function waktuRelatif(tanggal) {
  const detik = Math.round((new Date(tanggal).getTime() - Date.now()) / 1000)
  const format = new Intl.RelativeTimeFormat('id', { numeric: 'auto' })
  if (Math.abs(detik) < 60) return 'baru saja'
  if (Math.abs(detik) < 3600) return format.format(Math.round(detik / 60), 'minute')
  if (Math.abs(detik) < 86400) return format.format(Math.round(detik / 3600), 'hour')
  return format.format(Math.round(detik / 86400), 'day')
}

export default function TabNotifikasi() {
  const navigate = useNavigate()
  const [saring, setSaring] = useState('semua')
  const [daftar, setDaftar] = useState(null)
  const [halaman, setHalaman] = useState({ kini: 1, akhir: 1 })
  const [gagalMuat, setGagalMuat] = useState('')
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)

  const muat = useCallback(async (page = 1) => {
    setGagalMuat(''); setGalat('')
    if (page === 1) setDaftar(null)
    const params = { page }
    if (saring === 'belum') params['filter[dibaca]'] = 'false'
    try {
      const res = await daftarNotifikasi(params)
      const d = res.data.data
      setDaftar((lama) => (page === 1 ? d.data : [...(lama || []), ...d.data]))
      setHalaman({ kini: d.current_page, akhir: d.last_page })
    } catch (err) {
      if (page === 1) setGagalMuat(bacaGalat(err).pesan)
      else setGalat(bacaGalat(err).pesan)
    }
  }, [saring])

  useEffect(() => { muat(1) }, [muat])

  const buka = async (n) => {
    try {
      if (!n.status_baca) await tandaiDibaca(n.id_notifikasi)
    } catch (err) {
      setGalat(bacaGalat(err).pesan)
      return
    }
    if (n.url_tujuan?.startsWith('/')) navigate(n.url_tujuan)
    else setDaftar((lama) => lama.map((x) => (x.id_notifikasi === n.id_notifikasi ? { ...x, status_baca: true } : x)))
  }

  const bacaSemua = async () => {
    setSibuk(true)
    try {
      await tandaiSemuaDibaca()
      await muat(1)
    } catch (err) {
      setGalat(bacaGalat(err).pesan)
    } finally {
      setSibuk(false)
    }
  }

  let isi
  if (gagalMuat) isi = <ErrorState text={gagalMuat} onRetry={() => muat(1)} />
  else if (!daftar) isi = <Card padded><Skeleton height={160} /></Card>
  else if (daftar.length === 0) isi = <EmptyState icon="ri-notification-off-line" title="Belum ada notifikasi" />
  else {
    isi = (
      <Card>
        {daftar.map((n) => (
          <ListRow
            key={n.id_notifikasi}
            icon={n.status_baca ? 'ri-notification-3-line' : 'ri-notification-3-fill'}
            title={n.status_baca ? n.judul : <strong>{n.judul}</strong>}
            meta={`${n.pesan} · ${waktuRelatif(n.waktu_kirim)}`}
            onClick={() => buka(n)}
          />
        ))}
      </Card>
    )
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {galat && <Alert tone="danger">{galat}</Alert>}
      <Segmented label="Saring notifikasi" options={SARINGAN} value={saring} onChange={setSaring} />
      <Button variant="secondary" size="sm" icon="ri-check-double-line" loading={sibuk} onClick={bacaSemua}>Tandai semua dibaca</Button>
      {isi}
      {daftar && halaman.kini < halaman.akhir && (
        <Button variant="ghost" onClick={() => muat(halaman.kini + 1)}>Muat lebih banyak</Button>
      )}
    </div>
  )
}
