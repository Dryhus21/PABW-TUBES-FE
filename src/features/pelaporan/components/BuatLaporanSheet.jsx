import { useEffect, useState } from 'react'
import { Alert, Button, Modal, TextField } from '../../../components/ui'
import { buatLaporanAbk, ekstrakError } from '../api'

export default function BuatLaporanSheet({ open, abk, onClose, onSuccess }) {
  const [periode, setPeriode] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    const sekarang = new Date()
    const bulan = String(sekarang.getMonth() + 1).padStart(2, '0')
    setPeriode(`${sekarang.getFullYear()}-${bulan}`)
    setFieldErrors({})
    setFormError('')
  }, [open])

  const simpan = async (e) => {
    e.preventDefault()
    if (!abk?.id_abk) return
    setSaving(true)
    setFieldErrors({})
    setFormError('')

    try {
      const res = await buatLaporanAbk(abk.id_abk, {
        jenis: 'perkembangan',
        periode: periode.trim(),
      })
      onSuccess?.(res?.data?.message || 'Laporan perkembangan berhasil dibuat.')
    } catch (err) {
      const info = ekstrakError(err, 'Gagal membuat laporan perkembangan.')
      setFieldErrors(info.fieldErrors)
      setFormError(info.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      size="lg"
      onClose={() => !saving && onClose?.()}
      title="Buat laporan perkembangan"
      subtitle={abk ? `Siswa: ${abk.nama}` : ''}
      footer={
        <>
          <Button variant="ghost" disabled={saving} onClick={onClose}>
            Batal
          </Button>
          <Button icon="ri-file-add-line" loading={saving} type="submit" form="form-buat-laporan">
            Buat laporan
          </Button>
        </>
      }
    >
      <form id="form-buat-laporan" className="ik-stack" onSubmit={simpan}>
        <Alert tone="info">
          Laporan perkembangan akan merangkum hasil asesmen, kehadiran pelatihan, nilai praktik, keterampilan terverifikasi, dan status penyaluran terakhir.
        </Alert>
        {formError && <Alert tone="danger">{formError}</Alert>}
        <TextField
          label="Periode laporan"
          required
          value={periode}
          onChange={(e) => setPeriode(e.target.value)}
          error={fieldErrors.periode}
          placeholder="Contoh: 2027-01 atau 2026-S1"
          hint="Maksimal 20 karakter (misal: 2027-01 atau 2026-S1)."
        />
      </form>
    </Modal>
  )
}
