import { useEffect, useState } from 'react'
import { Alert, Button, Modal, SelectField, TextField } from '../../../components/ui'
import { buatJadwal, daftarAbk, daftarModul, GURU_SEEDER, pesanError } from '../api'

export default function JadwalFormModal({ user, onClose, onSelesai }) {
  const dinas = user.role === 'dinas'
  const [isi, setIsi] = useState({ id_modul: '', tanggal: '', lokasi: '', id_guru: '' })
  const [peserta, setPeserta] = useState([])
  const [modul, setModul] = useState([])
  const [abk, setAbk] = useState([])
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    daftarModul({ 'filter[status]': 'diterbitkan', per_page: 100 })
      .then(res => setModul(res.data.data.data.map(m => ({ value: m.id_modul, label: m.judul }))))
      .catch(err => setPesan(pesanError(err)))
    daftarAbk().then(setAbk).catch(err => setPesan(pesanError(err)))
  }, [])

  const isian = name => ({
    value: isi[name],
    onChange: e => setIsi({ ...isi, [name]: e.target.value }),
    error: errors[name]?.[0],
  })
  const centang = id => setPeserta(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  const simpan = async () => {
    setMenyimpan(true); setErrors({}); setPesan('')
    try {
      const { id_guru, ...data } = isi
      const res = await buatJadwal({ ...data, id_abk: peserta, ...(dinas && { id_guru }) })
      onSelesai(res.data.message)
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
      setPesan(pesanError(err))
      setMenyimpan(false)
    }
  }

  return (
    <Modal open size="lg" onClose={onClose} title="Buat jadwal"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Batal</Button>
        <Button icon="ri-save-line" loading={menyimpan} onClick={simpan}>Simpan jadwal</Button>
      </>}>
      <form className="ik-stack" onSubmit={e => { e.preventDefault(); simpan() }}>
        {pesan && <Alert tone="danger">{pesan}</Alert>}
        <SelectField label="Modul" required placeholder="Pilih modul yang diterbitkan" options={modul} {...isian('id_modul')} />
        <TextField label="Tanggal" type="date" required {...isian('tanggal')} />
        <TextField label="Lokasi" required maxLength={150} {...isian('lokasi')} />
        {dinas && <SelectField label="Guru pelaksana" required placeholder="Pilih guru" options={GURU_SEEDER} {...isian('id_guru')} />}
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend>Peserta</legend>
          {abk.map(a => (
            <label key={a.id_abk} className="ik-row">
              <input type="checkbox" checked={peserta.includes(a.id_abk)} onChange={() => centang(a.id_abk)} />
              {a.nama}
            </label>
          ))}
          {!dinas && <div className="ik-field__hint">Pilih hanya siswa dampinganmu.</div>}
          {(errors.id_abk || errors['id_abk.0']) && <Alert tone="danger">{(errors.id_abk ?? errors['id_abk.0'])[0]}</Alert>}
        </fieldset>
      </form>
    </Modal>
  )
}
