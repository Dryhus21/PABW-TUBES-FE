import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Card, DetailList, ErrorState, Modal, Skeleton, StatusBadge } from '../../../components/ui'
import { daftarLog, formatTanggal, pesanError, ubahStatusModulOrtu, urlBerkas } from '../api'

const panjang = teks => teks ? <span style={{ whiteSpace: 'pre-wrap' }}>{teks}</span> : '-'

function Media({ path }) {
  const url = urlBerkas(path)
  const gaya = { maxWidth: '100%', maxHeight: 280, borderRadius: 'var(--ik-radius-xl)' }
  return path.toLowerCase().endsWith('.mp4')
    ? <video src={url} controls style={gaya} />
    : <img src={url} alt="Foto latihan di rumah" style={gaya} />
}

export default function PanduanDetailModal({ panduan, user, onClose, onSelesai }) {
  const id = panduan.id_modul_ortu
  const [log, setLog] = useState(null)
  const [gagalMuat, setGagalMuat] = useState('')
  const [pesan, setPesan] = useState('')
  const [konfirmasi, setKonfirmasi] = useState('') // 'selesai' | 'dibatalkan'
  const [menyimpan, setMenyimpan] = useState(false)

  const muat = useCallback(() => {
    setGagalMuat('')
    daftarLog(id).then(res => setLog(res.data.data)).catch(err => setGagalMuat(pesanError(err)))
  }, [id])
  useEffect(muat, [muat])

  const ubahStatus = async () => {
    const status = konfirmasi
    setKonfirmasi(''); setMenyimpan(true); setPesan('')
    try {
      const res = await ubahStatusModulOrtu(id, status)
      onSelesai(res.data.message)
    } catch (err) {
      setPesan(pesanError(err))
      setMenyimpan(false)
    }
  }

  const bisaUbah = panduan.status === 'aktif' && panduan.id_guru === user.id_pengguna

  return (
    <>
      <Modal open size="lg" onClose={() => !konfirmasi && onClose()} title={panduan.judul}
        footer={bisaUbah && <>
          <Button variant="danger" icon="ri-close-line" disabled={menyimpan} onClick={() => setKonfirmasi('dibatalkan')}>Batalkan</Button>
          <Button icon="ri-check-line" loading={menyimpan} onClick={() => setKonfirmasi('selesai')}>Selesai</Button>
        </>}>
        <div className="ik-stack">
          {pesan && <Alert tone="danger">{pesan}</Alert>}
          <StatusBadge status={panduan.status} />
          <DetailList items={[
            { label: 'Deskripsi', value: panjang(panduan.deskripsi) },
            { label: 'Tugas', value: panjang(panduan.tugas) },
            { label: 'Tenggat', value: formatTanggal(panduan.deadline) },
            { label: 'Modul acuan', value: panduan.modul?.judul },
          ]} />
          <h3>Catatan dari orang tua</h3>
          {gagalMuat && <ErrorState text={gagalMuat} onRetry={muat} />}
          {!log && !gagalMuat && <Skeleton height={80} />}
          {log?.length === 0 && <p>Belum ada catatan dari orang tua.</p>}
          {log?.map((l, i) => (
            <Card key={i} padded>
              <div className="ik-stack">
                <b>{l.orang_tua?.nama ?? 'Orang tua'} · {formatTanggal(l.created_at)}</b>
                <div>{panjang(l.catatan)}</div>
                {l.path_file && <Media path={l.path_file} />}
              </div>
            </Card>
          ))}
        </div>
      </Modal>

      <Modal open={!!konfirmasi} onClose={() => setKonfirmasi('')}
        title={konfirmasi === 'selesai' ? 'Tandai panduan selesai?' : 'Batalkan panduan?'}
        footer={<>
          <Button variant="ghost" onClick={() => setKonfirmasi('')}>Kembali</Button>
          <Button variant={konfirmasi === 'selesai' ? 'primary' : 'danger'} onClick={ubahStatus}>Ya, lanjutkan</Button>
        </>}>
        Setelah diubah, orang tua tidak bisa lagi menambah catatan pada panduan ini.
      </Modal>
    </>
  )
}
