import { useEffect, useState } from 'react'
import { Alert, Button, IconButton, Modal, SelectField, TextArea, TextField } from '../../../components/ui'
import { buatModul, daftarModul, pesanError, ubahModul } from '../api'

const KOLOM = ['judul', 'kompetensi', 'level', 'langkah', 'alat_bahan', 'rubrik']
const LEVEL_OPSI = Array.from({ length: 10 }, (_, i) => ({ value: String(i + 1), label: `Level ${i + 1}` }))

function siapkanParameter(modul) {
  if (modul?.parameter_level?.length) {
    return modul.parameter_level.map((item) => ({
      level: String(item.level ?? 1),
      parameter: item.parameter ?? '',
    }))
  }
  return [{ level: '1', parameter: '' }]
}

export default function ModulFormModal({ modul, onClose, onSelesai }) {
  const [isi, setIsi] = useState(() => Object.fromEntries(KOLOM.map(k => [k, modul?.[k] ?? ''])))
  const [parameterLevel, setParameterLevel] = useState(() => siapkanParameter(modul))
  const [sumber, setSumber] = useState('')
  const [pilihanSumber, setPilihanSumber] = useState([])
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    setIsi(Object.fromEntries(KOLOM.map(k => [k, modul?.[k] ?? ''])))
    setParameterLevel(siapkanParameter(modul))
  }, [modul])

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

  const ubahParameter = (index, key, value) => {
    setParameterLevel((prev) => prev.map((item, i) => (i === index ? { ...item, [key]: value } : item)))
  }

  const tambahParameter = () => {
    setParameterLevel((prev) => {
      const terpakai = new Set(prev.map((item) => Number(item.level)))
      const berikut = Array.from({ length: 10 }, (_, i) => i + 1).find((n) => !terpakai.has(n)) ?? 1
      return [...prev, { level: String(berikut), parameter: '' }]
    })
  }

  const hapusParameter = (index) => {
    setParameterLevel((prev) => prev.filter((_, i) => i !== index))
  }

  const simpan = async () => {
    setMenyimpan(true); setErrors({}); setPesan('')
    // Saat menambah, isian kosong tidak dikirim. Level kosong tidak pernah dikirim.
    const data = Object.fromEntries(Object.entries(isi).filter(([k, v]) => v !== '' || (modul && k !== 'level')))
    if (sumber) data.id_sumber = sumber

    const parameter = parameterLevel
      .filter((item) => item.parameter.trim() !== '')
      .map((item) => ({ level: Number(item.level), parameter: item.parameter.trim() }))
    if (modul || parameter.length > 0) data.parameter_level = parameter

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
        <Button icon="ri-save-line" loading={menyimpan} onClick={simpan}>
          {modul ? 'Simpan perubahan' : 'Simpan draf'}
        </Button>
      </>}>
      <form className="ik-stack" onSubmit={e => { e.preventDefault(); simpan() }}>
        {pesan && <Alert tone="danger">{pesan}</Alert>}
        {!modul && <Alert tone="info">Modul disimpan sebagai draf.</Alert>}
        {modul?.status === 'diterbitkan' && (
          <Alert tone="info">Modul sudah diterbitkan dan tetap dapat diubah atau ditambah materi.</Alert>
        )}
        {!modul && (
          <SelectField label="Salin dari modul lain" placeholder="Tidak menyalin" options={pilihanSumber}
            value={sumber} onChange={e => setSumber(e.target.value)} error={errors.id_sumber?.[0]}
            hint="Isian yang kamu kosongkan akan mengikuti modul sumber." />
        )}
        <TextField label="Judul" required={!sumber} {...isian('judul')} />
        <TextField label="Kompetensi" required={!sumber} {...isian('kompetensi')} />
        <TextField label="Level" type="number" min={1} max={10} hint="Target level modul, 1 sampai 10." {...isian('level')} />
        <TextArea label="Langkah" {...isian('langkah')} />
        <TextArea label="Alat dan bahan" {...isian('alat_bahan')} />
        <TextArea
          label="Rubrik penilaian"
          hint="Tulis aspek penilaian dan indikator keberhasilan. Contoh: Aspek: Ketepatan jahitan; Indikator: Jahitan lurus dan rapi."
          {...isian('rubrik')}
        />

        <div className="ik-stack">
          <div className="ik-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <b>Parameter per level</b>
              <div className="ik-muted" style={{ fontSize: 'var(--ik-text-sm)' }}>
                Jelaskan capaian atau indikator yang harus dikuasai siswa pada setiap level.
              </div>
            </div>
            <Button variant="secondary" size="sm" icon="ri-add-line" onClick={tambahParameter}>
              Tambah parameter level
            </Button>
          </div>
          {parameterLevel.length === 0 && (
            <Alert tone="info">Belum ada parameter level. Tambahkan bila modul memiliki target bertingkat.</Alert>
          )}
          {parameterLevel.map((item, index) => (
            <div key={index} className="ik-row" style={{ alignItems: 'flex-end', gap: 'var(--ik-space-3)' }}>
              <div style={{ flex: '0 1 140px' }}>
                <SelectField
                  label={`Level ${index + 1}`}
                  options={LEVEL_OPSI}
                  value={item.level}
                  onChange={(e) => ubahParameter(index, 'level', e.target.value)}
                  error={errors[`parameter_level.${index}.level`]?.[0]}
                />
              </div>
              <div style={{ flex: '1 1 260px' }}>
                <TextArea
                  label="Parameter / indikator level"
                  rows={2}
                  value={item.parameter}
                  onChange={(e) => ubahParameter(index, 'parameter', e.target.value)}
                  error={errors[`parameter_level.${index}.parameter`]?.[0]}
                  placeholder="Contoh: Menjahit lurus 20 cm secara mandiri dan rapi."
                />
              </div>
              <IconButton icon="ri-delete-bin-line" label={`Hapus parameter level ${index + 1}`} outline onClick={() => hapusParameter(index)} />
            </div>
          ))}
        </div>
      </form>
    </Modal>
  )
}
