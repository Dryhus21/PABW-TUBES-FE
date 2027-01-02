import { useCallback, useEffect, useState } from 'react'
import {
  Badge, Button, Card, DataTable, EmptyState, ErrorState,
  SelectField, StatusBadge, TextField,
} from '../../../components/ui'
import { ambilLogAktivitas, ekstrakError, ekstrakPaginasi, isAbortError } from '../api'
import PaginationFooter from './PaginationFooter'

const JENIS_OPSI = [
  { value: 'administrasi', label: 'Administrasi' },
  { value: 'autentikasi', label: 'Autentikasi' },
  { value: 'persetujuan', label: 'Persetujuan' },
  { value: 'asesmen', label: 'Asesmen' },
  { value: 'pelatihan', label: 'Pelatihan' },
  { value: 'penyaluran', label: 'Penyaluran' },
  { value: 'pelaporan', label: 'Pelaporan' },
]

function formatWaktu(iso) {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return String(iso)
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function TabLogAktivitas() {
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const [jenis, setJenis] = useState('')
  const [dari, setDari] = useState('')
  const [sampai, setSampai] = useState('')

  const muat = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    setFieldErrors({})
    try {
      const params = { page, per_page: 15 }
      if (jenis) params['filter[jenis]'] = jenis
      if (dari) params.dari = dari
      if (sampai) params.sampai = sampai

      const res = await ambilLogAktivitas(params, { signal })
      const hasil = ekstrakPaginasi(res)
      setRows(hasil.items)
      setMeta(hasil.meta)
    } catch (err) {
      if (isAbortError(err)) return
      const info = ekstrakError(err, 'Gagal memuat log aktivitas.')
      setFieldErrors(info.fieldErrors)
      setError(info.message)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [page, jenis, dari, sampai])

  useEffect(() => {
    const ctrl = new AbortController()
    muat(ctrl.signal)
    return () => ctrl.abort()
  }, [muat])

  const resetFilter = () => {
    setJenis('')
    setDari('')
    setSampai('')
    setPage(1)
  }

  const kolom = [
    {
      key: 'waktu',
      header: 'Waktu',
      mobile: 'meta',
      render: (r) => formatWaktu(r.waktu),
    },
    {
      key: 'pengguna',
      header: 'Pengguna',
      mobile: 'meta',
      render: (r) => (
        <div>
          <b>{r.pengguna?.nama || 'Sistem'}</b>
          {r.pengguna?.role && (
            <div className="ik-muted" style={{ fontSize: 'var(--ik-text-xs)' }}>
              {r.pengguna.role}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'jenis',
      header: 'Jenis',
      mobile: 'meta',
      render: (r) => <Badge tone="info" plain>{r.jenis || '-'}</Badge>,
    },
    {
      key: 'aktivitas',
      header: 'Aktivitas',
      mobile: 'title',
    },
    {
      key: 'hasil',
      header: 'Hasil',
      mobile: 'trail',
      render: (r) => <StatusBadge status={r.hasil} />,
    },
  ]

  return (
    <Card>
      <div style={{ padding: 'var(--ik-space-4)' }}>
        <div className="ik-filterbar">
          <SelectField
            label="Jenis aktivitas"
            placeholder="Semua jenis"
            options={JENIS_OPSI}
            value={jenis}
            onChange={(e) => { setJenis(e.target.value); setPage(1) }}
            error={fieldErrors['filter.jenis']}
          />
          <TextField
            label="Dari tanggal"
            type="date"
            value={dari}
            onChange={(e) => { setDari(e.target.value); setPage(1) }}
            error={fieldErrors.dari}
          />
          <TextField
            label="Sampai tanggal"
            type="date"
            value={sampai}
            onChange={(e) => { setSampai(e.target.value); setPage(1) }}
            error={fieldErrors.sampai}
          />
          {(jenis || dari || sampai) && (
            <Button variant="ghost" icon="ri-filter-off-line" onClick={resetFilter} style={{ alignSelf: 'flex-end' }}>
              Reset filter
            </Button>
          )}
        </div>
      </div>

      {error ? (
        <ErrorState title="Log aktivitas gagal dimuat" text={error} onRetry={() => muat()} />
      ) : (
        <DataTable
          columns={kolom}
          rows={rows}
          rowKey="id_log"
          loading={loading}
          caption="Catatan log aktivitas sistem"
          empty={
            <EmptyState
              icon="ri-history-line"
              title="Belum ada catatan aktivitas"
              text="Aktivitas admin, verifikasi, dan perubahan data akan tercatat di sini."
            />
          }
          footer={<PaginationFooter meta={meta} satuan="log" onPageChange={setPage} />}
        />
      )}
    </Card>
  )
}
