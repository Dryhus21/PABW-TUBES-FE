import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Button, DetailList, ErrorState, Modal, Skeleton, StatusBadge } from '../../../components/ui'
import { ambilModul, arsipkanModul, pesanError, terbitkanModul, unggahMateri, urlBerkas } from '../api'

const panjang = teks => teks ? <span style={{ whiteSpace: 'pre-wrap' }}>{teks}</span> : '-'

export default function ModulDetailModal({ id, user, onClose, onUbah, onBerubah }) {
  const [modul, setModul] = useState(null)
  const [gagalMuat, setGagalMuat] = useState('')
  const [pesan, setPesan] = useState(null) // { tone, teks }
  const [proses, setProses] = useState('') // 'materi' | 'terbitkan' | 'arsipkan'
  const [konfirmasi, setKonfirmasi] = useState('') // 'terbitkan' | 'arsipkan'
  const inputBerkas = useRef(null)

  const muat = useCallback(() => {
    setGagalMuat('')
    ambilModul(id).then(res => setModul(res.data.data)).catch(err => setGagalMuat(pesanError(err)))
  }, [id])
  useEffect(muat, [muat])

  const jalankan = async (nama, aksi) => {
    setProses(nama); setPesan(null); setKonfirmasi('')
    try {
      const res = await aksi()
      setPesan({ tone: 'success', teks: res.data.message })
      muat()
      onBerubah()
    } catch (err) {
      const rinci = Object.values(err.response?.data?.errors ?? {}).flat().join(' ')
      setPesan({ tone: 'danger', teks: rinci || pesanError(err) })
    } finally {
      setProses('')
    }
  }

  const pilihBerkas = e => {
    const berkas = e.target.files[0]
    e.target.value = ''
    if (!berkas) return
    if (berkas.size > 50 * 1024 * 1024) return setPesan({ tone: 'danger', teks: 'Ukuran berkas maksimal 50 MB.' })
    jalankan('materi', () => unggahMateri(id, berkas))
  }

  const bisaUbah = modul?.status === 'draft' && modul.id_penyusun === user.id_pengguna
  const bisaArsip = modul?.status === 'diterbitkan' && user.role === 'dinas'

  return (
    <>
      <Modal open size="lg" onClose={() => !konfirmasi && onClose()} title={modul?.judul ?? 'Detail modul'}
        footer={(bisaUbah || bisaArsip) && (
          <>
            {bisaUbah && <>
              <Button variant="ghost" icon="ri-edit-line" onClick={() => onUbah(modul)}>Ubah</Button>
              <Button variant="secondary" icon="ri-upload-2-line" loading={proses === 'materi'} onClick={() => inputBerkas.current.click()}>Unggah materi</Button>
              <Button icon="ri-send-plane-line" loading={proses === 'terbitkan'} onClick={() => setKonfirmasi('terbitkan')}>Terbitkan</Button>
            </>}
            {bisaArsip && <Button variant="danger" icon="ri-archive-line" loading={proses === 'arsipkan'} onClick={() => setKonfirmasi('arsipkan')}>Arsipkan</Button>}
          </>
        )}>
        <div className="ik-stack">
          {pesan && <Alert tone={pesan.tone}>{pesan.teks}</Alert>}
          {gagalMuat && <ErrorState text={gagalMuat} onRetry={muat} />}
          {!modul && !gagalMuat && <Skeleton height={160} />}
          {modul && (
            <>
              <StatusBadge status={modul.status} />
              <DetailList items={[
                { label: 'Kompetensi', value: modul.kompetensi },
                { label: 'Level', value: modul.level },
                { label: 'Penyusun', value: modul.penyusun?.nama },
                { label: 'Langkah', value: panjang(modul.langkah) },
                { label: 'Alat dan bahan', value: panjang(modul.alat_bahan) },
                { label: 'Rubrik', value: panjang(modul.rubrik) },
                { label: 'Materi', value: modul.materi_pendukung ? <a href={urlBerkas(modul.materi_pendukung)} target="_blank" rel="noreferrer">Buka materi</a> : '-' },
              ]} />
            </>
          )}
          <input ref={inputBerkas} type="file" accept=".pdf,.jpg,.jpeg,.png,.mp4" hidden onChange={pilihBerkas} aria-label="Berkas materi" />
        </div>
      </Modal>

      <Modal open={!!konfirmasi} onClose={() => setKonfirmasi('')}
        title={konfirmasi === 'arsipkan' ? 'Arsipkan modul ini?' : 'Terbitkan modul ini?'}
        footer={<>
          <Button variant="ghost" onClick={() => setKonfirmasi('')}>Batal</Button>
          {konfirmasi === 'arsipkan'
            ? <Button variant="danger" onClick={() => jalankan('arsipkan', () => arsipkanModul(id))}>Ya, arsipkan</Button>
            : <Button onClick={() => jalankan('terbitkan', () => terbitkanModul(id))}>Ya, terbitkan</Button>}
        </>}>
        {konfirmasi === 'arsipkan'
          ? 'Modul yang diarsipkan tidak bisa dipakai untuk jadwal baru.'
          : 'Setelah diterbitkan, modul tidak bisa diubah lagi.'}
      </Modal>
    </>
  )
}
