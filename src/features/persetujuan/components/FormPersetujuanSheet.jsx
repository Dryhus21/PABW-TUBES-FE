import { useEffect, useState } from 'react'
import {
  Alert, Button, Modal, SelectField, TextArea, TextField,
} from '../../../components/ui'
import {
  ajukanPersetujuanAbk, ekstrakError, JENIS_DATA_OPSI,
} from '../api'

export default function FormPersetujuanSheet({ open, abkList, initialAbkId, onClose, onSuccess }) {
  const [idAbk, setIdAbk] = useState('')
  const [tujuan, setTujuan] = useState('')
  const [jenisData, setJenisData] = useState(['profil', 'asesmen', 'portofolio'])
  const [mulai, setMulai] = useState('')
  const [selesai, setSelesai] = useState('')

  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setIdAbk(initialAbkId ? String(initialAbkId) : (abkList[0] ? String(abkList[0].id_abk) : ''))
    setTujuan('')
    setJenisData(['profil', 'asesmen', 'portofolio'])
    setMulai('')
    setSelesai('')
    setFieldErrors({})
    setFormError('')
  }, [open, initialAbkId, abkList])

  const toggleJenis = (kode) => {
    setFieldErrors((prev) => ({ ...prev, jenis_data: '' }))
    setJenisData((prev) =>
      prev.includes(kode) ? prev.filter((item) => item !== kode) : [...prev, kode]
    )
  }

  const kirim = async (e) => {
    e.preventDefault()
    if (!idAbk) {
      setFieldErrors((prev) => ({ ...prev, id_abk: 'Pilih siswa terlebih dahulu.' }))
      return
    }
    if (jenisData.length === 0) {
      setFieldErrors((prev) => ({ ...prev, jenis_data: 'Pilih minimal satu jenis data.' }))
      return
    }

    setSaving(true)
    setFieldErrors({})
    setFormError('')

    try {
      const res = await ajukanPersetujuanAbk(Number(idAbk), {
        tujuan_pemrosesan: tujuan.trim(),
        jenis_data: jenisData.join(','),
        periode_mulai: mulai,
        periode_selesai: selesai,
      })
      onSuccess?.(res?.data?.message || 'Permintaan persetujuan berhasil diajukan.')
    } catch (err) {
      const info = ekstrakError(err, 'Gagal mengajukan permintaan persetujuan.')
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
      title="Minta persetujuan orang tua"
      subtitle="Orang tua akan menerima notifikasi untuk meninjau izin pemrosesan data siswa."
      footer={
        <>
          <Button variant="ghost" disabled={saving} onClick={onClose}>
            Batal
          </Button>
          <Button icon="ri-send-plane-line" loading={saving} type="submit" form="form-ajukan-persetujuan">
            Kirim permintaan
          </Button>
        </>
      }
    >
      <form id="form-ajukan-persetujuan" className="ik-stack" onSubmit={kirim}>
        {formError && <Alert tone="danger">{formError}</Alert>}

        <SelectField
          label="Siswa (ABK)"
          required
          placeholder="Pilih siswa dampingan"
          options={abkList.map((a) => ({
            value: String(a.id_abk),
            label: `${a.nama}${a.nisn ? ` (${a.nisn})` : ''}`,
          }))}
          value={idAbk}
          onChange={(e) => {
            setIdAbk(e.target.value)
            setFieldErrors((prev) => ({ ...prev, id_abk: '' }))
          }}
          error={fieldErrors.id_abk}
        />

        <TextArea
          label="Tujuan pemrosesan data"
          required
          rows={3}
          value={tujuan}
          onChange={(e) => setTujuan(e.target.value)}
          error={fieldErrors.tujuan_pemrosesan}
          placeholder="Contoh: Pencocokan kerja dengan mitra industri dan pelaporan perkembangan"
        />

        <div className="ik-stack" style={{ gap: 'var(--ik-space-2)' }}>
          <span className="ik-field__label">
            Jenis data yang dimintakan izin<span className="ik-req" aria-hidden="true">*</span>
          </span>
          <div className="ik-stack" style={{ gap: 'var(--ik-space-2)' }}>
            {JENIS_DATA_OPSI.map((opsi) => (
              <label
                key={opsi.value}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--ik-space-3)',
                  padding: 'var(--ik-space-3)',
                  borderRadius: 'var(--ik-radius-md)',
                  border: '1px solid var(--ik-border)',
                  background: 'var(--ik-surface-muted)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={jenisData.includes(opsi.value)}
                  onChange={() => toggleJenis(opsi.value)}
                  style={{ width: 18, height: 18, accentColor: 'var(--ik-primary-600)' }}
                />
                <span style={{ fontSize: 'var(--ik-text-sm)', fontWeight: 500 }}>
                  {opsi.label}
                </span>
              </label>
            ))}
          </div>
          {fieldErrors.jenis_data && (
            <div className="ik-field__hint" style={{ color: 'var(--ik-danger)' }} role="alert">
              {fieldErrors.jenis_data}
            </div>
          )}
        </div>

        <TextField
          label="Periode mulai"
          type="date"
          required
          value={mulai}
          onChange={(e) => setMulai(e.target.value)}
          error={fieldErrors.periode_mulai}
        />

        <TextField
          label="Periode selesai"
          type="date"
          required
          value={selesai}
          onChange={(e) => setSelesai(e.target.value)}
          error={fieldErrors.periode_selesai}
        />
      </form>
    </Modal>
  )
}
