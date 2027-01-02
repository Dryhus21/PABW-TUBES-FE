import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, DataTable, SelectField, StatusBadge } from '../../../components/ui'
import { daftarJadwal, formatTanggal, pesanError } from '../api'
import JadwalFormModal from './JadwalFormModal'

const STATUS_OPSI = [
  { value: 'dijadwalkan', label: 'Dijadwalkan' },
  { value: 'terlaksana', label: 'Terlaksana' },
  { value: 'selesai', label: 'Selesai' },
]

const KOLOM = [
  { key: 'tanggal', header: 'Tanggal', mobile: 'meta', render: r => formatTanggal(r.tanggal) },
  { key: 'modul', header: 'Modul', mobile: 'title', render: r => <b>{r.modul?.judul ?? '-'}</b> },
  { key: 'lokasi', header: 'Lokasi', mobile: 'meta' },
  { key: 'guru', header: 'Guru', mobile: 'meta', render: r => r.guru?.nama ?? '-' },
  { key: 'jumlah_peserta', header: 'Peserta', align: 'right', mobile: 'meta' },
  { key: 'status', header: 'Status', mobile: 'trail', render: r => <StatusBadge status={r.status} /> },
]

export default function JadwalTab({ user }) {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [tambah, setTambah] = useState(false)

  const muat = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await daftarJadwal({ status: status || undefined, page })
      setData(res.data.data)
    } catch (err) {
      setError(pesanError(err))
    } finally {
      setLoading(false)
    }
  }, [status, page])

  useEffect(() => { muat() }, [muat])

  return (
    <div className="ik-stack">
      {sukses && <Alert tone="success">{sukses}</Alert>}
      {error && <Alert tone="danger">{error}</Alert>}

      <Card>
        <div style={{ padding: 'var(--ik-space-4)' }}>
          <div className="ik-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <SelectField aria-label="Status jadwal" placeholder="Semua status" options={STATUS_OPSI} value={status}
              onChange={e => { setStatus(e.target.value); setPage(1) }} />
            <Button icon="ri-calendar-line" onClick={() => { setSukses(''); setTambah(true) }}>Buat jadwal</Button>
          </div>
        </div>
        <DataTable
          columns={KOLOM} rows={data?.data ?? []} rowKey="id_jadwal" loading={loading} error={error} onRetry={muat}
          onRowClick={r => navigate(`${user.role === 'dinas' ? '/dinas' : '/guru'}/pelatihan/jadwal/${r.id_jadwal}`)}
          caption="Daftar jadwal pelatihan"
          footer={data && (
            <>
              <span>{data.total} jadwal, halaman {data.current_page} dari {data.last_page}</span>
              <span className="ik-row">
                <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</Button>
                <Button variant="secondary" size="sm" disabled={page >= data.last_page} onClick={() => setPage(page + 1)}>Berikutnya</Button>
              </span>
            </>
          )}
        />
      </Card>

      {tambah && <JadwalFormModal user={user} onClose={() => setTambah(false)}
        onSelesai={pesan => { setTambah(false); setSukses(pesan); setPage(1); muat() }} />}
    </div>
  )
}
