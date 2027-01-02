import { useEffect, useState } from 'react'
import {
  Alert, Button, Card, CardHeader, DataTable, PageHeader, Segmented, Skeleton, StatCard,
  StatusBadge,
} from '../ui'
import { daftarPenyaluran } from '../api'
import { ambilError, formatTanggal } from '../utils'
import KirimKandidatSheet from '../components/KirimKandidatSheet'
import DetailPenyaluranSheet from '../components/DetailPenyaluranSheet'
import PaginationFooter from '../components/PaginationFooter'

const STATUS_FILTER = [
  { value: '', label: 'Semua' },
  { value: 'menunggu_keputusan', label: 'Menunggu' },
  { value: 'diterima', label: 'Diterima' },
  { value: 'ditempatkan', label: 'Ditempatkan' },
  { value: 'ditolak', label: 'Ditolak' },
]

const KARTU_STATUS = [
  { key: 'menunggu_keputusan', label: 'Menunggu keputusan', icon: 'ri-time-line' },
  { key: 'diterima', label: 'Diterima', icon: 'ri-checkbox-circle-line' },
  { key: 'ditempatkan', label: 'Ditempatkan', icon: 'ri-briefcase-4-line' },
  { key: 'ditolak', label: 'Ditolak', icon: 'ri-close-circle-line' },
]

export default function PenyaluranPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')

  const [stats, setStats] = useState({ menunggu_keputusan: 0, diterima: 0, ditempatkan: 0, ditolak: 0 })
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState(null)

  const [sendOpen, setSendOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [success, setSuccess] = useState(null)

  const muat = async () => {
    setLoading(true)
    setError(null)
    try {
      const params = { page, per_page: 15 }
      if (statusFilter) params.status = statusFilter
      const res = await daftarPenyaluran(params)
      const data = res.data.data
      setRows(data?.data || [])
      setLastPage(data?.last_page || 1)
      setTotal(data?.total || 0)
    } catch (err) {
      setError(ambilError(err).message)
    } finally {
      setLoading(false)
    }
  }

  const muatStatistik = async () => {
    setStatsLoading(true)
    setStatsError(null)
    try {
      const hasil = await Promise.all(
        KARTU_STATUS.map((item) => daftarPenyaluran({ status: item.key, per_page: 1 })),
      )
      const baru = {}
      KARTU_STATUS.forEach((item, index) => {
        baru[item.key] = hasil[index].data.data?.total || 0
      })
      setStats(baru)
    } catch (err) {
      setStatsError(ambilError(err).message)
    } finally {
      setStatsLoading(false)
    }
  }

  useEffect(() => {
    muat()
  }, [page, statusFilter])

  useEffect(() => {
    muatStatistik()
  }, [])

  const segarkan = () => {
    muat()
    muatStatistik()
  }

  const kolom = [
    {
      key: 'tgl_kirim',
      header: 'Tanggal kirim',
      mobile: 'meta',
      render: (r) => formatTanggal(r.tgl_kirim),
    },
    {
      key: 'abk',
      header: 'Nama ABK',
      mobile: 'title',
      render: (r) => <b>{r.shortlist?.abk?.nama || '-'}</b>,
    },
    {
      key: 'posisi',
      header: 'Posisi',
      mobile: 'meta',
      render: (r) => r.shortlist?.lowongan?.posisi || '-',
    },
    {
      key: 'mitra',
      header: 'Mitra',
      mobile: 'meta',
      render: (r) => r.mitra?.nama_perusahaan || '-',
    },
    {
      key: 'status',
      header: 'Status',
      mobile: 'trail',
      render: (r) => <StatusBadge status={r.status} />,
    },
  ]

  return (
    <div className="ik-stack">
      <PageHeader
        breadcrumbs={[{ label: 'Penyaluran' }]}
        title="Penyaluran Kerja"
        description="Kirim kandidat dari shortlist ke mitra, catat keputusan mitra, dan catat penempatan kerja."
        actions={<Button icon="ri-send-plane-line" onClick={() => setSendOpen(true)}>Salurkan kandidat</Button>}
      />

      {success && <Alert tone="success">{success}</Alert>}
      {statsError && <Alert tone="warning">Ringkasan status gagal dimuat: {statsError}</Alert>}

      <div className="ik-grid">
        {KARTU_STATUS.map((item) => (
          <StatCard
            key={item.key}
            icon={item.icon}
            label={item.label}
            value={statsLoading ? <Skeleton width={36} height={22} /> : stats[item.key]}
          />
        ))}
      </div>

      <Card>
        <CardHeader
          title="Daftar penyaluran"
          subtitle="Klik baris untuk melihat detail, riwayat status, keputusan mitra, dan penempatan."
        />
        <div style={{ padding: 'var(--ik-space-4)' }}>
          <Segmented
            label="Filter status penyaluran"
            options={STATUS_FILTER}
            value={statusFilter}
            onChange={(value) => { setStatusFilter(value); setPage(1) }}
          />
        </div>
        <DataTable
          columns={kolom}
          rows={rows}
          rowKey="id_penyaluran"
          loading={loading}
          error={error}
          onRetry={muat}
          onRowClick={(row) => { setSelectedId(row.id_penyaluran); setDetailOpen(true) }}
          caption="Daftar penyaluran kerja"
          footer={(
            <PaginationFooter
              page={page}
              lastPage={lastPage}
              total={total}
              onChange={setPage}
              label="penyaluran"
            />
          )}
        />
      </Card>

      <KirimKandidatSheet
        open={sendOpen}
        onClose={() => setSendOpen(false)}
        onSent={(pesan) => { setSuccess(pesan); segarkan() }}
      />

      <DetailPenyaluranSheet
        open={detailOpen}
        penyaluranId={selectedId}
        onClose={() => setDetailOpen(false)}
        onChanged={segarkan}
      />
    </div>
  )
}
