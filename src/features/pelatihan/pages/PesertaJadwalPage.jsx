import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert, Button, Card, DataTable, DetailList, ErrorState, Modal, PageHeader,
  Segmented, Skeleton, StatusBadge, TextArea, TextField,
} from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import { formatTanggal, pesanError, pesertaJadwal, simpanHasil, unggahDokumentasi, urlBerkas } from '../api'

const KEHADIRAN = [
  { value: 'hadir', label: 'Hadir' },
  { value: 'izin', label: 'Izin' },
  { value: 'tidak_hadir', label: 'Tidak hadir' },
]

export default function PesertaJadwalPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [jadwal, setJadwal] = useState(null)
  const [isi, setIsi] = useState({}) // per id_abk
  const [gagalMuat, setGagalMuat] = useState('')
  const [pesan, setPesan] = useState(null)
  const [menyimpan, setMenyimpan] = useState('') // 'draf' | 'final'
  const [konfirmasi, setKonfirmasi] = useState(false)
  const [mengunggah, setMengunggah] = useState(null) // id_hasil
  const inputBerkas = useRef(null)
  const tujuanUnggah = useRef(null)

  const pakaiData = data => {
    setJadwal(data)
    setIsi(Object.fromEntries(data.hasil.map(h => [h.id_abk, {
      kehadiran: h.kehadiran ?? '', nilai_praktik: h.nilai_praktik ?? '', catatan: h.catatan ?? '',
    }])))
  }

  const muat = useCallback(() => {
    setGagalMuat('')
    pesertaJadwal(id).then(res => pakaiData(res.data.data)).catch(err => setGagalMuat(pesanError(err)))
  }, [id])
  useEffect(muat, [muat])

  const final = jadwal?.status === 'selesai'
  const bisaEdit = user?.role === 'guru'
  const readOnly = !bisaEdit || final
  const ubah = (idAbk, kolom, nilai) => setIsi(s => ({ ...s, [idAbk]: { ...s[idAbk], [kolom]: nilai } }))

  const periksa = () => {
    const baris = Object.values(isi)
    if (baris.some(b => !b.kehadiran)) return 'Isi kehadiran semua peserta dulu.'
    const salah = baris.some(b => b.nilai_praktik !== '' && !(Number.isInteger(+b.nilai_praktik) && +b.nilai_praktik >= 0 && +b.nilai_praktik <= 100))
    return salah ? 'Nilai harus bilangan bulat 0 sampai 100.' : ''
  }

  const simpan = async draf => {
    setKonfirmasi(false)
    const masalah = periksa()
    if (masalah) return setPesan({ tone: 'danger', teks: masalah })
    setMenyimpan(draf ? 'draf' : 'final'); setPesan(null)
    try {
      const res = await simpanHasil(id, {
        simpan_sebagai_draft: draf,
        hasil: jadwal.hasil.map(h => {
          const b = isi[h.id_abk]
          return { id_abk: h.id_abk, kehadiran: b.kehadiran, nilai_praktik: b.nilai_praktik === '' ? null : +b.nilai_praktik, catatan: b.catatan || null }
        }),
      })
      pakaiData(res.data.data)
      setPesan({ tone: 'success', teks: res.data.message })
    } catch (err) {
      const rinci = Object.values(err.response?.data?.errors ?? {}).flat().join(' ')
      setPesan({ tone: 'danger', teks: rinci || pesanError(err) })
    } finally {
      setMenyimpan('')
    }
  }

  const unggah = async e => {
    const berkas = e.target.files[0]
    e.target.value = ''
    if (!berkas) return
    if (berkas.size > 50 * 1024 * 1024) return setPesan({ tone: 'danger', teks: 'Ukuran berkas maksimal 50 MB.' })
    const idHasil = tujuanUnggah.current
    setMengunggah(idHasil); setPesan(null)
    try {
      const res = await unggahDokumentasi(idHasil, berkas)
      // Hanya perbarui berkasnya, supaya isian yang belum disimpan tidak hilang.
      setJadwal(j => ({ ...j, hasil: j.hasil.map(h => h.id_hasil === idHasil ? { ...h, file_dokumentasi: res.data.data.file_dokumentasi } : h) }))
      setPesan({ tone: 'success', teks: res.data.message })
    } catch (err) {
      const rinci = Object.values(err.response?.data?.errors ?? {}).flat().join(' ')
      setPesan({ tone: 'danger', teks: rinci || pesanError(err) })
    } finally {
      setMengunggah(null)
    }
  }

  const kolom = [
    { key: 'nama', header: 'Peserta', mobile: 'title', render: h => <b>{h.abk?.nama}</b> },
    { key: 'kehadiran', header: 'Kehadiran', mobile: 'meta', render: h => readOnly
      ? KEHADIRAN.find(k => k.value === h.kehadiran)?.label ?? '-'
      : <Segmented label={`Kehadiran ${h.abk?.nama}`} options={KEHADIRAN} value={isi[h.id_abk]?.kehadiran} onChange={v => ubah(h.id_abk, 'kehadiran', v)} /> },
    { key: 'nilai', header: 'Nilai (0-100)', mobile: 'meta', render: h => readOnly
      ? h.nilai_praktik ?? '-'
      : <TextField type="number" min={0} max={100} aria-label={`Nilai ${h.abk?.nama}`} value={isi[h.id_abk]?.nilai_praktik ?? ''} onChange={e => ubah(h.id_abk, 'nilai_praktik', e.target.value)} /> },
    { key: 'catatan', header: 'Catatan', mobile: 'meta', render: h => readOnly
      ? h.catatan ?? '-'
      : <TextArea rows={2} aria-label={`Catatan ${h.abk?.nama}`} value={isi[h.id_abk]?.catatan ?? ''} onChange={e => ubah(h.id_abk, 'catatan', e.target.value)} /> },
    { key: 'dokumentasi', header: 'Dokumentasi', mobile: 'meta', render: h => (
      <span className="ik-row">
        {h.file_dokumentasi && <a href={urlBerkas(h.file_dokumentasi)} target="_blank" rel="noreferrer">Lihat</a>}
        {!readOnly && <Button variant="secondary" size="sm" icon="ri-upload-2-line" loading={mengunggah === h.id_hasil}
          onClick={() => { tujuanUnggah.current = h.id_hasil; inputBerkas.current.click() }}>Unggah</Button>}
        {readOnly && !h.file_dokumentasi && '-'}
      </span>
    ) },
  ]

  const daftarPath = user?.role === 'dinas' ? '/dinas/pelatihan?tab=jadwal' : '/guru/pelatihan?tab=jadwal'

  return (
    <>
      <PageHeader
        title="Peserta jadwal"
        description={bisaEdit ? 'Isi kehadiran, nilai, dan catatan setiap peserta.' : 'Lihat kehadiran, nilai, dan catatan peserta.'}
        onBack={() => navigate(daftarPath)}
        breadcrumbs={[{ label: 'Pelatihan', to: daftarPath }, { label: 'Peserta' }]}
      />
      <div className="ik-stack">
        {pesan && <Alert tone={pesan.tone}>{pesan.teks}</Alert>}
        {gagalMuat && <ErrorState text={gagalMuat} onRetry={muat} />}
        {!jadwal && !gagalMuat && <Skeleton height={200} />}
        {jadwal && (
          <>
            <Card padded>
              <DetailList items={[
                { label: 'Modul', value: jadwal.modul?.judul },
                { label: 'Tanggal', value: formatTanggal(jadwal.tanggal) },
                { label: 'Lokasi', value: jadwal.lokasi },
                { label: 'Status', value: <StatusBadge status={jadwal.status} /> },
              ]} />
            </Card>
            <Card>
              <DataTable columns={kolom} rows={jadwal.hasil} rowKey="id_hasil" caption="Peserta jadwal" />
            </Card>
            {bisaEdit && !final && (
              <span className="ik-row">
                <Button variant="secondary" icon="ri-save-line" loading={menyimpan === 'draf'} disabled={!!menyimpan} onClick={() => simpan(true)}>Simpan draf</Button>
                <Button icon="ri-check-line" loading={menyimpan === 'final'} disabled={!!menyimpan} onClick={() => setKonfirmasi(true)}>Finalkan hasil</Button>
              </span>
            )}
          </>
        )}
        <input ref={inputBerkas} type="file" accept=".jpg,.jpeg,.png,.mp4" hidden onChange={unggah} aria-label="Berkas dokumentasi" />
      </div>

      <Modal open={konfirmasi} onClose={() => setKonfirmasi(false)} title="Finalkan hasil?"
        footer={<>
          <Button variant="ghost" onClick={() => setKonfirmasi(false)}>Batal</Button>
          <Button onClick={() => simpan(false)}>Ya, finalkan</Button>
        </>}>
        Setelah final, hasil tidak bisa diubah lagi dan orang tua akan diberi tahu.
      </Modal>
    </>
  )
}
