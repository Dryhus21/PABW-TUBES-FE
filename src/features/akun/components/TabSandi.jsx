import { useState } from 'react'
import { Alert, Button, Card, TextField } from '../../../components/ui'
import { ubahPassword } from '../api'
import { bacaGalat } from './galat'

const KOSONG = { password_lama: '', password: '', password_confirmation: '' }

export default function TabSandi() {
  const [form, setForm] = useState(KOSONG)
  const [info, setInfo] = useState(null)
  const [kolom, setKolom] = useState({})
  const [menyimpan, setMenyimpan] = useState(false)

  const isi = (nama) => ({
    type: 'password',
    required: true,
    value: form[nama],
    error: kolom[nama],
    onChange: (e) => setForm({ ...form, [nama]: e.target.value }),
  })

  const simpan = async (e) => {
    e.preventDefault()
    setMenyimpan(true); setInfo(null); setKolom({})
    try {
      await ubahPassword(form)
      setForm(KOSONG)
      setInfo({ tone: 'success', teks: 'Kata sandi berhasil diubah.' })
    } catch (err) {
      const g = bacaGalat(err)
      setKolom(g.kolom)
      setInfo({ tone: 'danger', teks: g.pesan })
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <Card padded>
      <form onSubmit={simpan} style={{ display: 'grid', gap: 16 }}>
        {info && <Alert tone={info.tone}>{info.teks}</Alert>}
        <TextField label="Kata sandi lama" autoComplete="current-password" {...isi('password_lama')} />
        <TextField label="Kata sandi baru" autoComplete="new-password" hint="Minimal 8 karakter" {...isi('password')} />
        <TextField label="Ulangi kata sandi baru" autoComplete="new-password" {...isi('password_confirmation')} />
        <Button type="submit" loading={menyimpan}>Ubah kata sandi</Button>
      </form>
    </Card>
  )
}
