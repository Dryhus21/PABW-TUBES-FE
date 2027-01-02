import { useEffect, useState } from 'react'
import { Alert, Button, Modal, SelectField, TextArea, TextField } from '../../../components/ui'
import { buatModul, daftarModul, pesanError, ubahModul } from '../api'

const KOLOM = ['judul', 'kompetensi', 'level', 'langkah', 'alat_bahan', 'rubrik']

export default function ModulFormModal({ modul, onClose, onSelesai }) {
  const [isi, setIsi] = useState(() => Object.fromEntries(KOLOM.map(k => [k, modul?.[k] ?? ''])))
  const [sumber, setSumber] = useState('')
  const [pilihanSumber, setPilihanSumber] = useState([])
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    if (modul) return
    daftarModul({ per_page: 100 })
      .then(res => setPilihanSumber(res.data.data.data.map(m => ({ value: m.id_modul, label: m.judul }))))
      .catch(err => setPesan(pesanError(err)))
  }, [modul])

  const isian = name => ({
    value: isi[name],
    onChange: e => setIsi({ ...isi, [name]: e.target.value }),
    error: errors[name]?.[0],
  })

  const simpan = async () => {
    setMenyimpan(true); setErrors({}); setPesan('')
    // Saat menambah, isian kosong tidak dikirim. Level kosong tidak pernah dikirim.
    const data = Object.fromEntries(Object.entries(isi).filter(([k, v]) => v !== '' || (modul && k !== 'level')))
    if (sumber) data.id_sumber = sumber
    try {
      const res = modul ? await ubahModul(modul.id_modul, data) : await buatModul(data)
      onSelesai(res.data.data, res.data.message)
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
      setPesan(pesanError(err))
      setMenyimpan(false)
    }
  }

  return (
    <Modal open size="lg" onClose={onClose} title={modul ? 'Ubah modul' : 'Tambah modul'}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Batal</Button>
        <Button icon="ri-save-line" loading={menyimpan} onClick={simpan}>Simpan draf</Button>
      </>}>
      <form className="ik-stack" onSubmit={e => { e.preventDefault(); simpan() }}>
        {pesan && <Alert tone="danger">{pesan}</Alert>}
        {!modul && <Alert tone="info">Modul disimpan sebagai draf.</Alert>}
        {!modul && (
          <SelectField label="Salin dari modul lain" placeholder="Tidak menyalin" options={pilihanSumber}
            value={sumber} onChange={e => setSumber(e.target.value)} error={errors.id_sumber?.[0]}
            hint="Isian yang kamu kosongkan akan mengikuti modul sumber." />
        )}
        <TextField label="Judul" required={!sumber} {...isian('judul')} />
        <TextField label="Kompetensi" required={!sumber} {...isian('kompetensi')} />
        <TextField label="Level" type="number" min={1} max={10} hint="1 sampai 10." {...isian('level')} />
        <TextArea label="Langkah" {...isian('langkah')} />
        <TextArea label="Alat dan bahan" {...isian('alat_bahan')} />
        <TextArea label="Rubrik" {...isian('rubrik')} />
      </form>
    </Modal>
  )
}
