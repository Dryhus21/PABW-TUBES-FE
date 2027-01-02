import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Badge, Button, Card, DataTable, EmptyState, ErrorState, Modal,
  SearchFilterBar, SelectField, TextArea, TextField,
} from '../../../components/ui'
import {
  ambilRubrik, buatRubrik, ekstrakError, ekstrakPaginasi,
  isAbortError, ubahRubrik,
} from '../api'
import PaginationFooter from './PaginationFooter'

const WAJIB_OPSI = [
  { value: '1', label: 'Wajib' },
  { value: '0', label: 'Opsional' },
]

const FORM_KOSONG = { aspek: '', indikator: '', wajib: '1' }

export default function TabRubrik() {
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [wajibFilter, setWajibFilter] = useState('')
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
      if (wajibFilter !== '') params['filter[wajib]'] = wajibFilter

      const res = await ambilRubrik(params, { signal })
      const hasil = ekstrakPaginasi(res)
      setRows(hasil.items)
      setMeta(hasil.meta)
    } catch (err) {
      if (isAbortError(err)) return
      setError(ekstrakError(err, 'Gagal memuat daftar rubrik asesmen.').message)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [page, q, wajibFilter])

  useEffect(() => {
    const ctrl = new AbortController()
    const timer = setTimeout(() => muat(ctrl.signal), q ? 250 : 0)
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [muat, q])

  const bukaTambah = () => {
    setEditId(null)
    setForm(FORM_KOSONG)
    setFieldErrors({})
    setFormError('')
    setFormOpen(true)
  }

  const bukaUbah = (item) => {
    setEditId(item.id_rubrik)
    setForm({
      aspek: item.aspek ?? '',
      indikator: item.indikator ?? '',
      wajib: item.wajib ? '1' : '0',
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
      aspek: form.aspek.trim(),
      indikator: form.indikator.trim(),
      wajib: form.wajib === '1',
    }

    try {
      const res = editId
        ? await ubahRubrik(editId, payload)
        : await buatRubrik(payload)
      setFeedback({
        tone: 'success',
        text: res?.data?.message || (editId ? 'Rubrik asesmen berhasil diperbarui.' : 'Rubrik asesmen berhasil ditambahkan.'),
      })
      setFormOpen(false)
      muat()
    } catch (err) {
      const info = ekstrakError(err, 'Gagal menyimpan rubrik asesmen.')
      setFieldErrors(info.fieldErrors)
      setFormError(info.message)
    } finally {
      setSaving(false)
    }
  }

  const kolom = [
    { key: 'aspek', header: 'Aspek', mobile: 'title', render: (r) => <b>{r.aspek}</b> },
    { key: 'indikator', header: 'Indikator', mobile: 'meta' },
    {
      key: 'wajib',
      header: 'Sifat',
      mobile: 'trail',
      render: (r) => (
        <Badge tone={r.wajib ? 'primary' : 'neutral'} plain>
          {r.wajib ? 'Wajib' : 'Opsional'}
        </Badge>
      ),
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
            placeholder="Cari aspek atau indikator rubrik"
            filters={[
              {
                name: 'wajib',
                placeholder: 'Semua sifat',
                options: WAJIB_OPSI,
                value: wajibFilter,
                onChange: (val) => { setWajibFilter(val); setPage(1) },
              },
            ]}
            actions={
              <Button icon="ri-add-line" onClick={bukaTambah}>
                Tambah rubrik
              </Button>
            }
          />
        </div>

        {error ? (
          <ErrorState title="Daftar rubrik gagal dimuat" text={error} onRetry={() => muat()} />
        ) : (
          <DataTable
            columns={kolom}
            rows={rows}
            rowKey="id_rubrik"
            loading={loading}
            onRowClick={bukaUbah}
            caption="Daftar rubrik asesmen"
            empty={
              <EmptyState
                icon="ri-file-list-3-line"
                title="Belum ada rubrik asesmen"
                text="Tambahkan aspek dan indikator penilaian asesmen ABK."
              />
            }
            footer={<PaginationFooter meta={meta} satuan="rubrik" onPageChange={setPage} />}
          />
        )}
      </Card>

      <Modal size="lg"
        open={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editId ? 'Ubah rubrik asesmen' : 'Tambah rubrik asesmen'}
        subtitle="Digunakan sebagai acuan penilaian asesmen oleh guru."
        footer={
          <>
            <Button variant="ghost" disabled={saving} onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button icon="ri-save-line" loading={saving} type="submit" form="form-rubrik">
              {editId ? 'Simpan perubahan' : 'Simpan rubrik'}
            </Button>
          </>
        }
      >
        <form id="form-rubrik" className="ik-stack" onSubmit={simpanForm}>
          {formError && <Alert tone="danger">{formError}</Alert>}
          <TextField
            label="Aspek penilaian"
            required
            value={form.aspek}
            onChange={(e) => setForm((f) => ({ ...f, aspek: e.target.value }))}
            error={fieldErrors.aspek}
            placeholder="Contoh: Motorik Halus"
          />
          <TextArea
            label="Indikator"
            required
            rows={3}
            value={form.indikator}
            onChange={(e) => setForm((f) => ({ ...f, indikator: e.target.value }))}
            error={fieldErrors.indikator}
            placeholder="Contoh: Mampu memegang gunting dan memotong mengikuti garis lurus"
          />
          <SelectField
            label="Sifat rubrik"
            required
            options={WAJIB_OPSI}
            value={form.wajib}
            onChange={(e) => setForm((f) => ({ ...f, wajib: e.target.value }))}
            error={fieldErrors.wajib}
          />
        </form>
      </Modal>
    </div>
  )
}
