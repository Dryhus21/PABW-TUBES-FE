import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, TextField } from '../../../components/ui'
import { bacaGalat } from './galat'

// Dipakai halaman aktivasi dan atur ulang kata sandi.
export default function FormKataSandiBaru({ kirim, tombol, pesanBerhasil }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ password: '', password_confirmation: '' })
  const [info, setInfo] = useState(null)
  const [kolom, setKolom] = useState({})
  const [menyimpan, setMenyimpan] = useState(false)
  const [selesai, setSelesai] = useState(false)

  const isi = (nama) => ({
    type: 'password',
    autoComplete: 'new-password',
    required: true,
    value: form[nama],
    error: kolom[nama],
    onChange: (e) => setForm({ ...form, [nama]: e.target.value }),
  })

  const simpan = async (e) => {
    e.preventDefault()
    setMenyimpan(true); setInfo(null); setKolom({})
    try {
      await kirim(form)
      setSelesai(true)
      setInfo({ tone: 'success', teks: pesanBerhasil })
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      const g = bacaGalat(err)
      setKolom(g.kolom)
      setInfo({ tone: 'danger', teks: g.pesan })
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <>
      {info && <Alert tone={info.tone}>{info.teks}</Alert>}
      <form onSubmit={simpan} className="ik-stack" noValidate>
        <TextField label="Kata sandi baru" hint="Minimal 8 karakter" {...isi('password')} />
        <TextField label="Ulangi kata sandi baru" {...isi('password_confirmation')} />
        <Button type="submit" size="lg" block loading={menyimpan} disabled={selesai}>{tombol}</Button>
      </form>
    </>
  )
}
