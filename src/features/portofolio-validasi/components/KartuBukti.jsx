import { useCallback, useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, EmptyState, ErrorState, ListRow, SelectField, Skeleton, StatusBadge } from '../../../components/ui'
import { daftarBukti, formatTanggal, pesanError, urlBerkas } from '../api'

const STATUS_OPSI = [
  { value: 'belum_diajukan', label: 'Belum diajukan' },
  { value: 'menunggu_validasi', label: 'Menunggu validasi' },
  { value: 'terverifikasi', label: 'Terverifikasi' },
  { value: 'perlu_perbaikan', label: 'Perlu perbaikan' },
  { value: 'perlu_unggah_ulang', label: 'Perlu unggah ulang' },
  { value: 'ditolak', label: 'Ditolak' },
]

const ikon = tipe => tipe?.startsWith('image/') ? 'ri-image-line'
  : tipe?.startsWith('video/') ? 'ri-video-line' : 'ri-file-text-line'

export default function KartuBukti({ idAbk }) {
  const [status, setStatus] = useState('')
  const [bukti, setBukti] = useState(null)
  const [error, setError] = useState('')

  const muat = useCallback(() => {
    setBukti(null); setError('')
    daftarBukti(idAbk, { 'filter[status_validasi]': status || undefined })
      .then(res => setBukti(res.data.data))
      .catch(err => setError(pesanError(err)))
  }, [idAbk, status])
  useEffect(muat, [muat])

  return (
    <Card>
      <CardHeader title="Bukti kompetensi" actions={
        <SelectField aria-label="Status bukti" placeholder="Semua status" options={STATUS_OPSI}
          value={status} onChange={e => setStatus(e.target.value)} />
      } />
      <CardBody>
        {error && <ErrorState text={error} onRetry={muat} />}
        {!bukti && !error && <Skeleton height={80} />}
        {bukti?.length === 0 && <EmptyState title="Belum ada bukti" text="Bukti kompetensi siswa akan tampil di sini." />}
        {bukti?.map(b => (
          <ListRow key={b.id_bukti} icon={ikon(b.tipe_file)} title={b.keterangan || 'Tanpa keterangan'}
            meta={<>
              {b.keterampilan?.nama_keterampilan} · {formatTanggal(b.tgl_unggah)}
              {b.nama_file && <> · <a href={urlBerkas(b.nama_file)} target="_blank" rel="noreferrer">Lihat berkas</a></>}
              {b.permintaan_validasi?.catatan && <><br />Catatan Disnaker: {b.permintaan_validasi.catatan}</>}
            </>}
            trail={<StatusBadge status={b.status_validasi} />} />
        ))}
      </CardBody>
    </Card>
  )
}
