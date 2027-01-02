import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, DataTable, PageHeader, SearchFilterBar, StatusBadge } from '../../../components/ui'
import { daftarAbk } from '../api'
import TambahAbkSheet from '../components/TambahAbkSheet'

const STATUS_OPSI = [
  { value: 'draft', label: 'Draf' },
  { value: 'aktif', label: 'Aktif' },
  { value: 'nonaktif', label: 'Nonaktif' },
]

const DAMPINGAN_OPSI = [
  { value: '1', label: 'Siswa dampingan saya' },
]

const KOLOM = [
  { key: 'nama', header: 'Nama', mobile: 'title', render: (r) => <b>{r.nama}</b> },
  { key: 'nisn', header: 'NISN', mobile: 'meta' },
  { key: 'kategori_kebutuhan', header: 'Kategori', mobile: 'meta' },
  { key: 'nama_guru', header: 'Guru pendamping', mobile: 'meta' },
  { key: 'status_profil', header: 'Status', mobile: 'trail', render: (r) => <StatusBadge status={r.status_profil} /> },
]

export default function ProfilAsesmenPage() {
  const navigate = useNavigate()
  const [hasil, setHasil] = useState({ data: [], current_page: 1, last_page: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [dampingan, setDampingan] = useState('')
  const [page, setPage] = useState(1)
  const [tambah, setTambah] = useState(false)
  const [sukses, setSukses] = useState('')

  const muat = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const res = await daftarAbk({
        q: q || undefined,
        'filter[status_profil]': status || undefined,
        'filter[dampingan]': dampingan ? 1 : undefined,
        page,
      })
      setHasil(res.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Daftar ABK gagal dimuat.')
    } finally {
      setLoading(false)
    }
  }, [q, status, dampingan, page])

  // Tunggu sebentar supaya tidak memanggil server di setiap ketikan.
  useEffect(() => {
    const t = setTimeout(muat, 300)
    return () => clearTimeout(t)
  }, [muat])

  return (
    <>
      <PageHeader title="Profil & Asesmen ABK" description="Kelola data siswa ABK di sekolah Anda."
        actions={<Button icon="ri-add-line" onClick={() => { setSukses(''); setTambah(true) }}>Tambah ABK</Button>} />

      {sukses && <Alert tone="success">{sukses}</Alert>}

      <Card>
        <div style={{ padding: 'var(--ik-space-4)' }}>
          <SearchFilterBar search={q} onSearch={(v) => { setQ(v); setPage(1) }} placeholder="Cari nama atau NISN"
            filters={[
              { name: 'status', placeholder: 'Semua status', options: STATUS_OPSI, value: status, onChange: (v) => { setStatus(v); setPage(1) } },
              { name: 'dampingan', placeholder: 'Semua siswa sekolah', options: DAMPINGAN_OPSI, value: dampingan, onChange: (v) => { setDampingan(v); setPage(1) } },
            ]} />
        </div>
        <DataTable columns={KOLOM} rows={hasil.data} rowKey="id_abk" loading={loading} error={error} onRetry={muat}
          caption="Daftar ABK" onRowClick={(r) => navigate(`/guru/profil-asesmen/${r.id_abk}`)}
          footer={<>
            <span>{hasil.total} siswa</span>
            <span>
              <Button variant="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</Button>
              {' '}Halaman {hasil.current_page} dari {hasil.last_page}{' '}
              <Button variant="ghost" disabled={page >= hasil.last_page} onClick={() => setPage(page + 1)}>Berikutnya</Button>
            </span>
          </>} />
      </Card>

      <TambahAbkSheet open={tambah} onClose={() => setTambah(false)}
        onSaved={() => { setSukses('ABK berhasil ditambahkan.'); setPage(1); muat() }} />
    </>
  )
}
