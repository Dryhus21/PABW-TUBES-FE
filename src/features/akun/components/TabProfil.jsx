import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Avatar, Button, Card, ErrorState, Skeleton, TextField } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import { ambilProfil, ubahProfil, unggahFoto } from '../api'
import { bacaGalat } from './galat'

export default function TabProfil() {
  const { updateUser } = useAuth()
  const berkas = useRef(null)
  const [form, setForm] = useState(null)
  const [foto, setFoto] = useState(null)
  const [gagalMuat, setGagalMuat] = useState('')
  const [info, setInfo] = useState(null)
  const [kolom, setKolom] = useState({})
  const [menyimpan, setMenyimpan] = useState(false)
  const [mengunggah, setMengunggah] = useState(false)

  const muat = useCallback(() => {
    setGagalMuat('')
    ambilProfil()
      .then((res) => {
        const p = res.data.data
        setForm({ nama: p.nama || '', username: p.username || '', email: p.email || '', no_kontak: p.no_kontak || '' })
        setFoto(p.foto_url)
      })
      .catch((err) => setGagalMuat(bacaGalat(err).pesan))
  }, [])

  useEffect(() => { muat() }, [muat])

  if (gagalMuat) return <ErrorState text={gagalMuat} onRetry={muat} />
  if (!form) return <Card padded><Skeleton height={220} /></Card>

  const isi = (nama) => ({
    value: form[nama],
    error: kolom[nama],
    onChange: (e) => setForm({ ...form, [nama]: e.target.value }),
  })

  const simpan = async (e) => {
    e.preventDefault()
    setMenyimpan(true); setInfo(null); setKolom({})
    try {
      await ubahProfil(form)
      // Nama di bilah samping ikut diperbarui.
      updateUser({ name: form.nama, nama: form.nama, username: form.username, email: form.email })
      setInfo({ tone: 'success', teks: 'Profil berhasil disimpan.' })
    } catch (err) {
      const g = bacaGalat(err)
      setKolom(g.kolom)
      setInfo({ tone: 'danger', teks: g.pesan })
    } finally {
      setMenyimpan(false)
    }
  }

  const gantiFoto = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setMengunggah(true); setInfo(null)
    try {
      const res = await unggahFoto(file)
      setFoto(res.data.data.foto_url)
      setInfo({ tone: 'success', teks: 'Foto berhasil diganti.' })
    } catch (err) {
      setInfo({ tone: 'danger', teks: bacaGalat(err).pesan })
    } finally {
      setMengunggah(false)
    }
  }

  return (
    <Card padded>
      <form onSubmit={simpan} style={{ display: 'grid', gap: 16 }}>
        {info && <Alert tone={info.tone}>{info.teks}</Alert>}
        <div style={{ display: 'grid', justifyItems: 'center', gap: 12 }}>
          <Avatar name={form.nama} src={foto} size="lg" />
          <Button variant="secondary" size="sm" icon="ri-camera-line" loading={mengunggah} onClick={() => berkas.current.click()}>Ganti foto</Button>
          <input ref={berkas} type="file" accept="image/png,image/jpeg" hidden onChange={gantiFoto} />
        </div>
        <TextField label="Nama" required {...isi('nama')} />
        <TextField label="Username" required {...isi('username')} />
        <TextField label="Email" type="email" required {...isi('email')} />
        <TextField label="Nomor kontak" {...isi('no_kontak')} />
        <Button type="submit" loading={menyimpan}>Simpan profil</Button>
      </form>
    </Card>
  )
}
