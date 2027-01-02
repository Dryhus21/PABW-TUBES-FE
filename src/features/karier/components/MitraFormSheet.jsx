import { useEffect, useState } from 'react'
import { Alert, Button, Modal, TextField } from '../ui'
import { tambahMitra, ubahMitra } from '../api'
import { ambilError, pesanField } from '../utils'

const FORM_KOSONG = {
  nama_perusahaan: '',
  bidang: '',
  alamat: '',
  email_kontak: '',
}

export default function MitraFormSheet({ open, onClose, mitra, onSaved }) {
  const [form, setForm] = useState(FORM_KOSONG)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setForm(mitra ? {
      nama_perusahaan: mitra.nama_perusahaan || '',
      bidang: mitra.bidang || '',
      alamat: mitra.alamat || '',
      email_kontak: mitra.email_kontak || '',
    } : FORM_KOSONG)
    setErrors({})
    setFormError(null)
  }, [open, mitra])

  const ubah = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const simpan = async () => {
    setSaving(true)
    setFormError(null)
    setErrors({})

    try {
      const payload = {
        nama_perusahaan: form.nama_perusahaan.trim(),
        bidang: form.bidang.trim(),
        alamat: form.alamat.trim(),
        email_kontak: form.email_kontak.trim(),
      }

      if (mitra) {
        await ubahMitra(mitra.id_mitra, payload)
        onSaved('Data mitra industri berhasil diperbarui.')
      } else {
        await tambahMitra(payload)
        onSaved('Mitra industri berhasil ditambahkan.')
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

  return (
    <Modal
      open={open}
      size="lg"
      onClose={onClose}
      title={mitra ? 'Ubah mitra industri' : 'Tambah mitra industri'}
      subtitle="Data mitra dipakai sebagai pilihan saat membuat lowongan kerja."
      footer={(
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>Batal</Button>
          <Button icon="ri-save-line" loading={saving} onClick={simpan}>Simpan</Button>
        </>
      )}
    >
      <div className="ik-stack">
        {formError && <Alert tone="danger">{formError}</Alert>}
        <TextField
          label="Nama perusahaan"
          required
          value={form.nama_perusahaan}
          onChange={(e) => ubah('nama_perusahaan', e.target.value)}
          error={pesanField(errors, 'nama_perusahaan')}
          placeholder="Contoh: CV Bandung Konveksi"
        />
        <TextField
          label="Bidang"
          required
          value={form.bidang}
          onChange={(e) => ubah('bidang', e.target.value)}
          error={pesanField(errors, 'bidang')}
          placeholder="Contoh: Konveksi"
        />
        <TextField
          label="Alamat"
          required
          value={form.alamat}
          onChange={(e) => ubah('alamat', e.target.value)}
          error={pesanField(errors, 'alamat')}
          placeholder="Alamat lengkap perusahaan"
        />
        <TextField
          label="Email kontak"
          type="email"
          required
          value={form.email_kontak}
          onChange={(e) => ubah('email_kontak', e.target.value)}
          error={pesanField(errors, 'email_kontak')}
          placeholder="hrd@perusahaan.id"
        />
      </div>
    </Modal>
  )
}
