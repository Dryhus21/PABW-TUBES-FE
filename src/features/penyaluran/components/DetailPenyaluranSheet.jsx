import { useEffect, useState } from 'react'
import {
  Alert, Button, Card, CardBody, CardHeader, DetailList, ErrorState, ListRow, Modal,
  Skeleton, StatusBadge, TextArea, TextField,
} from '../ui'
import {
  batalkanPenempatan, catatKeputusan, catatPenempatan, detailPenyaluran,
} from '../api'
import { ambilError, formatTanggal, formatTanggalWaktu, pesanField } from '../utils'

export default function DetailPenyaluranSheet({ open, penyaluranId, onClose, onChanged }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [success, setSuccess] = useState(null)
  const [actionError, setActionError] = useState(null)

  const [decisionModal, setDecisionModal] = useState(null)
  const [decisionNote, setDecisionNote] = useState('')
  const [decisionError, setDecisionError] = useState(null)
  const [decisionSaving, setDecisionSaving] = useState(false)

  const [placementOpen, setPlacementOpen] = useState(false)
  const [placementForm, setPlacementForm] = useState({ posisi: '', tgl_mulai: '', akomodasi: '' })
  const [placementErrors, setPlacementErrors] = useState({})
  const [placementError, setPlacementError] = useState(null)
  const [placementSaving, setPlacementSaving] = useState(false)

  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelError, setCancelError] = useState(null)
  const [cancelSaving, setCancelSaving] = useState(false)

  const muat = async () => {
    if (!penyaluranId) return
    setLoading(true)
    setError(null)
    try {
      const res = await detailPenyaluran(penyaluranId)
      setData(res.data.data)
    } catch (err) {
      setError(ambilError(err).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!open || !penyaluranId) return
    setSuccess(null)
    setActionError(null)
    setDecisionModal(null)
    setPlacementOpen(false)
    setCancelOpen(false)
    muat()
  }, [open, penyaluranId])

  const tutup = () => {
    if (decisionSaving || placementSaving || cancelSaving) return
    setDecisionModal(null)
    setPlacementOpen(false)
    setCancelOpen(false)
    onClose()
  }

  const bukaKeputusan = (status) => {
    setDecisionModal(status)
    setDecisionNote('')
    setDecisionError(null)
  }

  const simpanKeputusan = async () => {
    if (!decisionModal) return
    setDecisionSaving(true)
    setDecisionError(null)
    try {
      await catatKeputusan(penyaluranId, {
        status: decisionModal,
        catatan_mitra: decisionNote.trim() || null,
      })
      setSuccess(`Keputusan mitra "${decisionModal}" berhasil dicatat.`)
      setDecisionModal(null)
      await muat()
      onChanged?.()
    } catch (err) {
      setDecisionError(ambilError(err).message)
    } finally {
      setDecisionSaving(false)
    }
  }

  const bukaPenempatan = () => {
    setPlacementForm({
      posisi: data?.shortlist?.lowongan?.posisi || '',
      tgl_mulai: '',
      akomodasi: data?.shortlist?.lowongan?.akomodasi || '',
    })
    setPlacementErrors({})
    setPlacementError(null)
    setPlacementOpen(true)
  }

  const simpanPenempatan = async () => {
    setPlacementSaving(true)
    setPlacementError(null)
    setPlacementErrors({})
    try {
      await catatPenempatan(penyaluranId, {
        posisi: placementForm.posisi.trim(),
        tgl_mulai: placementForm.tgl_mulai,
        akomodasi: placementForm.akomodasi.trim() || null,
      })
      setPlacementOpen(false)
      setSuccess('Penempatan berhasil dicatat. Sisa kuota lowongan telah diperbarui.')
      await muat()
      onChanged?.()
    } catch (err) {
      const hasil = ambilError(err)
      setPlacementError(hasil.message)
      setPlacementErrors(hasil.errors)
    } finally {
      setPlacementSaving(false)
    }
  }

  const bukaBatal = () => {
    setCancelReason('')
    setCancelError(null)
    setCancelOpen(true)
  }

  const simpanBatal = async () => {
    if (!data?.penempatan?.id_penempatan) return
    setCancelSaving(true)
    setCancelError(null)
    try {
      await batalkanPenempatan(data.penempatan.id_penempatan, cancelReason.trim())
      setCancelOpen(false)
      setSuccess('Penempatan berhasil dibatalkan. Sisa kuota lowongan dikembalikan.')
      await muat()
      onChanged?.()
    } catch (err) {
      setCancelError(ambilError(err).message)
    } finally {
      setCancelSaving(false)
    }
  }

  const abk = data?.shortlist?.abk
  const lowongan = data?.shortlist?.lowongan
  const penempatan = data?.penempatan
  const riwayat = data?.riwayat_status || data?.riwayatStatus || []

  const aksi = data && (
    <>
      {data.status === 'menunggu_keputusan' && (
        <>
          <Button icon="ri-check-line" onClick={() => bukaKeputusan('diterima')}>Diterima</Button>
          <Button variant="danger" icon="ri-close-line" onClick={() => bukaKeputusan('ditolak')}>Ditolak</Button>
        </>
      )}
      {data.status === 'diterima' && (
        <Button icon="ri-map-pin-add-line" onClick={bukaPenempatan}>Catat penempatan</Button>
      )}
      {data.status === 'ditempatkan' && penempatan?.status === 'aktif' && (
        <Button variant="danger" icon="ri-close-circle-line" onClick={bukaBatal}>Batalkan penempatan</Button>
      )}
      <Button variant="ghost" onClick={tutup}>Tutup</Button>
    </>
  )

  return (
    <>
      <Modal
        open={open}
        size="lg"
        onClose={tutup}
        title="Detail penyaluran"
        subtitle={abk ? `${abk.nama} · ${lowongan?.posisi || '-'}` : 'Memuat detail penyaluran...'}
        footer={aksi}
      >
        <div className="ik-stack">
          {loading && (
            <div className="ik-stack">
              <Skeleton width="35%" height={24} />
              <Skeleton height={16} />
              <Skeleton width="70%" height={16} />
              <Skeleton height={90} />
            </div>
          )}

          {!loading && error && <ErrorState text={error} onRetry={muat} />}

          {!loading && !error && data && (
            <>
              {success && <Alert tone="success">{success}</Alert>}
              {actionError && <Alert tone="danger">{actionError}</Alert>}

              <div className="ik-row">
                <StatusBadge status={data.status} />
              </div>

              <DetailList
                items={[
                  { label: 'ABK', value: abk ? `${abk.nama} (${abk.nisn || '-'})` : '-' },
                  { label: 'Lowongan', value: lowongan?.posisi || '-' },
                  { label: 'Mitra', value: data.mitra?.nama_perusahaan || '-' },
                  { label: 'Tanggal kirim', value: formatTanggal(data.tgl_kirim) },
                  { label: 'Keputusan', value: data.keputusan || '-' },
                  { label: 'Catatan mitra', value: data.catatan_mitra || '-' },
                ]}
              />

              {penempatan && (
                <Card>
                  <CardHeader
                    title="Penempatan"
                    subtitle="Data penempatan kerja ABK."
                    actions={<StatusBadge status={penempatan.status} />}
                  />
                  <CardBody>
                    <DetailList
                      items={[
                        { label: 'Posisi', value: penempatan.posisi || '-' },
                        { label: 'Tanggal mulai', value: formatTanggal(penempatan.tgl_mulai) },
                        { label: 'Akomodasi', value: penempatan.akomodasi || '-' },
                      ]}
                    />
                  </CardBody>
                </Card>
              )}

              <Card>
                <CardHeader title="Riwayat status" subtitle="Urut dari perubahan paling awal." />
                <CardBody>
                  {riwayat.length === 0 ? (
                    <p className="ik-muted" style={{ margin: 0 }}>Belum ada riwayat status.</p>
                  ) : (
                    <div className="ik-stack">
                      {riwayat.map((item) => (
                        <ListRow
                          key={item.id_riwayat}
                          title={<StatusBadge status={item.status} />}
                          meta={`${formatTanggalWaktu(item.waktu)}${item.alasan ? ` · ${item.alasan}` : ''}`}
                        />
                      ))}
                    </div>
                  )}
                </CardBody>
              </Card>
            </>
          )}
        </div>
      </Modal>

      <Modal
        open={!!decisionModal}
        onClose={() => { if (!decisionSaving) setDecisionModal(null) }}
        title={decisionModal === 'ditolak' ? 'Catat keputusan ditolak' : 'Catat keputusan diterima'}
        footer={(
          <>
            <Button variant="ghost" onClick={() => setDecisionModal(null)} disabled={decisionSaving}>Batal</Button>
            <Button
              variant={decisionModal === 'ditolak' ? 'danger' : 'primary'}
              loading={decisionSaving}
              onClick={simpanKeputusan}
            >
              Simpan keputusan
            </Button>
          </>
        )}
      >
        <div className="ik-stack">
          {decisionError && <Alert tone="danger">{decisionError}</Alert>}
          <p>
            Catat keputusan mitra untuk kandidat <b>{abk?.nama || 'ABK'}</b>.
            {decisionModal === 'ditolak' && ' Catatan mitra akan dikirimkan sebagai notifikasi ke guru pendamping.'}
          </p>
          <TextArea
            label="Catatan mitra"
            rows={3}
            value={decisionNote}
            onChange={(e) => setDecisionNote(e.target.value)}
            placeholder={decisionModal === 'ditolak' ? 'Contoh: Belum sesuai kebutuhan produksi' : 'Contoh: Lolos wawancara'}
            hint="Opsional. Isi alasan agar guru dan orang tua mendapat informasi yang jelas."
          />
        </div>
      </Modal>

      <Modal
        open={placementOpen}
        size="lg"
        onClose={() => { if (!placementSaving) setPlacementOpen(false) }}
        title="Catat penempatan"
        subtitle={abk ? `${abk.nama} · ${lowongan?.posisi || '-'}` : 'Data penempatan kerja'}
        footer={(
          <>
            <Button variant="ghost" onClick={() => setPlacementOpen(false)} disabled={placementSaving}>Batal</Button>
            <Button icon="ri-save-line" loading={placementSaving} onClick={simpanPenempatan}>Simpan penempatan</Button>
          </>
        )}
      >
        <div className="ik-stack">
          {placementError && <Alert tone="danger">{placementError}</Alert>}
          <TextField
            label="Posisi"
            required
            value={placementForm.posisi}
            onChange={(e) => setPlacementForm((prev) => ({ ...prev, posisi: e.target.value }))}
            error={pesanField(placementErrors, 'posisi')}
            placeholder="Contoh: Asisten Penjahit"
          />
          <TextField
            label="Tanggal mulai"
            type="date"
            required
            value={placementForm.tgl_mulai}
            onChange={(e) => setPlacementForm((prev) => ({ ...prev, tgl_mulai: e.target.value }))}
            error={pesanField(placementErrors, 'tgl_mulai')}
          />
          <TextArea
            label="Akomodasi"
            rows={2}
            value={placementForm.akomodasi}
            onChange={(e) => setPlacementForm((prev) => ({ ...prev, akomodasi: e.target.value }))}
            error={pesanField(placementErrors, 'akomodasi')}
            placeholder="Contoh: Instruksi tertulis, area ramah kursi roda"
          />
        </div>
      </Modal>

      <Modal
        open={cancelOpen}
        onClose={() => { if (!cancelSaving) setCancelOpen(false) }}
        title="Batalkan penempatan?"
        footer={(
          <>
            <Button variant="ghost" onClick={() => setCancelOpen(false)} disabled={cancelSaving}>Batal</Button>
            <Button
              variant="danger"
              loading={cancelSaving}
              disabled={!cancelReason.trim()}
              onClick={simpanBatal}
            >
              Ya, batalkan
            </Button>
          </>
        )}
      >
        <div className="ik-stack">
          {cancelError && <Alert tone="danger">{cancelError}</Alert>}
          <p>
            Penempatan <b>{abk?.nama || 'ABK'}</b> sebagai <b>{penempatan?.posisi || '-'}</b> akan dibatalkan
            dan sisa kuota lowongan ditambah 1.
          </p>
          <TextArea
            label="Alasan pembatalan"
            required
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Contoh: Kandidat mengundurkan diri"
          />
        </div>
      </Modal>
    </>
  )
}
