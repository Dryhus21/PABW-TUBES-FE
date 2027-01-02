import { useEffect, useState } from 'react'
import { Alert, Button, Modal, SelectField, TextArea, TextField } from '../ui'
import { hapusLowongan, tambahLowongan, ubahLowongan } from '../api'
import { ambilError, keTanggalInput, pesanField } from '../utils'

const FORM_KOSONG = {
  id_mitra: '',
  posisi: '',
  tugas: '',
  kualifikasi: '',
  lokasi: '',
  kuota: 1,
  akomodasi: '',
  batas_waktu: '',
}

export default function LowonganFormSheet({ open, onClose, lowongan, mitraOptions = [], onSaved }) {
  const [form, setForm] = useState(FORM_KOSONG)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  useEffect(() => {
    if (!open) return
    setForm(lowongan ? {
      id_mitra: String(lowongan.id_mitra ?? ''),
      posisi: lowongan.posisi || '',
      tugas: lowongan.tugas || '',
      kualifikasi: lowongan.kualifikasi || '',
      lokasi: lowongan.lokasi || '',
      kuota: lowongan.kuota ?? 1,
      akomodasi: lowongan.akomodasi || '',
      batas_waktu: keTanggalInput(lowongan.batas_waktu),
    } : FORM_KOSONG)
    setErrors({})
    setFormError(null)
    setDeleteOpen(false)
    setDeleteError(null)
  }, [open, lowongan])

  const ubah = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const simpan = async () => {
    setSaving(true)
    setFormError(null)
    setErrors({})

    try {
      const payload = {
        id_mitra: Number(form.id_mitra),
        posisi: form.posisi.trim(),
        tugas: form.tugas.trim() || null,
        kualifikasi: form.kualifikasi.trim() || null,
        lokasi: form.lokasi.trim(),
        kuota: Number(form.kuota),
        akomodasi: form.akomodasi.trim() || null,
        batas_waktu: form.batas_waktu || null,
      }

      if (lowongan) {
        await ubahLowongan(lowongan.id_lowongan, payload)
        onSaved('Lowongan kerja berhasil diperbarui.')
      } else {
        await tambahLowongan(payload)
        onSaved('Lowongan kerja berhasil disimpan sebagai draf.')
      }
      onClose()
    } catch (err) {
      const hasil = ambilError(err)
      setFormError(hasil.message)
      setErrors(hasil.errors)
    } finally {
      setSaving(false)
    }
  }

  const hapus = async () => {
    if (!lowongan) return
    setDeleting(true)
    setDeleteError(null)

    try {
      await hapusLowongan(lowongan.id_lowongan)
      onSaved('Lowongan draf berhasil dihapus.')
      setDeleteOpen(false)
      onClose()
    } catch (err) {
      setDeleteError(ambilError(err).message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Modal
        open={open}
        size="lg"
        onClose={onClose}
        title={lowongan ? 'Ubah lowongan' : 'Tambah lowongan'}
        subtitle={lowongan ? 'Hanya lowongan berstatus draf yang dapat diubah.' : 'Lowongan disimpan sebagai draf terlebih dahulu.'}
        footer={(
          <>
            {lowongan?.status === 'draft' && (
              <Button variant="danger" icon="ri-delete-bin-line" onClick={() => setDeleteOpen(true)} disabled={saving}>
                Hapus draf
              </Button>
            )}
            <Button variant="ghost" onClick={onClose} disabled={saving}>Batal</Button>
            <Button icon="ri-save-line" loading={saving} onClick={simpan}>Simpan</Button>
          </>
        )}
      >
        <div className="ik-stack">
          {formError && <Alert tone="danger">{formError}</Alert>}
          {mitraOptions.length === 0 && (
            <Alert tone="warning">Daftar mitra belum tersedia. Muat ulang halaman atau tambahkan mitra terlebih dahulu.</Alert>
          )}
          <SelectField
            label="Mitra industri"
            required
            placeholder="Pilih mitra"
            options={mitraOptions}
            value={form.id_mitra}
            onChange={(e) => ubah('id_mitra', e.target.value)}
            error={pesanField(errors, 'id_mitra')}
          />
          <TextField
            label="Posisi"
            required
            value={form.posisi}
            onChange={(e) => ubah('posisi', e.target.value)}
            error={pesanField(errors, 'posisi')}
            placeholder="Contoh: Asisten Penjahit"
          />
          <TextArea
            label="Tugas"
            rows={3}
            value={form.tugas}
            onChange={(e) => ubah('tugas', e.target.value)}
            error={pesanField(errors, 'tugas')}
            placeholder="Uraian tugas harian"
          />
          <TextArea
            label="Kualifikasi"
            rows={3}
            value={form.kualifikasi}
            onChange={(e) => ubah('kualifikasi', e.target.value)}
            error={pesanField(errors, 'kualifikasi')}
            placeholder="Contoh: Keterampilan menjahit terverifikasi"
          />
          <TextField
            label="Lokasi"
            required
            value={form.lokasi}
            onChange={(e) => ubah('lokasi', e.target.value)}
            error={pesanField(errors, 'lokasi')}
            placeholder="Contoh: Kota Bandung"
          />
          <TextField
            label="Kuota"
            type="number"
            min={1}
            required
            value={form.kuota}
            onChange={(e) => ubah('kuota', e.target.value)}
            error={pesanField(errors, 'kuota')}
            hint="Jumlah kandidat yang dapat ditempatkan."
          />
          <TextArea
            label="Akomodasi"
            rows={2}
            value={form.akomodasi}
            onChange={(e) => ubah('akomodasi', e.target.value)}
            error={pesanField(errors, 'akomodasi')}
            placeholder="Contoh: Instruksi tertulis, area ramah kursi roda"
          />
          <TextField
            label="Batas waktu"
            type="date"
            value={form.batas_waktu}
            onChange={(e) => ubah('batas_waktu', e.target.value)}
            error={pesanField(errors, 'batas_waktu')}
          />
        </div>
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Hapus lowongan draf?"
        footer={(
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)} disabled={deleting}>Batal</Button>
            <Button variant="danger" loading={deleting} onClick={hapus}>Ya, hapus</Button>
          </>
        )}
      >
        <div className="ik-stack">
          {deleteError && <Alert tone="danger">{deleteError}</Alert>}
          <p>Lowongan <b>{lowongan?.posisi}</b> akan dihapus permanen. Lowongan yang sudah diterbitkan atau memiliki shortlist tidak dapat dihapus.</p>
        </div>
      </Modal>
    </>
  )
}
