import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Modal, Segmented, SelectField, TextArea } from '../../../components/ui'
import { daftarKeterampilan, formatTanggal, gantiBukti, pesanError, unggahBukti } from '../api'

const SUMBER = [
  { value: 'berkas', label: 'Unggah berkas' },
  { value: 'pelatihan', label: 'Hasil pelatihan' },
]

// bukti = null berarti unggah baru.
export default function BuktiFormModal({ idAbk, bukti, riwayat, onClose, onSelesai }) {
  const [isi, setIsi] = useState({ id_keterampilan: bukti?.id_keterampilan ?? '', keterangan: bukti?.keterangan ?? '', id_hasil_pelatihan: '' })
  const [sumber, setSumber] = useState('berkas')
  const [berkas, setBerkas] = useState(null)
  const [keterampilan, setKeterampilan] = useState([])
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)
  const inputBerkas = useRef(null)
  const wajibBerkas = bukti?.status_validasi === 'perlu_unggah_ulang'

  useEffect(() => {
    daftarKeterampilan()
      .then(data => setKeterampilan(data.map(k => ({ value: k.id_keterampilan, label: k.nama_keterampilan }))))
      .catch(err => setPesan(pesanError(err)))
  }, [])

  const isian = name => ({
    value: isi[name],
    onChange: e => setIsi({ ...isi, [name]: e.target.value }),
    error: errors[name]?.[0],
  })

  const pilihBerkas = e => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    const video = f.type.startsWith('video/')
    if (f.size > (video ? 50 : 10) * 1024 * 1024) {
      setBerkas(null)
      return setErrors({ ...errors, berkas: [video ? 'Video maksimal 50 MB.' : 'Foto dan dokumen maksimal 10 MB.'] })
    }
    setBerkas(f); setErrors({ ...errors, berkas: undefined })
  }

  const simpan = async () => {
    const dariPelatihan = !bukti && sumber === 'pelatihan'
    if (dariPelatihan && !isi.id_hasil_pelatihan) return setErrors({ id_hasil_pelatihan: ['Pilih hasil pelatihan.'] })
    if (!dariPelatihan && !berkas && (!bukti || wajibBerkas)) return setErrors({ berkas: ['Berkas bukti wajib dipilih.'] })

    setMenyimpan(true); setErrors({}); setPesan('')
    const data = { id_keterampilan: isi.id_keterampilan, keterangan: isi.keterangan }
    if (dariPelatihan) data.id_hasil_pelatihan = isi.id_hasil_pelatihan
    else data.berkas = berkas
    try {
      const res = bukti ? await gantiBukti(bukti.id_bukti, data) : await unggahBukti(idAbk, data)
      onSelesai(res.data.message)
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
      setPesan(pesanError(err))
      setMenyimpan(false)
    }
  }

  return (
    <Modal open size="lg" onClose={onClose} title={bukti ? 'Ganti bukti' : 'Unggah bukti'}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Batal</Button>
        <Button icon="ri-save-line" loading={menyimpan} onClick={simpan}>Simpan</Button>
      </>}>
      <form className="ik-stack" onSubmit={e => { e.preventDefault(); simpan() }}>
        {pesan && <Alert tone="danger">{pesan}</Alert>}
        <SelectField label="Keterampilan" required placeholder="Pilih keterampilan" options={keterampilan} {...isian('id_keterampilan')} />
        <TextArea label="Keterangan" required maxLength={2000} {...isian('keterangan')} />

        {!bukti && <Segmented label="Sumber bukti" options={SUMBER} value={sumber} onChange={v => { setSumber(v); setErrors({}) }} />}

        {!bukti && sumber === 'pelatihan' ? (
          <SelectField label="Hasil pelatihan" required placeholder="Pilih hasil pelatihan"
            options={riwayat.map(r => ({ value: r.id_hasil, label: `${r.modul} (${formatTanggal(r.tanggal)})` }))}
            hint="Yang bisa dipakai hanya hasil final yang punya dokumentasi."
            {...isian('id_hasil_pelatihan')} />
        ) : (
          <>
            <div className="ik-row" style={{ flexWrap: 'wrap' }}>
              <Button variant="secondary" icon="ri-upload-2-line" onClick={() => inputBerkas.current.click()}>Pilih berkas</Button>
              <span>{berkas?.name ?? (bukti && !wajibBerkas ? 'Kosongkan bila berkas tidak diganti' : 'Belum ada berkas')}</span>
            </div>
            <div className="ik-field__hint">JPG, PNG, atau PDF maksimal 10 MB. MP4 maksimal 50 MB.</div>
            <input ref={inputBerkas} type="file" accept=".jpg,.jpeg,.png,.pdf,.mp4" hidden onChange={pilihBerkas} aria-label="Berkas bukti" />
          </>
        )}
        {errors.berkas && <Alert tone="danger">{errors.berkas[0]}</Alert>}
      </form>
    </Modal>
  )
}
