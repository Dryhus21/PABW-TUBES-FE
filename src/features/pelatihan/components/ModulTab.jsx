import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Card, DataTable, SearchFilterBar, StatusBadge } from '../../../components/ui'
import { daftarModul, pesanError } from '../api'
import ModulFormModal from './ModulFormModal'
import ModulDetailModal from './ModulDetailModal'

const STATUS_OPSI = [
  { value: 'draft', label: 'Draf' },
  { value: 'diterbitkan', label: 'Diterbitkan' },
  { value: 'diarsipkan', label: 'Diarsipkan' },
]

const KOLOM = [
  { key: 'judul', header: 'Judul', mobile: 'title', render: r => <b>{r.judul}</b> },
  { key: 'kompetensi', header: 'Kompetensi', mobile: 'meta' },
  { key: 'level', header: 'Level', align: 'right' },
  { key: 'penyusun', header: 'Penyusun', mobile: 'meta', render: r => r.penyusun?.nama ?? '-' },
  { key: 'status', header: 'Status', mobile: 'trail', render: r => <StatusBadge status={r.status} /> },
]

export default function ModulTab({ user }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [detailId, setDetailId] = useState(null)
  const [form, setForm] = useState(null) // null = tertutup, {} = tambah, modul = ubah

  const muat = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await daftarModul({ q: q || undefined, 'filter[status]': status || undefined, page })
      setData(res.data.data)
    } catch (err) {
      setError(pesanError(err))
    } finally {
      setLoading(false)
    }
  }, [q, status, page])

  // Tunda sebentar supaya tidak memanggil API di setiap ketikan.
  useEffect(() => {
    const t = setTimeout(muat, 300)
    return () => clearTimeout(t)
  }, [muat])

  const selesaiSimpan = (modul, pesan) => {
    setForm(null)
    setSukses(pesan)
    setDetailId(modul.id_modul)
    muat()
  }

  return (
    <div className="ik-stack">
      {sukses && <Alert tone="success">{sukses}</Alert>}
      {error && <Alert tone="danger">{error}</Alert>}

      <Card>
        <div style={{ padding: 'var(--ik-space-4)' }}>
          <SearchFilterBar
            search={q} onSearch={v => { setQ(v); setPage(1) }} placeholder="Cari judul atau kompetensi"
            filters={[{ name: 'status', placeholder: 'Semua status', options: STATUS_OPSI, value: status, onChange: v => { setStatus(v); setPage(1) } }]}
            actions={<Button icon="ri-add-line" onClick={() => { setSukses(''); setForm({}) }}>Tambah modul</Button>}
          />
        </div>
        <DataTable
          columns={KOLOM} rows={data?.data ?? []} rowKey="id_modul" loading={loading} error={error} onRetry={muat}
          onRowClick={r => { setSukses(''); setDetailId(r.id_modul) }} caption="Daftar modul pelatihan"
          footer={data && (
            <>
              <span>{data.total} modul, halaman {data.current_page} dari {data.last_page}</span>
              <span className="ik-row">
                <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</Button>
                <Button variant="secondary" size="sm" disabled={page >= data.last_page} onClick={() => setPage(page + 1)}>Berikutnya</Button>
              </span>
            </>
          )}
        />
      </Card>

      {detailId && !form && (
        <ModulDetailModal id={detailId} user={user} onClose={() => setDetailId(null)}
          onUbah={modul => setForm(modul)} onBerubah={muat} />
      )}
      {form && <ModulFormModal modul={form.id_modul ? form : null} onClose={() => setForm(null)} onSelesai={selesaiSimpan} />}
    </div>
  )
}
