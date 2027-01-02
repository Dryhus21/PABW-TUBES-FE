import { useEffect, useState } from 'react'
import {
  Alert, Button, Card, EmptyState, IconButton, ListRow, Modal,
  SelectField, TextField,
} from '../../../components/ui'
import {
  ekstrakError, FREKUENSI_OPSI, hapusJadwalLaporan, tambahJadwalLaporan,
} from '../api'

export default function JadwalLaporanSheet({ laporan, onClose, onChanged }) {
  const [jadwalList, setJadwalList] = useState([])
  const [frekuensi, setFrekuensi] = useState('bulanan')
  const [emailTujuan, setEmailTujuan] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const [hapusTarget, setHapusTarget] = useState(null)
  const [hapusLoading, setHapusLoading] = useState(false)
  const [hapusError, setHapusError] = useState('')

  useEffect(() => {
    if (!laporan) return
    setJadwalList(Array.isArray(laporan.jadwal) ? laporan.jadwal : [])
    setFrekuensi('bulanan')
    setEmailTujuan('')
    setFieldErrors({})
    setFormError('')
    setFeedback(null)
    setHapusTarget(null)
  }, [laporan])

  const tambah = async (e) => {
    e.preventDefault()
    if (!laporan) return
    setSaving(true)
    setFieldErrors({})
    setFormError('')
    setFeedback(null)

    try {
      const res = await tambahJadwalLaporan(laporan.id_laporan, {
        frekuensi,
        email_tujuan: emailTujuan.trim(),
      })
      const baru = res?.data?.data
      if (baru) {
        setJadwalList((prev) => [baru, ...prev])
      }
      setEmailTujuan('')
      setFeedback({ tone: 'success', text: res?.data?.message || 'Jadwal pengiriman laporan berhasil ditambahkan.' })
      onChanged?.()
    } catch (err) {
      const info = ekstrakError(err, 'Gagal menambahkan jadwal laporan.')
      setFieldErrors(info.fieldErrors)
      setFormError(info.message)
    } finally {
      setSaving(false)
    }
  }

  const konfirmasiHapus = async () => {
    if (!laporan || !hapusTarget) return
    setHapusLoading(true)
    setHapusError('')
    try {
      const res = await hapusJadwalLaporan(laporan.id_laporan, hapusTarget.id_jadwal)
      setJadwalList((prev) => prev.filter((j) => j.id_jadwal !== hapusTarget.id_jadwal))
      setHapusTarget(null)
      setFeedback({ tone: 'success', text: res?.data?.message || 'Jadwal laporan berhasil dihapus.' })
      onChanged?.()
    } catch (err) {
      setHapusError(ekstrakError(err, 'Gagal menghapus jadwal laporan.').message)
    } finally {
      setHapusLoading(false)
    }
  }

  return (
    <>
      <Modal
        open={!!laporan}
        size="lg"
        onClose={() => !saving && !hapusLoading && onClose?.()}
        title="Jadwal kirim laporan"
        subtitle={laporan ? `Laporan periode ${laporan.periode}` : ''}
        footer={
          <Button variant="ghost" onClick={onClose}>
            Tutup
          </Button>
        }
      >
        <div className="ik-stack">
          {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}

          <form className="ik-stack" onSubmit={tambah}>
            {formError && <Alert tone="danger">{formError}</Alert>}
            <SelectField
              label="Frekuensi pengiriman"
              required
              options={FREKUENSI_OPSI}
              value={frekuensi}
              onChange={(e) => setFrekuensi(e.target.value)}
              error={fieldErrors.frekuensi}
            />
            <TextField
              label="Email tujuan"
              type="email"
              required
              value={emailTujuan}
              onChange={(e) => setEmailTujuan(e.target.value)}
              error={fieldErrors.email_tujuan}
              placeholder="contoh@inkluskill.id"
            />
            <Button type="submit" icon="ri-calendar-event-line" loading={saving}>
              Tambah jadwal
            </Button>
          </form>

          <div className="ik-stack" style={{ gap: 'var(--ik-space-2)' }}>
            <div style={{ fontWeight: 700, fontSize: 'var(--ik-text-sm)' }}>Jadwal aktif</div>
            {jadwalList.length === 0 ? (
              <Card>
                <EmptyState
                  icon="ri-mail-send-line"
                  title="Belum ada jadwal"
                  text="Tambahkan email tujuan untuk pengiriman laporan otomatis."
                />
              </Card>
            ) : (
              <Card>
                {jadwalList.map((j) => (
                  <ListRow
                    key={j.id_jadwal}
                    icon="ri-mail-line"
                    title={j.email_tujuan}
                    meta={`Frekuensi: ${j.frekuensi}`}
                    trail={
                      <IconButton
                        icon="ri-delete-bin-line"
                        label={`Hapus jadwal ${j.email_tujuan}`}
                        onClick={() => { setHapusError(''); setHapusTarget(j) }}
                      />
                    }
                  />
                ))}
              </Card>
            )}
          </div>
        </div>
      </Modal>

      <Modal
        open={!!hapusTarget}
        onClose={() => !hapusLoading && setHapusTarget(null)}
        title="Hapus jadwal laporan?"
        footer={
          <>
            <Button variant="ghost" disabled={hapusLoading} onClick={() => setHapusTarget(null)}>
              Batal
            </Button>
            <Button variant="danger" loading={hapusLoading} onClick={konfirmasiHapus}>
              Ya, hapus
            </Button>
          </>
        }
      >
        <div className="ik-stack">
          {hapusError && <Alert tone="danger">{hapusError}</Alert>}
          <p style={{ margin: 0 }}>
            Pengiriman terjadwal ({hapusTarget?.frekuensi}) ke <b>{hapusTarget?.email_tujuan}</b> akan dihentikan.
          </p>
        </div>
      </Modal>
    </>
  )
}
