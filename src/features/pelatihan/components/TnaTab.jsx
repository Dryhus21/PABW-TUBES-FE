import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Card, DataTable, Modal, TextField } from '../../../components/ui'
import { buatTna, daftarModul, daftarTna, pesanError } from '../api'

const KOLOM = [
  { key: 'wilayah', header: 'Wilayah', mobile: 'meta' },
  { key: 'kompetensi', header: 'Kompetensi', mobile: 'title', render: r => <b>{r.kompetensi}</b> },
  { key: 'periode', header: 'Periode', mobile: 'trail' },
  { key: 'modul', header: 'Modul terkait', mobile: 'meta', render: r => r.modul?.map(m => m.judul).join(', ') || '-' },
]

export default function TnaTab() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')
  const [page, setPage] = useState(1)
  const [tambah, setTambah] = useState(false)

  const muat = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await daftarTna({ page })
      setData(res.data.data)
    } catch (err) {
      setError(pesanError(err))
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { muat() }, [muat])

  return (
    <div className="ik-stack">
      {sukses && <Alert tone="success">{sukses}</Alert>}
      {error && <Alert tone="danger">{error}</Alert>}

      <Card>
        <div className="ik-row" style={{ padding: 'var(--ik-space-4)', justifyContent: 'flex-end' }}>
          <Button icon="ri-add-line" onClick={() => { setSukses(''); setTambah(true) }}>Tambah kebutuhan</Button>
        </div>
        <DataTable
          columns={KOLOM} rows={data?.data ?? []} rowKey="id_tna" loading={loading} error={error} onRetry={muat}
          caption="Daftar kebutuhan TNA"
          footer={data && (
            <>
              <span>{data.total} kebutuhan, halaman {data.current_page} dari {data.last_page}</span>
              <span className="ik-row">
                <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</Button>
                <Button variant="secondary" size="sm" disabled={page >= data.last_page} onClick={() => setPage(page + 1)}>Berikutnya</Button>
              </span>
            </>
          )}
        />
      </Card>

      {tambah && <TnaForm onClose={() => setTambah(false)}
        onSelesai={pesan => { setTambah(false); setSukses(pesan); setPage(1); muat() }} />}
    </div>
  )
}

function TnaForm({ onClose, onSelesai }) {
  const [isi, setIsi] = useState({ wilayah: '', kompetensi: '', periode: '' })
  const [terkait, setTerkait] = useState([])
  const [modul, setModul] = useState([])
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    daftarModul({ 'filter[status]': 'diterbitkan', per_page: 100 })
      .then(res => setModul(res.data.data.data))
      .catch(err => setPesan(pesanError(err)))
  }, [])

  const isian = name => ({
    value: isi[name],
    onChange: e => setIsi({ ...isi, [name]: e.target.value }),
    error: errors[name]?.[0],
  })
  const centang = id => setTerkait(t => t.includes(id) ? t.filter(x => x !== id) : [...t, id])

  const simpan = async () => {
    setMenyimpan(true); setErrors({}); setPesan('')
    try {
      const res = await buatTna({ ...isi, id_modul: terkait })
      onSelesai(res.data.message)
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
      setPesan(pesanError(err))
      setMenyimpan(false)
    }
  }

  return (
    <Modal open size="lg" onClose={onClose} title="Tambah kebutuhan TNA"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Batal</Button>
        <Button icon="ri-save-line" loading={menyimpan} onClick={simpan}>Simpan</Button>
      </>}>
      <form className="ik-stack" onSubmit={e => { e.preventDefault(); simpan() }}>
        {pesan && <Alert tone="danger">{pesan}</Alert>}
        <TextField label="Wilayah" required maxLength={100} {...isian('wilayah')} />
        <TextField label="Kompetensi" required maxLength={150} {...isian('kompetensi')} />
        <TextField label="Periode" required maxLength={20} hint="Contoh: 2027 Semester 1" {...isian('periode')} />
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend>Modul terkait (boleh kosong)</legend>
          {modul.map(m => (
            <label key={m.id_modul} className="ik-row">
              <input type="checkbox" checked={terkait.includes(m.id_modul)} onChange={() => centang(m.id_modul)} />
              {m.judul}
            </label>
          ))}
          {modul.length === 0 && <div className="ik-field__hint">Belum ada modul yang diterbitkan.</div>}
        </fieldset>
      </form>
    </Modal>
  )
}
