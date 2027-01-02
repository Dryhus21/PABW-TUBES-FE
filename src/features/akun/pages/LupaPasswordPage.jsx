import { useState } from 'react'
import { Alert, Button, TextField } from '../../../components/ui'
import { lupaPassword } from '../api'
import { bacaGalat } from '../components/galat'
import HalamanPublik from '../components/HalamanPublik'

export default function LupaPasswordPage() {
  const [email, setEmail] = useState('')
  const [info, setInfo] = useState(null)
  const [kolom, setKolom] = useState({})
  const [mengirim, setMengirim] = useState(false)

  const kirim = async (e) => {
    e.preventDefault()
    setMengirim(true); setInfo(null); setKolom({})
    try {
      const res = await lupaPassword(email)
      setInfo({ tone: 'success', teks: res.data.message })
    } catch (err) {
      const g = bacaGalat(err)
      setKolom(g.kolom)
      setInfo({ tone: 'danger', teks: g.pesan })
    } finally {
      setMengirim(false)
    }
  }

  return (
    <HalamanPublik judul="Lupa kata sandi" keterangan="Kami akan mengirim tautan ke email Anda.">
      {info && <Alert tone={info.tone}>{info.teks}</Alert>}
      <form onSubmit={kirim} className="ik-stack" noValidate>
        <TextField label="Email" type="email" icon="ri-mail-line" autoComplete="email" required
          value={email} error={kolom.email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" size="lg" block loading={mengirim}>Kirim tautan</Button>
      </form>
    </HalamanPublik>
  )
}
