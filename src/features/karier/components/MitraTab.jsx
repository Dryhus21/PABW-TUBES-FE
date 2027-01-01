import { useEffect, useState } from 'react'
import {
  Alert, Button, Card, CardHeader, DataTable, Modal, SearchFilterBar, StatusBadge,
} from '../ui'
import { daftarMitra, ubahStatusMitra } from '../api'
import { ambilError } from '../utils'
import MitraFormSheet from './MitraFormSheet'
import PaginationFooter from './PaginationFooter'

const STATUS_OPSI = [
  { value: 'aktif', label: 'Aktif' },
  { value: 'nonaktif', label: 'Nonaktif' },
]

export default function MitraTab() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [success, setSuccess] = useState(null)

  const [confirmTarget, setConfirmTarget] = useState(null)
  const [confirmError, setConfirmError] = useState(null)
  const [confirmLoading, setConfirmLoading] = useState(false)

  const muat = async () => {
    setLoading(true)
    setError(null)

    try {
      const params = { page, per_page: 15 }
      if (q.trim()) params.q = q.trim()
      if (statusFilter) params.status_kerja_sama = statusFilter

      const res = await daftarMitra(params)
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
    muat()
  }, [page, q, statusFilter])

  const bukaTambah = () => {
    setEditing(null)
    setSheetOpen(true)
  }

  const bukaUbah = (mitra) => {
    setEditing(mitra)
    setSheetOpen(true)
  }

  const setelahSimpan = (pesan) => {
    setSuccess(pesan)
    muat()
  }

  const mintaUbahStatus = (mitra) => {
    setConfirmTarget(mitra)
    setConfirmError(null)
  }

  const konfirmasiUbahStatus = async () => {
    if (!confirmTarget) return
    const statusBaru = confirmTarget.status_kerja_sama === 'aktif' ? 'nonaktif' : 'aktif'

    setConfirmLoading(true)
    setConfirmError(null)

    try {
      await ubahStatusMitra(confirmTarget.id_mitra, statusBaru)
      setSuccess(statusBaru === 'nonaktif'
        ? `Mitra ${confirmTarget.nama_perusahaan} berhasil dinonaktifkan. Data dan riwayatnya tetap tersimpan.`
        : `Mitra ${confirmTarget.nama_perusahaan} berhasil diaktifkan kembali.`)
      setConfirmTarget(null)
      muat()
    } catch (err) {
      setConfirmError(ambilError(err).message)
    } finally {
      setConfirmLoading(false)
    }
  }

  const kolom = [
    {
      key: 'nama_perusahaan',
      header: 'Nama perusahaan',
      mobile: 'title',
      render: (r) => <b>{r.nama_perusahaan}</b>,
    },
    { key: 'bidang', header: 'Bidang', mobile: 'meta' },
    { key: 'email_kontak', header: 'Email', mobile: 'meta' },
    {
      key: 'jumlah_lowongan',
      header: 'Jumlah lowongan',
      align: 'right',
      render: (r) => r.lowongan_count ?? r.lowongan?.length ?? '-',
    },
    {
      key: 'status_kerja_sama',
      header: 'Status',
      mobile: 'trail',
      render: (r) => <StatusBadge status={r.status_kerja_sama} />,
    },
    {
      key: 'aksi',
      header: 'Aksi',
      mobile: false,
      render: (r) => (
        <div className="ik-row" style={{ gap: 'var(--ik-space-2)' }}>
          <Button
            variant="secondary"
            size="sm"
            icon="ri-edit-line"
            onClick={(e) => { e.stopPropagation(); bukaUbah(r) }}
          >
            Ubah
          </Button>
          <Button
            variant={r.status_kerja_sama === 'aktif' ? 'danger' : 'secondary'}
            size="sm"
            icon={r.status_kerja_sama === 'aktif' ? 'ri-forbid-line' : 'ri-check-line'}
            onClick={(e) => { e.stopPropagation(); mintaUbahStatus(r) }}
          >
            {r.status_kerja_sama === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
          </Button>
        </div>
      ),
    },
  ]

  const targetNonaktif = confirmTarget?.status_kerja_sama === 'aktif'

  return (
    <div className="ik-stack">
      {success && <Alert tone="success">{success}</Alert>}

      <Card>
        <CardHeader
          title="Daftar mitra industri"
          subtitle="Mitra tidak dihapus permanen. Nonaktifkan mitra yang sudah tidak bekerja sama."
          actions={<Button icon="ri-add-line" onClick={bukaTambah}>Tambah mitra</Button>}
        />
        <div style={{ padding: 'var(--ik-space-4)' }}>
          <SearchFilterBar
            search={q}
            onSearch={(value) => { setQ(value); setPage(1) }}
            placeholder="Cari nama perusahaan atau bidang"
            filters={[{
              name: 'status_kerja_sama',
              placeholder: 'Semua status',
              options: STATUS_OPSI,
              value: statusFilter,
              onChange: (value) => { setStatusFilter(value); setPage(1) },
            }]}
          />
        </div>
        <DataTable
          columns={kolom}
          rows={rows}
          rowKey="id_mitra"
          loading={loading}
          error={error}
          onRetry={muat}
          onRowClick={bukaUbah}
          caption="Daftar mitra industri"
          footer={(
            <PaginationFooter
              page={page}
              lastPage={lastPage}
              total={total}
              onChange={setPage}
              label="mitra"
            />
          )}
        />
      </Card>

      <MitraFormSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        mitra={editing}
        onSaved={setelahSimpan}
      />

      <Modal
        open={!!confirmTarget}
        onClose={() => { if (!confirmLoading) setConfirmTarget(null) }}
        title={targetNonaktif ? 'Nonaktifkan mitra industri?' : 'Aktifkan kembali mitra industri?'}
        footer={(
          <>
            <Button variant="ghost" onClick={() => setConfirmTarget(null)} disabled={confirmLoading}>Batal</Button>
            <Button
              variant={targetNonaktif ? 'danger' : 'primary'}
              loading={confirmLoading}
              onClick={konfirmasiUbahStatus}
            >
              {targetNonaktif ? 'Ya, nonaktifkan' : 'Ya, aktifkan'}
            </Button>
          </>
        )}
      >
        <div className="ik-stack">
          {confirmError && <Alert tone="danger">{confirmError}</Alert>}
          {targetNonaktif ? (
            <p>
              Mitra <b>{confirmTarget?.nama_perusahaan}</b> akan dinonaktifkan. Data mitra, lowongan, dan riwayat
              penyaluran tetap tersimpan, tetapi mitra tidak dapat dipilih untuk lowongan baru. Mitra yang masih
              memiliki lowongan diterbitkan atau penyaluran menunggu keputusan akan ditolak sistem.
            </p>
          ) : (
            <p>
              Mitra <b>{confirmTarget?.nama_perusahaan}</b> akan diaktifkan kembali sehingga dapat dipilih untuk
              lowongan baru.
            </p>
          )}
        </div>
      </Modal>
    </div>
  )
}
