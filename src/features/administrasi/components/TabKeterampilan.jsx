import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Badge, Button, Card, DataTable, EmptyState, ErrorState, Modal,
  SearchFilterBar, TextField,
} from '../../../components/ui'
import {
  ambilKeterampilan, ambilMasterData, buatKeterampilan, ekstrakError,
  ekstrakPaginasi, isAbortError, ubahKeterampilan,
} from '../api'
import PaginationFooter from './PaginationFooter'

const FORM_KOSONG = { nama_keterampilan: '', kategori: '' }

export default function TabKeterampilan() {
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [kategoriFilter, setKategoriFilter] = useState('')
  const [kategoriOpsi, setKategoriOpsi] = useState([])
  const [feedback, setFeedback] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(FORM_KOSONG)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const muat = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      const params = { page, per_page: 15 }
      if (q.trim()) params.q = q.trim()
      if (kategoriFilter) params['filter[kategori]'] = kategoriFilter

      const res = await ambilKeterampilan(params, { signal })
      const hasil = ekstrakPaginasi(res)
      setRows(hasil.items)
      setMeta(hasil.meta)
    } catch (err) {
      if (isAbortError(err)) return
      setError(ekstrakError(err, 'Gagal memuat daftar keterampilan.').message)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [page, q, kategoriFilter])

  useEffect(() => {
    const ctrl = new AbortController()
    const timer = setTimeout(() => muat(ctrl.signal), q ? 250 : 0)
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [muat, q])

  useEffect(() => {
    const ctrl = new AbortController()
    ambilMasterData('kategori_keterampilan', { per_page: 100 }, { signal: ctrl.signal })
      .then((res) => {
        const { items } = ekstrakPaginasi(res)
        setKategoriOpsi(items.map((m) => ({ value: m.nilai, label: m.nilai })))
      })
      .catch(() => {})
    return () => ctrl.abort()
  }, [])

  const bukaTambah = () => {
    setEditId(null)
    setForm(FORM_KOSONG)
    setFieldErrors({})
    setFormError('')
    setFormOpen(true)
  }

  const bukaUbah = (item) => {
    setEditId(item.id_keterampilan)
    setForm({
      nama_keterampilan: item.nama_keterampilan ?? '',
      kategori: item.kategori ?? '',
    })
    setFieldErrors({})
    setFormError('')
    setFormOpen(true)
  }

  const simpanForm = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFieldErrors({})
    setFormError('')

    const payload = {
      nama_keterampilan: form.nama_keterampilan.trim(),
      kategori: form.kategori.trim(),
    }

    try {
      const res = editId
        ? await ubahKeterampilan(editId, payload)
        : await buatKeterampilan(payload)
      setFeedback({
        tone: 'success',
        text: res?.data?.message || (editId ? 'Keterampilan berhasil diperbarui.' : 'Keterampilan berhasil ditambahkan.'),
      })
      setFormOpen(false)
      muat()
    } catch (err) {
      const info = ekstrakError(err, 'Gagal menyimpan keterampilan.')
      setFieldErrors(info.fieldErrors)
      setFormError(info.message)
    } finally {
      setSaving(false)
    }
  }

  const kolom = [
    {
      key: 'nama_keterampilan',
      header: 'Nama keterampilan',
      mobile: 'title',
      render: (r) => <b>{r.nama_keterampilan}</b>,
    },
    {
      key: 'kategori',
      header: 'Kategori',
      mobile: 'trail',
      render: (r) => <Badge tone="primary" plain>{r.kategori}</Badge>,
    },
  ]

  return (
    <div className="ik-stack">
      {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}

      <Card>
        <div style={{ padding: 'var(--ik-space-4)' }}>
          <SearchFilterBar
            search={q}
            onSearch={(val) => { setQ(val); setPage(1) }}
            placeholder="Cari nama keterampilan atau kategori"
            filters={
              kategoriOpsi.length > 0
                ? [
                    {
                      name: 'kategori',
                      placeholder: 'Semua kategori',
                      options: kategoriOpsi,
                      value: kategoriFilter,
                      onChange: (val) => { setKategoriFilter(val); setPage(1) },
                    },
                  ]
                : []
            }
            actions={
              <Button icon="ri-add-line" onClick={bukaTambah}>
                Tambah keterampilan
              </Button>
            }
          />
        </div>

        {error ? (
          <ErrorState title="Daftar keterampilan gagal dimuat" text={error} onRetry={() => muat()} />
        ) : (
          <DataTable
            columns={kolom}
            rows={rows}
            rowKey="id_keterampilan"
            loading={loading}
            onRowClick={bukaUbah}
            caption="Daftar referensi keterampilan"
            empty={
              <EmptyState
                icon="ri-tools-line"
                title="Belum ada data keterampilan"
                text="Tambahkan keterampilan kerja baru agar dapat digunakan pada pelatihan dan validasi."
              />
            }
            footer={<PaginationFooter meta={meta} satuan="keterampilan" onPageChange={setPage} />}
          />
        )}
      </Card>

      <Modal size="lg"
        open={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editId ? 'Ubah keterampilan' : 'Tambah keterampilan'}
        subtitle="Klik baris tabel kapan saja untuk memperbarui data."
        footer={
          <>
            <Button variant="ghost" disabled={saving} onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button icon="ri-save-line" loading={saving} type="submit" form="form-keterampilan">
              {editId ? 'Simpan perubahan' : 'Simpan keterampilan'}
            </Button>
          </>
        }
      >
        <form id="form-keterampilan" className="ik-stack" onSubmit={simpanForm}>
          {formError && <Alert tone="danger">{formError}</Alert>}
          <TextField
            label="Nama keterampilan"
            required
            value={form.nama_keterampilan}
            onChange={(e) => setForm((f) => ({ ...f, nama_keterampilan: e.target.value }))}
            error={fieldErrors.nama_keterampilan}
            placeholder="Contoh: Menjahit Dasar"
          />
          <TextField
            label="Kategori"
            required
            value={form.kategori}
            onChange={(e) => setForm((f) => ({ ...f, kategori: e.target.value }))}
            error={fieldErrors.kategori}
            placeholder="Contoh: Tata Busana"
            hint={
              kategoriOpsi.length > 0
                ? `Contoh kategori master: ${kategoriOpsi.map((k) => k.label).slice(0, 4).join(', ')}`
                : 'Maksimal 50 karakter.'
            }
          />
        </form>
      </Modal>
    </div>
  )
}
