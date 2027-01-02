import { useEffect, useState } from 'react'
import {
  Alert, Button, Card, CardBody, Modal, Segmented, Skeleton, TextArea, TextField,
} from '../../../components/ui'
import {
  buatAsesmen, daftarRubrik, detailAsesmen, kirimAsesmen, ubahAsesmen, unggahBukti,
} from '../api'

const NILAI = [1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))

const hariIni = () => new Date().toLocaleDateString('en-CA')   // format YYYY-MM-DD

export default function FormAsesmenSheet({ idAbk, idAsesmen, pendamping, onClose, onSaved }) {
  const [id, setId] = useState(idAsesmen)
  const [rubrik, setRubrik] = useState(null)
  const [asesmen, setAsesmen] = useState(null)
  const [periode, setPeriode] = useState('')
  const [tanggal, setTanggal] = useState(hariIni)
  const [isi, setIsi] = useState({})   // { id_rubrik: { nilai, catatan_observasi } }
  const [pesan, setPesan] = useState(null)
  const [proses, setProses] = useState(false)
  const [konfirmasi, setKonfirmasi] = useState(false)

  const pesanGalat = (err) => {
    const d = err.response?.data
    const rinci = Object.values(d?.errors || {})[0]?.[0]
    return { tone: 'danger', teks: rinci || d?.message || 'Aksi gagal. Periksa koneksi ke server.' }
  }

  useEffect(() => {
    const muat = async () => {
      try {
        const r = await daftarRubrik()
        if (idAsesmen) {
          const a = (await detailAsesmen(idAsesmen)).data.data
          setAsesmen(a)
          setPeriode(a.periode)
          setTanggal(a.tgl_asesmen)
          setIsi(Object.fromEntries(a.detail.map((d) => [d.id_rubrik,
            { nilai: d.nilai, catatan_observasi: d.catatan_observasi || '' }])))
        }
        setRubrik(r.data.data.data)
      } catch (err) {
        setPesan(pesanGalat(err))
      }
    }
    muat()
  }, [idAsesmen])

  const final = asesmen?.status === 'final'
  const bisaUbah = pendamping && !final

  const ganti = (idRubrik, kolom, nilai) =>
    setIsi((s) => ({ ...s, [idRubrik]: { ...s[idRubrik], [kolom]: nilai } }))

  // Menyimpan draf dan mengembalikan data asesmen terbaru.
  const simpan = async () => {
    // Backend hanya menerima rubrik yang sudah diberi nilai.
    const tanpaNilai = Object.values(isi).some((v) => !v.nilai && v.catatan_observasi)
    if (tanpaNilai) throw { response: { data: { message: 'Beri nilai pada rubrik yang sudah diberi catatan.' } } }

    const detail = Object.entries(isi)
      .filter(([, v]) => v.nilai)
      .map(([idRubrik, v]) => ({ id_rubrik: Number(idRubrik), ...v }))
    const data = { periode, tgl_asesmen: tanggal, detail }
    const res = id ? await ubahAsesmen(id, data) : await buatAsesmen(idAbk, data)
    setId(res.data.data.id_asesmen)
    setAsesmen(res.data.data)
    return res.data.data
  }

  const jalankan = async (aksi) => {
    setProses(true); setPesan(null)
    try {
      await aksi()
    } catch (err) {
      setPesan(pesanGalat(err))
    } finally {
      setProses(false)
    }
  }

  const simpanDraf = () => jalankan(async () => {
    await simpan()
    setPesan({ tone: 'success', teks: 'Draf tersimpan. Bukti sekarang bisa diunggah.' })
  })

  const kirim = () => {
    setKonfirmasi(false)
    jalankan(async () => {
      const a = await simpan()
      await kirimAsesmen(a.id_asesmen)
      onSaved('Asesmen berhasil dikirim.')
    })
  }

  const unggah = (idDetail, e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    jalankan(async () => {
      const res = await unggahBukti(id, idDetail, file)
      setAsesmen(res.data.data)
      setPesan({ tone: 'success', teks: 'Bukti berhasil diunggah.' })
    })
  }

  return (
    <Modal open size="lg" onClose={onClose} title={idAsesmen ? 'Asesmen' : 'Asesmen baru'}
      subtitle={final ? 'Sudah final, hanya bisa dilihat.' : 'Nilai 1 sampai 4.'}
      footer={bisaUbah && <>
        <Button variant="secondary" disabled={proses || !rubrik} onClick={simpanDraf}>Simpan draf</Button>
        <Button icon="ri-send-plane-line" loading={proses} disabled={proses || !rubrik} onClick={() => setKonfirmasi(true)}>Kirim final</Button>
      </>}>
      <div className="ik-stack">
        {pesan && <Alert tone={pesan.tone}>{pesan.teks}</Alert>}
        {!rubrik && !pesan && <Skeleton />}
        {rubrik && <>
          <TextField label="Periode" required maxLength={20} placeholder="Contoh: 2026-S2" value={periode}
            disabled={!bisaUbah} onChange={(e) => setPeriode(e.target.value)} />
          <TextField label="Tanggal asesmen" type="date" required value={tanggal}
            disabled={!bisaUbah} onChange={(e) => setTanggal(e.target.value)} />
          {rubrik.map((r) => {
            const d = asesmen?.detail.find((x) => x.id_rubrik === r.id_rubrik)
            const v = isi[r.id_rubrik] || {}
            return (
              <Card key={r.id_rubrik}>
                <CardBody>
                  <div className="ik-stack">
                    <div>
                      <b>{r.aspek}</b>{r.wajib ? ' (wajib)' : ''}
                      <div className="ik-muted">{r.indikator}</div>
                      {d?.nilai_sebelumnya && <div className="ik-muted">Nilai {asesmen.periode_pembanding}: {d.nilai_sebelumnya}</div>}
                    </div>
                    {bisaUbah
                      ? <Segmented label={`Nilai ${r.aspek}`} options={NILAI} value={v.nilai} onChange={(n) => ganti(r.id_rubrik, 'nilai', n)} />
                      : <div>Nilai: <b>{v.nilai ?? '-'}</b></div>}
                    <TextArea label="Catatan observasi" rows={2} disabled={!bisaUbah} value={v.catatan_observasi || ''}
                      onChange={(e) => ganti(r.id_rubrik, 'catatan_observasi', e.target.value)} />
                    {d?.file_bukti && <div>Bukti sudah diunggah.</div>}
                    {bisaUbah && (d
                      ? <label>Unggah bukti (PDF, JPG, PNG, MP4, maksimal 10 MB)
                          <input type="file" accept=".pdf,.jpg,.jpeg,.png,.mp4" disabled={proses} onChange={(e) => unggah(d.id_detail, e)} />
                        </label>
                      : <div className="ik-muted">Simpan draf dulu untuk mengunggah bukti.</div>)}
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </>}
      </div>

      <Modal open={konfirmasi} onClose={() => setKonfirmasi(false)} title="Kirim asesmen final?"
        footer={<>
          <Button variant="ghost" onClick={() => setKonfirmasi(false)}>Batal</Button>
          <Button onClick={kirim}>Ya, kirim</Button>
        </>}>
        Setelah dikirim, asesmen tidak bisa diubah lagi dan orang tua akan mendapat pemberitahuan.
      </Modal>
    </Modal>
  )
}
