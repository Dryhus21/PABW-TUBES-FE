import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Alert, Button, Card, CardHeader, DataTable, SearchFilterBar, StatusBadge, TextField,
} from '../ui'
import { daftarLowongan, daftarMitra } from '../api'
import { ambilError, formatTanggal } from '../utils'
import LowonganFormSheet from './LowonganFormSheet'
import PaginationFooter from './PaginationFooter'

const STATUS_OPSI = [
  { value: 'draft', label: 'Draf' },
  { value: 'diterbitkan', label: 'Diterbitkan' },
  { value: 'ditutup', label: 'Ditutup' },
]

export default function LowonganTab() {
  const navigate = useNavigate()

  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)

  const [q, setQ] = useState('')
  const [idMitra, setIdMitra] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [lokasi, setLokasi] = useState('')

  const [mitraList, setMitraList] = useState([])
  const [mitraError, setMitraError] = useState(null)

  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [success, setSuccess] = useState(null)

  const muatMitra = async () => {
    setMitraError(null)
    try {
      const res = await daftarMitra({ per_page: 100 })
      setMitraList(res.data.data?.data || [])
    } catch (err) {
      setMitraError(ambilError(err).message)
    }
  }

  const muat = async () => {
    setLoading(true)
    setError(null)

    try {
      const params = { page, per_page: 15 }
      if (q.trim()) params.q = q.trim()
      if (idMitra) params.id_mitra = idMitra
      if (statusFilter) params.status = statusFilter
      if (lokasi.trim()) params.lokasi = lokasi.trim()

      const res = await daftarLowongan(params)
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

  useEffect(() => {
    muatMitra()
  }, [])

  useEffect(() => {
    muat()
  }, [page, q, idMitra, statusFilter, lokasi])

  const bukaTambah = () => {
    setEditing(null)
    setSheetOpen(true)
  }

  const bukaUbah = (lowongan) => {
    if (lowongan.status !== 'draft') return
    setEditing(lowongan)
    setSheetOpen(true)
  }

  const setelahSimpan = (pesan) => {
    setSuccess(pesan)
    muat()
  }

  const mitraOptions = mitraList
    .filter((m) => m.status_kerja_sama === 'aktif' || m.id_mitra === editing?.id_mitra)
    .map((m) => ({
      value: String(m.id_mitra),
      label: `${m.nama_perusahaan}${m.status_kerja_sama === 'nonaktif' ? ' (nonaktif)' : ''}`,
    }))

  const filterMitra = mitraList.map((m) => ({ value: String(m.id_mitra), label: m.nama_perusahaan }))

  const kolom = [
    {
      key: 'posisi',
      header: 'Posisi',
      mobile: 'title',
      render: (r) => <b>{r.posisi}</b>,
    },
    {
      key: 'mitra',
      header: 'Mitra',
      mobile: 'meta',
      render: (r) => r.mitra?.nama_perusahaan || '-',
    },
    { key: 'lokasi', header: 'Lokasi', mobile: 'meta' },
    {
      key: 'kuota',
      header: 'Sisa / kuota',
      align: 'right',
      render: (r) => `${r.sisa_kuota} / ${r.kuota}`,
    },
    {
      key: 'batas_waktu',
      header: 'Batas waktu',
      mobile: 'meta',
      render: (r) => formatTanggal(r.batas_waktu),
    },
    {
      key: 'status',
      header: 'Status',
      mobile: 'trail',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'aksi',
      header: 'Aksi',
      mobile: false,
      render: (r) => r.status === 'draft' ? (
        <Button
          variant="secondary"
          size="sm"
          icon="ri-edit-line"
          onClick={(e) => { e.stopPropagation(); bukaUbah(r) }}
        >
          Ubah
        </Button>
      ) : '-',
    },
  ]

  return (
    <div className="ik-stack">
      {success && <Alert tone="success">{success}</Alert>}
      {mitraError && <Alert tone="warning">Daftar mitra gagal dimuat: {mitraError}</Alert>}

      <Card>
        <CardHeader
          title="Daftar lowongan kerja"
          subtitle="Lowongan baru disimpan sebagai draf. Klik baris untuk melihat kriteria, kandidat, dan shortlist."
          actions={<Button icon="ri-add-line" onClick={bukaTambah}>Tambah lowongan</Button>}
        />
        <div style={{ padding: 'var(--ik-space-4)' }}>
          <SearchFilterBar
            search={q}
            onSearch={(value) => { setQ(value); setPage(1) }}
            placeholder="Cari posisi atau lokasi"
            filters={[
              {
                name: 'id_mitra',
                placeholder: 'Semua mitra',
                options: filterMitra,
                value: idMitra,
                onChange: (value) => { setIdMitra(value); setPage(1) },
              },
              {
                name: 'status',
                placeholder: 'Semua status',
                options: STATUS_OPSI,
                value: statusFilter,
                onChange: (value) => { setStatusFilter(value); setPage(1) },
              },
            ]}
            actions={(
              <TextField
                aria-label="Filter lokasi"
                placeholder="Filter lokasi"
                icon="ri-map-pin-line"
                value={lokasi}
                onChange={(e) => { setLokasi(e.target.value); setPage(1) }}
              />
            )}
          />
        </div>
        <DataTable
          columns={kolom}
          rows={rows}
          rowKey="id_lowongan"
          loading={loading}
          error={error}
          onRetry={muat}
          onRowClick={(row) => navigate(`/dinas/karier/lowongan/${row.id_lowongan}`)}
          caption="Daftar lowongan kerja"
          footer={(
            <PaginationFooter
              page={page}
              lastPage={lastPage}
              total={total}
              onChange={setPage}
              label="lowongan"
            />
          )}
        />
      </Card>

      <LowonganFormSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        lowongan={editing}
        mitraOptions={mitraOptions}
        onSaved={setelahSimpan}
      />
    </div>
  )
}
