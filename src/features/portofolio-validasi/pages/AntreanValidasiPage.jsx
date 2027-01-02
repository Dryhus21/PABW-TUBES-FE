import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert, Button, Card, DataTable, PageHeader, Segmented, SelectField, StatusBadge } from '../../../components/ui'
import { daftarKeterampilan, daftarValidasi, formatTanggal, pesanError } from '../api'

const STATUS = [
  { value: 'menunggu_validasi', label: 'Menunggu' },
  { value: 'perlu_perbaikan', label: 'Perlu perbaikan' },
  { value: 'terverifikasi', label: 'Terverifikasi' },
  { value: 'semua', label: 'Semua' },
]

const KOLOM = [
  { key: 'tgl_pengajuan', header: 'Tanggal pengajuan', mobile: 'meta', render: r => formatTanggal(r.tgl_pengajuan) },
  { key: 'abk', header: 'Nama ABK', mobile: 'title', render: r => <b>{r.bukti?.portofolio?.abk?.nama ?? '-'}</b> },
  { key: 'sekolah', header: 'Sekolah', mobile: 'meta', render: r => r.bukti?.portofolio?.abk?.sekolah?.nama_sekolah ?? '-' },
  { key: 'keterampilan', header: 'Keterampilan', mobile: 'meta', render: r => r.bukti?.keterampilan?.nama_keterampilan ?? '-' },
  { key: 'guru', header: 'Guru', mobile: 'meta', render: r => r.bukti?.guru?.nama ?? '-' },
  { key: 'status', header: 'Status', mobile: 'trail', render: r => <StatusBadge status={r.status} /> },
]

export default function AntreanValidasiPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? 'menunggu_validasi'
  const [keterampilan, setKeterampilan] = useState('')
  const [opsi, setOpsi] = useState([])
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    daftarKeterampilan()
      .then(d => setOpsi(d.map(k => ({ value: k.id_keterampilan, label: k.nama_keterampilan }))))
      .catch(err => setError(pesanError(err)))
  }, [])

  const muat = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await daftarValidasi({ 'filter[status]': status, 'filter[id_keterampilan]': keterampilan || undefined, page })
      setData(res.data.data)
    } catch (err) {
      setError(pesanError(err))
    } finally {
      setLoading(false)
    }
  }, [status, keterampilan, page])
  useEffect(() => { muat() }, [muat])

  return (
    <>
      <PageHeader title="Validasi kompetensi" description="Periksa bukti kompetensi yang diajukan guru." />
      <div className="ik-stack">
        {state?.sukses && <Alert tone="success">{state.sukses}</Alert>}
        {error && <Alert tone="danger">{error}</Alert>}
        <div className="ik-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Segmented label="Status pengajuan" options={STATUS} value={status}
            onChange={v => { setPage(1); setParams({ status: v }, { replace: true }) }} />
          <SelectField aria-label="Keterampilan" placeholder="Semua keterampilan" options={opsi} value={keterampilan}
            onChange={e => { setKeterampilan(e.target.value); setPage(1) }} />
        </div>
        <Card>
          <DataTable
            columns={KOLOM} rows={data?.data ?? []} rowKey="id_permintaan" loading={loading} error={error} onRetry={muat}
            onRowClick={r => navigate(`/dinas/portofolio-validasi/${r.id_permintaan}`)} caption="Antrean validasi"
            footer={data && (
              <>
                <span>{data.total} pengajuan, halaman {data.current_page} dari {data.last_page}</span>
                <span className="ik-row">
                  <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</Button>
                  <Button variant="secondary" size="sm" disabled={page >= data.last_page} onClick={() => setPage(page + 1)}>Berikutnya</Button>
                </span>
              </>
            )}
          />
        </Card>
      </div>
    </>
  )
}
