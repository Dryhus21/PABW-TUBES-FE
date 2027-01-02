import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Button, Card, CardBody, CardHeader, EmptyState, ErrorState, ListRow, Modal, SelectField, Skeleton, StatusBadge,
} from '../../../components/ui'
import { ajukanBukti, daftarBukti, formatTanggal, hapusBukti, pesanError, tarikValidasi, urlBerkas } from '../api'
import BuktiFormModal from './BuktiFormModal'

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

// Status yang masih boleh diajukan atau diganti (mengikuti aturan backend).
const BOLEH_DIUBAH = ['belum_diajukan', 'perlu_perbaikan', 'perlu_unggah_ulang']

const KONFIRMASI = {
  ajukan: { judul: 'Ajukan validasi?', teks: 'Bukti akan dikirim ke Disnaker dan tidak bisa diganti selama menunggu.', tombol: 'Ya, ajukan', aksi: b => ajukanBukti(b.id_bukti), pesan: 'Bukti diajukan untuk divalidasi.' },
  tarik: { judul: 'Tarik pengajuan?', teks: 'Bukti kembali berstatus belum diajukan.', tombol: 'Ya, tarik', aksi: b => tarikValidasi(b.permintaan_validasi.id_permintaan), pesan: 'Pengajuan ditarik.' },
  hapus: { judul: 'Hapus bukti?', teks: 'Bukti yang dihapus tidak bisa dikembalikan.', tombol: 'Ya, hapus', aksi: b => hapusBukti(b.id_bukti), pesan: 'Bukti dihapus.' },
}

export default function KartuBukti({ idAbk, riwayat }) {
  const [status, setStatus] = useState('')
  const [bukti, setBukti] = useState(null)
  const [error, setError] = useState('')
  const [pesan, setPesan] = useState(null) // { tone, teks }
  const [form, setForm] = useState(null) // null = tertutup, {} = unggah, bukti = ganti
  const [konfirmasi, setKonfirmasi] = useState(null) // { jenis, bukti }
  const [proses, setProses] = useState(null) // id_bukti

  const muat = useCallback(() => {
    setBukti(null); setError('')
    daftarBukti(idAbk, { 'filter[status_validasi]': status || undefined })
      .then(res => setBukti(res.data.data))
      .catch(err => setError(pesanError(err)))
  }, [idAbk, status])
  useEffect(muat, [muat])

  const jalankan = async () => {
    const { jenis, bukti: b } = konfirmasi
    setKonfirmasi(null); setProses(b.id_bukti); setPesan(null)
    try {
      await KONFIRMASI[jenis].aksi(b)
      setPesan({ tone: 'success', teks: KONFIRMASI[jenis].pesan })
      muat()
    } catch (err) {
      setPesan({ tone: 'danger', teks: pesanError(err) })
    } finally {
      setProses(null)
    }
  }

  const tombol = (b, jenis, label, icon, variant = 'secondary') => (
    <Button size="sm" variant={variant} icon={icon} disabled={proses === b.id_bukti}
      onClick={() => setKonfirmasi({ jenis, bukti: b })}>{label}</Button>
  )

  return (
    <Card>
      <CardHeader title="Bukti kompetensi" actions={<>
        <SelectField aria-label="Status bukti" placeholder="Semua status" options={STATUS_OPSI}
          value={status} onChange={e => setStatus(e.target.value)} />
        <Button icon="ri-upload-2-line" onClick={() => { setPesan(null); setForm({}) }}>Unggah bukti</Button>
      </>} />
      <CardBody>
        {pesan && <Alert tone={pesan.tone}>{pesan.teks}</Alert>}
        {error && <ErrorState text={error} onRetry={muat} />}
        {!bukti && !error && <Skeleton height={80} />}
        {bukti?.length === 0 && <EmptyState title="Belum ada bukti" text="Bukti kompetensi siswa akan tampil di sini." />}
        {bukti?.map(b => (
          <ListRow key={b.id_bukti} icon={ikon(b.tipe_file)} title={b.keterangan || 'Tanpa keterangan'}
            meta={<>
              {b.keterampilan?.nama_keterampilan} · {formatTanggal(b.tgl_unggah)}
              {b.nama_file && <> · <a href={urlBerkas(b.nama_file)} target="_blank" rel="noreferrer">Lihat berkas</a></>}
              {b.permintaan_validasi?.catatan && <><br />Catatan Disnaker: {b.permintaan_validasi.catatan}</>}
              <span className="ik-row" style={{ flexWrap: 'wrap', marginTop: 'var(--ik-space-2)' }}>
                {BOLEH_DIUBAH.includes(b.status_validasi) && <>
                  {tombol(b, 'ajukan', 'Ajukan', 'ri-send-plane-line', 'primary')}
                  <Button size="sm" variant="secondary" icon="ri-edit-line" disabled={proses === b.id_bukti}
                    onClick={() => { setPesan(null); setForm(b) }}>Ganti</Button>
                </>}
                {b.status_validasi === 'menunggu_validasi' && b.permintaan_validasi && tombol(b, 'tarik', 'Tarik', 'ri-arrow-go-back-line')}
                {b.status_validasi === 'belum_diajukan' && tombol(b, 'hapus', 'Hapus', 'ri-delete-bin-line', 'danger')}
              </span>
            </>}
            trail={<StatusBadge status={b.status_validasi} />} />
        ))}
      </CardBody>

      {form && <BuktiFormModal idAbk={idAbk} bukti={form.id_bukti ? form : null} riwayat={riwayat} onClose={() => setForm(null)}
        onSelesai={teks => { setForm(null); setPesan({ tone: 'success', teks }); muat() }} />}

      <Modal open={!!konfirmasi} onClose={() => setKonfirmasi(null)} title={KONFIRMASI[konfirmasi?.jenis]?.judul ?? ''}
        footer={<>
          <Button variant="ghost" onClick={() => setKonfirmasi(null)}>Batal</Button>
          <Button variant={konfirmasi?.jenis === 'hapus' ? 'danger' : 'primary'} onClick={jalankan}>{KONFIRMASI[konfirmasi?.jenis]?.tombol}</Button>
        </>}>
        {KONFIRMASI[konfirmasi?.jenis]?.teks}
      </Modal>
    </Card>
  )
}
