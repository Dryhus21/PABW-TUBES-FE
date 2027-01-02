import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Button, Card, ErrorState, Modal, Skeleton, TextArea } from '../../../components/ui'
import { buatLog, daftarLog, formatTanggal, pesanError } from '../api'
import MediaLatihan from './MediaLatihan'

export default function CatatanLatihanModal({ panduan, onClose, onTersimpan }) {
  const id = panduan.id_modul_ortu
  const [catatan, setCatatan] = useState('')
  const [berkas, setBerkas] = useState(null)
  const [log, setLog] = useState(null)
  const [gagalMuat, setGagalMuat] = useState('')
  const [pesan, setPesan] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)
  const inputBerkas = useRef(null)

  const muat = useCallback(() => {
    setGagalMuat('')
    daftarLog(id).then(res => setLog(res.data.data)).catch(err => setGagalMuat(pesanError(err)))
  }, [id])
  useEffect(muat, [muat])

  const pilihBerkas = e => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    if (f.size > 50 * 1024 * 1024) return setPesan({ tone: 'danger', teks: 'Ukuran berkas maksimal 50 MB.' })
    setBerkas(f); setPesan(null)
  }

  const simpan = async () => {
    if (!catatan.trim() && !berkas) return setPesan({ tone: 'danger', teks: 'Isi catatan latihan atau unggah foto/video.' })
    setMenyimpan(true); setPesan(null)
    try {
      const res = await buatLog(id, { catatan: catatan.trim(), berkas })
      setCatatan(''); setBerkas(null)
      setPesan({ tone: 'success', teks: res.data.message })
      muat()
      onTersimpan()
    } catch (err) {
      const rinci = Object.values(err.response?.data?.errors ?? {}).flat().join(' ')
      setPesan({ tone: 'danger', teks: rinci || pesanError(err) })
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={panduan.judul}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Tutup</Button>
        <Button icon="ri-save-line" loading={menyimpan} onClick={simpan}>Simpan catatan</Button>
      </>}>
      <div className="ik-stack">
        {pesan && <Alert tone={pesan.tone}>{pesan.teks}</Alert>}
        {panduan.tugas && <p style={{ whiteSpace: 'pre-wrap' }}>{panduan.tugas}</p>}
        <TextArea label="Catatan latihan" maxLength={2000} value={catatan} onChange={e => setCatatan(e.target.value)} />
        <div className="ik-row" style={{ flexWrap: 'wrap' }}>
          <Button variant="secondary" icon="ri-upload-2-line" onClick={() => inputBerkas.current.click()}>Pilih foto/video</Button>
          <span>{berkas?.name ?? 'Belum ada berkas'}</span>
        </div>
        <input ref={inputBerkas} type="file" accept=".jpg,.jpeg,.png,.mp4" hidden onChange={pilihBerkas} aria-label="Foto atau video latihan" />

        <h3>Riwayat catatan</h3>
        {gagalMuat && <ErrorState text={gagalMuat} onRetry={muat} />}
        {!log && !gagalMuat && <Skeleton height={60} />}
        {log?.length === 0 && <p>Belum ada catatan.</p>}
        {log?.map((l, i) => (
          <Card key={i} padded>
            <div className="ik-stack">
              <b>{formatTanggal(l.created_at)}</b>
              {l.catatan && <div style={{ whiteSpace: 'pre-wrap' }}>{l.catatan}</div>}
              {l.path_file && <MediaLatihan path={l.path_file} />}
            </div>
          </Card>
        ))}
      </div>
    </Modal>
  )
}
