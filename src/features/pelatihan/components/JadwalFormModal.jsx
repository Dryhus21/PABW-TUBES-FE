import { useEffect, useState } from 'react'
import { Alert, Button, Modal, SelectField, Skeleton, TextField } from '../../../components/ui'
import { buatJadwal, daftarAbk, daftarGuru, daftarModul, pesanError } from '../api'

export default function JadwalFormModal({ user, onClose, onSelesai }) {
  const dinas = user.role === 'dinas'
  const [isi, setIsi] = useState({ id_modul: '', tanggal: '', lokasi: '', id_guru: '' })
  const [peserta, setPeserta] = useState([])
  const [modul, setModul] = useState([])
  const [guru, setGuru] = useState([])
  const [abk, setAbk] = useState([])
  const [abkLoading, setAbkLoading] = useState(false)
  const [abkError, setAbkError] = useState('')
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    daftarModul({ 'filter[status]': 'diterbitkan', per_page: 100 })
      .then(res => setModul(res.data.data.data.map(m => ({ value: m.id_modul, label: m.judul }))))
      .catch(err => setPesan(pesanError(err)))
    if (dinas) {
      daftarGuru()
        .then(list => setGuru(list.map(g => ({
          value: String(g.id_pengguna),
          label: `${g.nama}${g.sekolah?.nama_sekolah ? ` — ${g.sekolah.nama_sekolah}` : ''}`,
        }))))
        .catch(err => setPesan(pesanError(err)))
    } else {
      setAbkLoading(true)
      daftarAbk({ 'filter[dampingan]': 1 })
        .then(setAbk)
        .catch(err => setAbkError(pesanError(err)))
        .finally(() => setAbkLoading(false))
    }
  }, [dinas])

  useEffect(() => {
    if (!dinas) return
    setPeserta([])
    setAbk([])
    setAbkError('')
    if (!isi.id_guru) return

    setAbkLoading(true)
    daftarAbk({ 'filter[id_guru]': isi.id_guru })
      .then(setAbk)
      .catch(err => setAbkError(pesanError(err)))
      .finally(() => setAbkLoading(false))
  }, [dinas, isi.id_guru])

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
        {dinas && (
          <SelectField
            label="Guru pelaksana"
            required
            placeholder="Pilih guru"
            options={guru}
            {...isian('id_guru')}
          />
        )}
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend>Peserta</legend>
          {dinas && !isi.id_guru && (
            <div className="ik-field__hint">Pilih guru pelaksana terlebih dahulu untuk menampilkan siswa bimbingannya.</div>
          )}
          {abkLoading && <Skeleton height={48} />}
          {!abkLoading && abkError && <Alert tone="danger">{abkError}</Alert>}
          {!abkLoading && !abkError && (dinas ? !!isi.id_guru : true) && abk.length === 0 && (
            <div className="ik-field__hint">
              {dinas
                ? 'Guru ini belum memiliki siswa bimbingan yang dapat dijadwalkan.'
                : 'Belum ada siswa dampingan yang dapat dijadwalkan.'}
            </div>
          )}
          {!abkLoading && !abkError && abk.map(a => (
            <label key={a.id_abk} className="ik-row">
              <input type="checkbox" checked={peserta.includes(a.id_abk)} onChange={() => centang(a.id_abk)} />
              {a.nama}
            </label>
          ))}
          {!dinas && <div className="ik-field__hint">Peserta yang tampil hanya siswa dampingan Anda.</div>}
          {dinas && isi.id_guru && <div className="ik-field__hint">Peserta yang tampil hanya siswa bimbingan guru yang dipilih.</div>}
          {(errors.id_abk || errors['id_abk.0']) && <Alert tone="danger">{(errors.id_abk ?? errors['id_abk.0'])[0]}</Alert>}
        </fieldset>
      </form>
    </Modal>
  )
}
