import { useEffect, useState } from 'react'
import { Alert, Button, Modal, TextArea, TextField } from '../../../components/ui'
import { tambahAbk, ubahAbk } from '../api'

const KOSONG = {
  nisn: '', nama: '', tgl_lahir: '', kategori_kebutuhan: '', minat: '',
  kemampuan_awal: '', kebutuhan_akomodasi: '', nama_orang_tua: '', email_orang_tua: '',
}

// Tanpa prop abk: tambah data. Dengan prop abk: ubah data.
export default function TambahAbkSheet({ open, onClose, onSaved, abk }) {
  const [form, setForm] = useState(KOSONG)
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  // Saat mengubah, isi form dengan data yang sudah ada.
  useEffect(() => {
    if (open && abk) {
      setForm(Object.fromEntries(Object.keys(KOSONG).map((k) => [k, abk[k] ?? ''])))
    }
  }, [open, abk])

  // Properti yang sama untuk setiap isian.
  const isian = (nama) => ({
    value: form[nama],
    onChange: (e) => setForm({ ...form, [nama]: e.target.value }),
    error: errors[nama]?.[0],
  })

  const tutup = () => {
    setForm(KOSONG); setErrors({}); setPesan('')
    onClose()
  }

  const simpan = async (e) => {
    e.preventDefault()
    setMenyimpan(true); setErrors({}); setPesan('')
    try {
      if (abk) {
        const { nama_orang_tua, email_orang_tua, ...data } = form
        await ubahAbk(abk.id_abk, data)
      } else {
        await tambahAbk(form)
      }
      tutup()
      onSaved()
    } catch (err) {
      setErrors(err.response?.data?.errors || {})
      setPesan(err.response?.data?.message || 'Data gagal disimpan. Periksa koneksi ke server.')
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <Modal open={open} onClose={tutup} size="lg" title={abk ? 'Ubah profil ABK' : 'Tambah ABK'} subtitle={abk ? abk.nama : 'Profil disimpan sebagai draf.'}
      footer={<>
        <Button variant="ghost" onClick={tutup}>Batal</Button>
        <Button icon="ri-save-line" type="submit" form="form-abk" loading={menyimpan} disabled={menyimpan}>Simpan</Button>
      </>}>
      <form id="form-abk" className="ik-stack" onSubmit={simpan}>
        {!abk && <Alert tone="info">Undangan akun akan dikirim ke email orang tua yang belum terdaftar.</Alert>}
        {pesan && <Alert tone="danger">{pesan}</Alert>}
        <TextField label="NISN" required maxLength={20} {...isian('nisn')} />
        <TextField label="Nama siswa" required maxLength={100} {...isian('nama')} />
        <TextField label="Tanggal lahir" type="date" required {...isian('tgl_lahir')} />
        <TextField label="Kategori kebutuhan" required maxLength={100} {...isian('kategori_kebutuhan')} />
        <TextArea label="Minat" rows={2} {...isian('minat')} />
        <TextArea label="Kemampuan awal" rows={2} {...isian('kemampuan_awal')} />
        <TextArea label="Kebutuhan akomodasi" rows={2} {...isian('kebutuhan_akomodasi')} />
        {!abk && <>
          <TextField label="Nama orang tua" required maxLength={100} {...isian('nama_orang_tua')} />
          <TextField label="Email orang tua" type="email" required maxLength={150} {...isian('email_orang_tua')} />
        </>}
      </form>
    </Modal>
  )
}
