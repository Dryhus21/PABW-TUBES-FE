import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert, Button, Card, CardBody, CardHeader, DetailList, ErrorState, Modal, PageHeader,
  Skeleton, StatusBadge,
} from '../ui'
import { daftarMitra, detailLowongan, terbitkanLowongan, tutupLowongan } from '../api'
import { ambilError, formatTanggal } from '../utils'
import KriteriaEditor from '../components/KriteriaEditor'
import KandidatShortlist from '../components/KandidatShortlist'
import LowonganFormSheet from '../components/LowonganFormSheet'

export default function DetailLowonganPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [lowongan, setLowongan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [mitraList, setMitraList] = useState([])
  const [success, setSuccess] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [actionLoading, setActionLoading] = useState(null)

  const [editOpen, setEditOpen] = useState(false)
  const [confirmTutupOpen, setConfirmTutupOpen] = useState(false)
  const [tutupError, setTutupError] = useState(null)

  const muat = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await detailLowongan(id)
      setLowongan(res.data.data)
    } catch (err) {
      setError(ambilError(err).message)
    } finally {
      setLoading(false)
    }
  }

  const muatMitra = async () => {
    try {
      const res = await daftarMitra({ per_page: 100 })
      setMitraList(res.data.data?.data || [])
    } catch {
      setMitraList([])
    }
  }

  useEffect(() => {
    muat()
    muatMitra()
  }, [id])

  const terbitkan = async () => {
    setActionLoading('terbitkan')
    setActionError(null)
    setSuccess(null)
    try {
      await terbitkanLowongan(id)
      setSuccess('Lowongan berhasil diterbitkan.')
      await muat()
    } catch (err) {
      setActionError(ambilError(err).message)
    } finally {
      setActionLoading(null)
    }
  }

  const konfirmasiTutup = async () => {
    setActionLoading('tutup')
    setTutupError(null)
    try {
      await tutupLowongan(id)
      setSuccess('Lowongan berhasil ditutup.')
      setConfirmTutupOpen(false)
      await muat()
    } catch (err) {
      setTutupError(ambilError(err).message)
    } finally {
      setActionLoading(null)
    }
  }

  const sumberMitra = mitraList.length > 0 ? mitraList : (lowongan?.mitra ? [lowongan.mitra] : [])
  const mitraOptions = sumberMitra
    .filter((m) => m.status_kerja_sama === 'aktif' || m.id_mitra === lowongan?.id_mitra)
    .map((m) => ({
      value: String(m.id_mitra),
      label: `${m.nama_perusahaan}${m.status_kerja_sama === 'nonaktif' ? ' (nonaktif)' : ''}`,
    }))

  const aksiHeader = lowongan && (
    <>
      {lowongan.status === 'draft' && (
        <Button variant="secondary" icon="ri-edit-line" onClick={() => setEditOpen(true)}>
          Ubah lowongan
        </Button>
      )}
      {lowongan.status === 'draft' && (
        <Button
          icon="ri-send-plane-line"
          loading={actionLoading === 'terbitkan'}
          onClick={terbitkan}
        >
          Terbitkan
        </Button>
      )}
      {lowongan.status === 'diterbitkan' && (
        <Button
          variant="danger"
          icon="ri-lock-line"
          onClick={() => { setConfirmTutupOpen(true); setTutupError(null) }}
        >
          Tutup lowongan
        </Button>
      )}
    </>
  )

  return (
    <div className="ik-stack">
      <PageHeader
        onBack={() => navigate('/dinas/karier')}
        breadcrumbs={[
          { label: 'Karier', to: '/dinas/karier' },
          { label: lowongan?.posisi || 'Detail lowongan' },
        ]}
        title={lowongan?.posisi || 'Detail lowongan'}
        description={lowongan
          ? `${lowongan.mitra?.nama_perusahaan || '-'} · ${lowongan.lokasi || '-'}`
          : 'Memuat detail lowongan...'}
        actions={aksiHeader}
      />

      {success && <Alert tone="success">{success}</Alert>}
      {actionError && <Alert tone="danger">{actionError}</Alert>}

      {loading && (
        <Card padded>
          <div className="ik-stack">
            <Skeleton width="40%" height={22} />
            <Skeleton height={16} />
            <Skeleton width="70%" height={16} />
            <Skeleton width="55%" height={16} />
          </div>
        </Card>
      )}

      {!loading && error && (
        <ErrorState text={error} onRetry={muat} />
      )}

      {!loading && !error && lowongan && (
        <div className="ik-stack">
          <Card>
            <CardHeader
              title="Informasi lowongan"
              subtitle="Lowongan hanya dapat diubah saat berstatus draf."
              actions={<StatusBadge status={lowongan.status} />}
            />
            <CardBody>
              <DetailList
                items={[
                  { label: 'Posisi', value: lowongan.posisi || '-' },
                  { label: 'Mitra', value: lowongan.mitra?.nama_perusahaan || '-' },
                  { label: 'Lokasi', value: lowongan.lokasi || '-' },
                  { label: 'Kuota', value: `${lowongan.kuota} orang` },
                  { label: 'Sisa kuota', value: `${lowongan.sisa_kuota} orang` },
                  { label: 'Batas waktu', value: formatTanggal(lowongan.batas_waktu) },
                  { label: 'Akomodasi', value: lowongan.akomodasi || '-' },
                  { label: 'Tugas', value: lowongan.tugas || '-' },
                  { label: 'Kualifikasi', value: lowongan.kualifikasi || '-' },
                ]}
              />
            </CardBody>
          </Card>

          <KriteriaEditor
            lowonganId={lowongan.id_lowongan}
            initialKriteria={lowongan.kriteria || []}
            onSaved={muat}
          />

          <KandidatShortlist lowonganId={lowongan.id_lowongan} />
        </div>
      )}

      <LowonganFormSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        lowongan={lowongan}
        mitraOptions={mitraOptions}
        onSaved={(pesan) => { setSuccess(pesan); setEditOpen(false); muat() }}
      />

      <Modal
        open={confirmTutupOpen}
        onClose={() => { if (actionLoading !== 'tutup') setConfirmTutupOpen(false) }}
        title="Tutup lowongan ini?"
        footer={(
          <>
            <Button variant="ghost" onClick={() => setConfirmTutupOpen(false)} disabled={actionLoading === 'tutup'}>
              Batal
            </Button>
            <Button variant="danger" loading={actionLoading === 'tutup'} onClick={konfirmasiTutup}>
              Ya, tutup
            </Button>
          </>
        )}
      >
        <div className="ik-stack">
          {tutupError && <Alert tone="danger">{tutupError}</Alert>}
          <p>
            Lowongan <b>{lowongan?.posisi}</b> tidak akan muncul lagi di rekomendasi. Kandidat yang sudah
            disalurkan tetap tercatat.
          </p>
        </div>
      </Modal>
    </div>
  )
}
