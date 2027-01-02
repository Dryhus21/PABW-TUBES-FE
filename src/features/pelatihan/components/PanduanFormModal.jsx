import { useEffect, useState } from 'react'
import { Alert, Button, Modal, SelectField, TextArea, TextField } from '../../../components/ui'
import { buatModulOrtu, daftarModul, pesanError } from '../api'

export default function PanduanFormModal({ idAbk, onClose, onSelesai }) {
  const [isi, setIsi] = useState({ judul: '', deskripsi: '', tugas: '', deadline: '', id_modul: '' })
  const [modul, setModul] = useState([])
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    daftarModul({ 'filter[status]': 'diterbitkan', per_page: 100 })
      .then(res => setModul(res.data.data.data.map(m => ({ value: m.id_modul, label: m.judul }))))
      .catch(err => setPesan(pesanError(err)))
  }, [])

  const isian = name => ({
    value: isi[name],
    onChange: e => setIsi({ ...isi, [name]: e.target.value }),
    error: errors[name]?.[0],
  })

  const simpan = async () => {
    setMenyimpan(true); setErrors({}); setPesan('')
    try {
      const res = await buatModulOrtu(idAbk, Object.fromEntries(Object.entries(isi).filter(([, v]) => v !== '')))
      onSelesai(res.data.message)
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
      setPesan(pesanError(err))
      setMenyimpan(false)
    }
  }

  return (
    <Modal open size="lg" onClose={onClose} title="Kirim panduan latihan"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Batal</Button>
        <Button icon="ri-send-plane-line" loading={menyimpan} onClick={simpan}>Kirim</Button>
      </>}>
      <form className="ik-stack" onSubmit={e => { e.preventDefault(); simpan() }}>
        {pesan && <Alert tone="danger">{pesan}</Alert>}
        <TextField label="Judul" required maxLength={200} {...isian('judul')} />
        <TextArea label="Deskripsi" {...isian('deskripsi')} />
        <TextArea label="Tugas" {...isian('tugas')} />
        <TextField label="Tenggat" type="date" {...isian('deadline')} />
        <SelectField label="Modul acuan" placeholder="Tanpa modul acuan" options={modul} {...isian('id_modul')} />
      </form>
    </Modal>
  )
}
