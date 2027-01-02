import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Button, Card, CardBody, EmptyState, ErrorState, ListRow, Skeleton, StatusBadge,
} from '../../../components/ui'
import { daftarAsesmen } from '../api'
import FormAsesmenSheet from './FormAsesmenSheet'

export default function TabAsesmen({ idAbk, pendamping }) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [buka, setBuka] = useState(null)   // null: tertutup, 'baru', atau id asesmen
  const [sukses, setSukses] = useState('')

  const muat = useCallback(async () => {
    setError('')
    try {
      const res = await daftarAsesmen(idAbk)
      setRows(res.data.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Riwayat asesmen gagal dimuat.')
    }
  }, [idAbk])

  useEffect(() => { muat() }, [muat])

  if (error) return <ErrorState text={error} onRetry={muat} />
  if (!rows) return <Skeleton />

  return (
    <div className="ik-stack">
      {sukses && <Alert tone="success">{sukses}</Alert>}
      {pendamping && (
        <div><Button icon="ri-add-line" onClick={() => { setSukses(''); setBuka('baru') }}>Asesmen baru</Button></div>
      )}
      <Card>
        <CardBody>
          {rows.length === 0 && <EmptyState title="Belum ada asesmen" text="Asesmen yang dibuat akan tampil di sini." />}
          {rows.map((a) => (
            <ListRow key={a.id_asesmen} title={`Periode ${a.periode}`}
              meta={[a.tgl_asesmen, a.ringkasan_capaian].filter(Boolean).join(' · ')}
              trail={<StatusBadge status={a.status} />}
              onClick={() => { setSukses(''); setBuka(a.id_asesmen) }} />
          ))}
        </CardBody>
      </Card>

      {buka && (
        <FormAsesmenSheet idAbk={idAbk} idAsesmen={buka === 'baru' ? null : buka} pendamping={pendamping}
          onClose={() => { setBuka(null); muat() }}
          onSaved={(teks) => { setSukses(teks); setBuka(null); muat() }} />
      )}
    </div>
  )
}
