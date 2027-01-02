import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert, Button, Card, CardBody, DetailList, ErrorState, Modal, PageHeader, Segmented, Skeleton, StatusBadge,
} from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import { detailAbk, ubahStatusAbk, unggahDokumen } from '../api'
import TambahAbkSheet from '../components/TambahAbkSheet'
import TabAsesmen from '../components/TabAsesmen'

// Urutan status: draft -> aktif -> nonaktif.
const LANJUTAN = {
  draft: { status: 'aktif', label: 'Aktifkan', variant: 'primary' },
  aktif: { status: 'nonaktif', label: 'Nonaktifkan', variant: 'danger' },
}

export default function DetailAbkPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tab, setTab] = useState('profil')
  const [abk, setAbk] = useState(null)
  const [error, setError] = useState('')
  const [pesan, setPesan] = useState(null)   // { tone, teks }
  const [ubah, setUbah] = useState(false)
  const [konfirmasi, setKonfirmasi] = useState(false)
  const [proses, setProses] = useState(false)

  const muat = useCallback(async () => {
    setError('')
    try {
      const res = await detailAbk(id)
      setAbk(res.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Data ABK gagal dimuat.')
    }
  }, [id])

  useEffect(() => { muat() }, [muat])

  // Menjalankan aksi, lalu menampilkan hasilnya dan memuat ulang data.
  const jalankan = async (aksi, berhasil) => {
    setProses(true); setPesan(null)
    try {
      await aksi()
      setPesan({ tone: 'success', teks: berhasil })
      await muat()
    } catch (err) {
      const d = err.response?.data
      setPesan({ tone: 'danger', teks: d?.errors?.dokumen?.[0] || d?.message || 'Aksi gagal. Periksa koneksi ke server.' })
    } finally {
      setProses(false)
    }
  }

  const pilihDokumen = (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (file) jalankan(() => unggahDokumen(id, file), 'Dokumen berhasil diunggah.')
  }

  if (error) return <ErrorState text={error} onRetry={muat} />
  if (!abk) return <Skeleton />

  const pendamping = abk.id_guru === user.id_pengguna
  const lanjut = LANJUTAN[abk.status_profil]

  return (
    <>
      <PageHeader title={abk.nama} description={`NISN ${abk.nisn}`}
        onBack={() => navigate('/guru/profil-asesmen')}
        breadcrumbs={[{ label: 'Profil & Asesmen ABK', to: '/guru/profil-asesmen' }, { label: abk.nama }]}
        actions={pendamping && <>
          <Button variant="secondary" icon="ri-edit-line" onClick={() => { setPesan(null); setUbah(true) }}>Ubah</Button>
          {lanjut && <Button variant={lanjut.variant} disabled={proses} onClick={() => setKonfirmasi(true)}>{lanjut.label}</Button>}
        </>} />

      {pesan && <Alert tone={pesan.tone}>{pesan.teks}</Alert>}
      {!pendamping && <Alert tone="info">Hanya guru pendamping yang dapat mengubah data ini.</Alert>}

      <Segmented label="Bagian" value={tab} onChange={setTab}
        options={[{ value: 'profil', label: 'Profil' }, { value: 'asesmen', label: 'Asesmen' }]} />

      {tab === 'asesmen' && <TabAsesmen idAbk={id} pendamping={pendamping} />}

      {tab === 'profil' && <Card>
        <CardBody>
          <div className="ik-stack">
            <StatusBadge status={abk.status_profil} />
            <DetailList items={[
              { label: 'Tanggal lahir', value: abk.tgl_lahir },
              { label: 'Kategori kebutuhan', value: abk.kategori_kebutuhan },
              { label: 'Minat', value: abk.minat },
              { label: 'Kemampuan awal', value: abk.kemampuan_awal },
              { label: 'Kebutuhan akomodasi', value: abk.kebutuhan_akomodasi },
              { label: 'Sekolah', value: abk.nama_sekolah },
              { label: 'Guru pendamping', value: abk.nama_guru },
              { label: 'Orang tua', value: abk.nama_orang_tua },
              { label: 'Dokumen pendukung', value: abk.dokumen_pendukung ? 'Sudah diunggah' : 'Belum ada' },
            ]} />
            {pendamping && (
              <label>
                Unggah dokumen pendukung (PDF, JPG, atau PNG, maksimal 10 MB)
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" disabled={proses} onChange={pilihDokumen} />
              </label>
            )}
          </div>
        </CardBody>
      </Card>}

      <TambahAbkSheet open={ubah} abk={abk} onClose={() => setUbah(false)}
        onSaved={() => { setPesan({ tone: 'success', teks: 'Profil berhasil diubah.' }); muat() }} />

      <Modal open={konfirmasi} onClose={() => setKonfirmasi(false)} title={`${lanjut?.label} profil ini?`}
        footer={<>
          <Button variant="ghost" onClick={() => setKonfirmasi(false)}>Batal</Button>
          <Button variant={lanjut?.variant} onClick={() => {
            setKonfirmasi(false)
            jalankan(() => ubahStatusAbk(id, lanjut.status), 'Status profil berhasil diubah.')
          }}>Ya, lanjutkan</Button>
        </>}>
        Status <b>{abk.nama}</b> akan menjadi {lanjut?.status}. Perubahan ini tidak bisa dikembalikan.
      </Modal>
    </>
  )
}
