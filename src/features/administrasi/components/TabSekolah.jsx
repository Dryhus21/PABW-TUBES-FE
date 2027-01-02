import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Button, Card, DataTable, DetailList, EmptyState, ErrorState, Modal,
  SearchFilterBar, StatusBadge, TextField,
} from '../../../components/ui'
import {
  ambilSekolah, buatSekolah, ekstrakError, ekstrakPaginasi,
  isAbortError, ubahSekolah, verifikasiSekolah,
} from '../api'
import PaginationFooter from './PaginationFooter'

const STATUS_OPSI = [
  { value: 'menunggu', label: 'Menunggu' },
  { value: 'terverifikasi', label: 'Terverifikasi' },
  { value: 'ditolak', label: 'Ditolak' },
]

const FORM_KOSONG = { nama_sekolah: '', wilayah: '' }

export default function TabSekolah() {
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [feedback, setFeedback] = useState(null)

  const [detail, setDetail] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(FORM_KOSONG)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [verifModal, setVerifModal] = useState(null)
  const [verifSaving, setVerifSaving] = useState(false)
  const [verifError, setVerifError] = useState('')

  const muat = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      const params = { page, per_page: 15 }
      if (q.trim()) params.q = q.trim()
      if (statusFilter) params['filter[status_verifikasi]'] = statusFilter

      const res = await ambilSekolah(params, { signal })
      const hasil = ekstrakPaginasi(res)
      setRows(hasil.items)
      setMeta(hasil.meta)
    } catch (err) {
      if (isAbortError(err)) return
      setError(ekstrakError(err, 'Gagal memuat daftar sekolah.').message)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [page, q, statusFilter])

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

  const bukaUbah = (sekolah) => {
    setDetail(null)
    setEditId(sekolah.id_sekolah)
    setForm({
      nama_sekolah: sekolah.nama_sekolah ?? '',
      wilayah: sekolah.wilayah ?? '',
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
      nama_sekolah: form.nama_sekolah.trim(),
      wilayah: form.wilayah.trim(),
    }

    try {
      const res = editId
        ? await ubahSekolah(editId, payload)
        : await buatSekolah(payload)
      const terbaru = res?.data?.data
      setFeedback({
        tone: 'success',
        text: res?.data?.message || (editId ? 'Data sekolah berhasil diperbarui.' : 'Sekolah berhasil ditambahkan.'),
      })
      setFormOpen(false)
      if (editId && detail?.id_sekolah === editId && terbaru) {
        setDetail(terbaru)
      }
      muat()
    } catch (err) {
      const info = ekstrakError(err, 'Gagal menyimpan data sekolah.')
      setFieldErrors(info.fieldErrors)
      setFormError(info.message)
    } finally {
      setSaving(false)
    }
  }

  const konfirmasiVerifikasi = async () => {
    if (!verifModal) return
    setVerifSaving(true)
    setVerifError('')
    try {
      const res = await verifikasiSekolah(verifModal.sekolah.id_sekolah, {
        status_verifikasi: verifModal.status,
      })
      const terbaru = res?.data?.data
      setFeedback({
        tone: 'success',
        text: res?.data?.message || 'Status verifikasi sekolah berhasil diperbarui.',
      })
      setVerifModal(null)
      if (terbaru) setDetail(terbaru)
      muat()
    } catch (err) {
      setVerifError(ekstrakError(err, 'Gagal memperbarui status verifikasi sekolah.').message)
    } finally {
      setVerifSaving(false)
    }
  }

  const kolom = [
    { key: 'nama_sekolah', header: 'Nama sekolah', mobile: 'title', render: (r) => <b>{r.nama_sekolah}</b> },
    { key: 'wilayah', header: 'Wilayah', mobile: 'meta' },
    {
      key: 'status_verifikasi',
      header: 'Status verifikasi',
      mobile: 'trail',
      render: (r) => <StatusBadge status={r.status_verifikasi} />,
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
            placeholder="Cari nama sekolah atau wilayah"
            filters={[
              {
                name: 'status_verifikasi',
                placeholder: 'Semua status',
                options: STATUS_OPSI,
                value: statusFilter,
                onChange: (val) => { setStatusFilter(val); setPage(1) },
              },
            ]}
            actions={
              <Button icon="ri-add-line" onClick={bukaTambah}>
                Tambah sekolah
              </Button>
            }
          />
        </div>

        {error ? (
          <ErrorState title="Daftar sekolah gagal dimuat" text={error} onRetry={() => muat()} />
        ) : (
          <DataTable
            columns={kolom}
            rows={rows}
            rowKey="id_sekolah"
            loading={loading}
            onRowClick={setDetail}
            caption="Daftar sekolah SLB"
            empty={
              <EmptyState
                icon="ri-school-line"
                title="Belum ada data sekolah"
                text="Tambahkan sekolah baru atau ubah kata kunci pencarian."
              />
            }
            footer={<PaginationFooter meta={meta} satuan="sekolah" onPageChange={setPage} />}
          />
        )}
      </Card>

      <Modal size="lg"
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail?.nama_sekolah || 'Detail sekolah'}
        subtitle={detail?.wilayah}
        footer={
          detail && (
            <div className="ik-row" style={{ width: '100%', justifyContent: 'space-between' }}>
              <Button variant="secondary" icon="ri-edit-line" onClick={() => bukaUbah(detail)}>
                Ubah data
              </Button>
              <div className="ik-row">
                {detail.status_verifikasi !== 'ditolak' && (
                  <Button
                    variant="danger"
                    icon="ri-close-line"
                    onClick={() => { setVerifError(''); setVerifModal({ sekolah: detail, status: 'ditolak' }) }}
                  >
                    Tolak
                  </Button>
                )}
                {detail.status_verifikasi !== 'terverifikasi' && (
                  <Button
                    icon="ri-shield-check-line"
                    onClick={() => { setVerifError(''); setVerifModal({ sekolah: detail, status: 'terverifikasi' }) }}
                  >
                    Verifikasi
                  </Button>
                )}
              </div>
            </div>
          )
        }
      >
        {detail && (
          <div className="ik-stack">
            <StatusBadge status={detail.status_verifikasi} />
            <DetailList
              items={[
                { label: 'Nama sekolah', value: detail.nama_sekolah },
                { label: 'Wilayah', value: detail.wilayah },
              ]}
            />
          </div>
        )}
      </Modal>

      <Modal size="lg"
        open={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editId ? 'Ubah data sekolah' : 'Tambah sekolah'}
        subtitle={editId ? 'Perbarui nama atau wilayah sekolah.' : 'Sekolah baru akan berstatus menunggu verifikasi.'}
        footer={
          <>
            <Button variant="ghost" disabled={saving} onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button icon="ri-save-line" loading={saving} type="submit" form="form-sekolah">
              {editId ? 'Simpan perubahan' : 'Simpan sekolah'}
            </Button>
          </>
        }
      >
        <form id="form-sekolah" className="ik-stack" onSubmit={simpanForm}>
          {formError && <Alert tone="danger">{formError}</Alert>}
          <TextField
            label="Nama sekolah"
            required
            value={form.nama_sekolah}
            onChange={(e) => setForm((f) => ({ ...f, nama_sekolah: e.target.value }))}
            error={fieldErrors.nama_sekolah}
            placeholder="Contoh: SLB Bina Mandiri"
          />
          <TextField
            label="Wilayah"
            required
            value={form.wilayah}
            onChange={(e) => setForm((f) => ({ ...f, wilayah: e.target.value }))}
            error={fieldErrors.wilayah}
            placeholder="Contoh: Kota Bandung"
          />
        </form>
      </Modal>

      <Modal
        open={!!verifModal}
        onClose={() => !verifSaving && setVerifModal(null)}
        title={verifModal?.status === 'terverifikasi' ? 'Verifikasi sekolah ini?' : 'Tolak verifikasi sekolah?'}
        footer={
          <>
            <Button variant="ghost" disabled={verifSaving} onClick={() => setVerifModal(null)}>
              Batal
            </Button>
            <Button
              variant={verifModal?.status === 'terverifikasi' ? 'primary' : 'danger'}
              loading={verifSaving}
              onClick={konfirmasiVerifikasi}
            >
              {verifModal?.status === 'terverifikasi' ? 'Ya, verifikasi' : 'Ya, tolak'}
            </Button>
          </>
        }
      >
        <div className="ik-stack">
          {verifError && <Alert tone="danger">{verifError}</Alert>}
          <p style={{ margin: 0 }}>
            Status verifikasi sekolah <b>{verifModal?.sekolah?.nama_sekolah}</b> ({verifModal?.sekolah?.wilayah}) akan diubah menjadi{' '}
            <b>{verifModal?.status === 'terverifikasi' ? 'Terverifikasi' : 'Ditolak'}</b>.
          </p>
        </div>
      </Modal>
    </div>
  )
}
