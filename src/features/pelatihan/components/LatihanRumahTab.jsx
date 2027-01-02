import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Button, Card, EmptyState, ErrorState, ListRow, SelectField, Skeleton, StatusBadge,
} from '../../../components/ui'
import { daftarAbk, daftarModulOrtu, formatTanggal, pesanError } from '../api'
import PanduanFormModal from './PanduanFormModal'
import PanduanDetailModal from './PanduanDetailModal'

export default function LatihanRumahTab({ user }) {
  const [abk, setAbk] = useState([])
  const [idAbk, setIdAbk] = useState('')
  const [daftar, setDaftar] = useState(null)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')
  const [tambah, setTambah] = useState(false)
  const [detail, setDetail] = useState(null)

  useEffect(() => { daftarAbk().then(setAbk).catch(err => setError(pesanError(err))) }, [])

  const muat = useCallback(() => {
    if (!idAbk) return
    setDaftar(null); setError('')
    daftarModulOrtu(idAbk).then(res => setDaftar(res.data.data)).catch(err => setError(pesanError(err)))
  }, [idAbk])
  useEffect(muat, [muat])

  return (
    <div className="ik-stack">
      {sukses && <Alert tone="success">{sukses}</Alert>}
      <Card padded>
        <div className="ik-stack">
          <div className="ik-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <SelectField label="Siswa" placeholder="Pilih siswa" options={abk.map(a => ({ value: a.id_abk, label: a.nama }))}
              value={idAbk} onChange={e => { setIdAbk(e.target.value); setSukses('') }} />
            <Button icon="ri-send-plane-line" disabled={!idAbk} onClick={() => { setSukses(''); setTambah(true) }}>Kirim panduan</Button>
          </div>

          {error && <ErrorState text={error} onRetry={idAbk ? muat : undefined} />}
          {!idAbk && !error && <EmptyState title="Pilih siswa" text="Panduan latihan di rumah tampil setelah siswa dipilih." />}
          {idAbk && !daftar && !error && <Skeleton height={80} />}
          {daftar?.length === 0 && <EmptyState title="Belum ada panduan" text="Kirim panduan pertama untuk siswa ini." />}
          {daftar?.map(p => (
            <ListRow key={p.id_modul_ortu} icon="ri-home-heart-line" title={p.judul}
              meta={`Tenggat: ${formatTanggal(p.deadline)} · ${p.jumlah_log} catatan`}
              trail={<StatusBadge status={p.status} />} onClick={() => { setSukses(''); setDetail(p) }} />
          ))}
        </div>
      </Card>

      {tambah && <PanduanFormModal idAbk={idAbk} onClose={() => setTambah(false)}
        onSelesai={pesan => { setTambah(false); setSukses(pesan); muat() }} />}
      {detail && <PanduanDetailModal panduan={detail} user={user} onClose={() => setDetail(null)}
        onSelesai={pesan => { setDetail(null); setSukses(pesan); muat() }} />}
    </div>
  )
}
