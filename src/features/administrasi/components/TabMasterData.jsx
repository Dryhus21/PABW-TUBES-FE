import { useCallback, useId, useEffect, useState } from 'react'
import {
  Alert, Button, Card, DataTable, DetailList, EmptyState, ErrorState, Modal,
  SelectField, TextField,
} from '../../../components/ui'
import {
  ambilMasterData, buatMasterData, ekstrakError, ekstrakPaginasi,
  hapusMasterData, imporMasterData, isAbortError, ubahMasterData,
} from '../api'
import PaginationFooter from './PaginationFooter'

const KATEGORI_OPSI = [
  { value: 'wilayah', label: 'Wilayah' },
  { value: 'kategori_kebutuhan', label: 'Kategori kebutuhan' },
  { value: 'kategori_keterampilan', label: 'Kategori keterampilan' },
  { value: 'bidang', label: 'Bidang industri' },
]

const FORM_KOSONG = { kode: '', nilai: '' }

export default function TabMasterData() {
  const fileInputId = useId()
  const [kategori, setKategori] = useState('wilayah')
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [feedback, setFeedback] = useState(null)

  const [detail, setDetail] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(FORM_KOSONG)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [hapusModal, setHapusModal] = useState(null)
  const [hapusLoading, setHapusLoading] = useState(false)
  const [hapusError, setHapusError] = useState('')

  const [imporOpen, setImporOpen] = useState(false)
  const [csvFile, setCsvFile] = useState(null)
  const [imporLoading, setImporLoading] = useState(false)
  const [imporError, setImporError] = useState('')
  const [imporFieldError, setImporFieldError] = useState('')
  const [imporHasil, setImporHasil] = useState(null)

  const muat = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      const params = { page, per_page: 15 }
      if (q.trim()) params.q = q.trim()

      const res = await ambilMasterData(kategori, params, { signal })
      const hasil = ekstrakPaginasi(res)
      setRows(hasil.items)
      setMeta(hasil.meta)
    } catch (err) {
      if (isAbortError(err)) return
      setError(ekstrakError(err, 'Gagal memuat master data.').message)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [kategori, page, q])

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
    setDetail(null)
    setEditId(item.id_master)
    setForm({ kode: item.kode ?? '', nilai: item.nilai ?? '' })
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
      kode: form.kode.trim(),
      nilai: form.nilai.trim(),
    }

    try {
      const res = editId
        ? await ubahMasterData(kategori, editId, payload)
        : await buatMasterData(kategori, payload)
      const terbaru = res?.data?.data
      setFeedback({
        tone: 'success',
        text: res?.data?.message || (editId ? 'Master data berhasil diperbarui.' : 'Master data berhasil ditambahkan.'),
      })
      setFormOpen(false)
      if (editId && detail?.id_master === editId && terbaru) {
        setDetail(terbaru)
      }
      muat()
    } catch (err) {
      const info = ekstrakError(err, 'Gagal menyimpan master data.')
      setFieldErrors(info.fieldErrors)
      setFormError(info.message)
    } finally {
      setSaving(false)
    }
  }

  const konfirmasiHapus = async () => {
    if (!hapusModal) return
    setHapusLoading(true)
    setHapusError('')
    try {
      const res = await hapusMasterData(kategori, hapusModal.id_master)
      setFeedback({
        tone: 'success',
        text: res?.data?.message || 'Master data berhasil dihapus.',
      })
      setHapusModal(null)
      setDetail(null)
      muat()
    } catch (err) {
      setHapusError(ekstrakError(err, 'Gagal menghapus master data.').message)
    } finally {
      setHapusLoading(false)
    }
  }

  const bukaImpor = () => {
    setCsvFile(null)
    setImporError('')
    setImporFieldError('')
    setImporHasil(null)
    setImporOpen(true)
  }

  const kirimImpor = async (e) => {
    e.preventDefault()
    if (!csvFile) {
      setImporFieldError('Pilih file CSV terlebih dahulu.')
      return
    }
    setImporLoading(true)
    setImporError('')
    setImporFieldError('')
    setImporHasil(null)

    try {
      const res = await imporMasterData(kategori, csvFile)
      const ringkasan = res?.data?.data
      setImporHasil(ringkasan)
      setFeedback({
        tone: ringkasan?.gagal > 0 ? 'warning' : 'success',
        text: `${res?.data?.message || 'Impor selesai.'} Berhasil: ${ringkasan?.berhasil ?? 0}, gagal: ${ringkasan?.gagal ?? 0}.`,
      })
      muat()
    } catch (err) {
      const info = ekstrakError(err, 'Gagal mengimpor file CSV.')
      setImporFieldError(info.fieldErrors.file || '')
      setImporError(info.message)
    } finally {
      setImporLoading(false)
    }
  }

  const labelKategori = KATEGORI_OPSI.find((k) => k.value === kategori)?.label || kategori

  const kolom = [
    { key: 'kode', header: 'Kode', mobile: 'title', render: (r) => <b>{r.kode}</b> },
    { key: 'nilai', header: 'Nilai', mobile: 'meta' },
  ]

  return (
    <div className="ik-stack">
      {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}

      <Card>
        <div style={{ padding: 'var(--ik-space-4)' }}>
          <div className="ik-filterbar">
            <TextField
              className="ik-filterbar__search"
              icon="ri-search-line"
              type="search"
              aria-label="Cari kode atau nilai master data"
              placeholder="Cari kode atau nilai"
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1) }}
            />
            <SelectField
              aria-label="Kategori master data"
              options={KATEGORI_OPSI}
              value={kategori}
              onChange={(e) => { setKategori(e.target.value); setPage(1); setDetail(null) }}
            />
            <div className="ik-row">
              <Button variant="secondary" icon="ri-upload-2-line" onClick={bukaImpor}>
                Impor CSV
              </Button>
              <Button icon="ri-add-line" onClick={bukaTambah}>
                Tambah data
              </Button>
            </div>
          </div>
        </div>

        {error ? (
          <ErrorState title="Master data gagal dimuat" text={error} onRetry={() => muat()} />
        ) : (
          <DataTable
            columns={kolom}
            rows={rows}
            rowKey="id_master"
            loading={loading}
            onRowClick={setDetail}
            caption={`Daftar master data ${labelKategori}`}
            empty={
              <EmptyState
                icon="ri-database-2-line"
                title={`Belum ada master data ${labelKategori}`}
                text="Tambahkan item baru secara manual atau impor melalui file CSV."
              />
            }
            footer={<PaginationFooter meta={meta} satuan="item" onPageChange={setPage} />}
          />
        )}
      </Card>

      <Modal size="lg"
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail?.nilai || 'Detail master data'}
        subtitle={`${labelKategori} · Kode ${detail?.kode || ''}`}
        footer={
          detail && (
            <div className="ik-row" style={{ width: '100%', justifyContent: 'space-between' }}>
              <Button
                variant="danger"
                icon="ri-delete-bin-line"
                onClick={() => { setHapusError(''); setHapusModal(detail) }}
              >
                Hapus
              </Button>
              <Button variant="secondary" icon="ri-edit-line" onClick={() => bukaUbah(detail)}>
                Ubah data
              </Button>
            </div>
          )
        }
      >
        {detail && (
          <DetailList
            items={[
              { label: 'Kategori', value: labelKategori },
              { label: 'Kode', value: detail.kode },
              { label: 'Nilai', value: detail.nilai },
            ]}
          />
        )}
      </Modal>

      <Modal size="lg"
        open={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editId ? `Ubah ${labelKategori}` : `Tambah ${labelKategori}`}
        subtitle={`Kategori: ${labelKategori}`}
        footer={
          <>
            <Button variant="ghost" disabled={saving} onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button icon="ri-save-line" loading={saving} type="submit" form="form-master-data">
              {editId ? 'Simpan perubahan' : 'Simpan data'}
            </Button>
          </>
        }
      >
        <form id="form-master-data" className="ik-stack" onSubmit={simpanForm}>
          {formError && <Alert tone="danger">{formError}</Alert>}
          <TextField
            label="Kode"
            required
            value={form.kode}
            onChange={(e) => setForm((f) => ({ ...f, kode: e.target.value }))}
            error={fieldErrors.kode}
            placeholder="Contoh: KAB_BGR"
            hint="Maksimal 50 karakter dan unik di dalam kategori."
          />
          <TextField
            label="Nilai"
            required
            value={form.nilai}
            onChange={(e) => setForm((f) => ({ ...f, nilai: e.target.value }))}
            error={fieldErrors.nilai}
            placeholder="Contoh: Kabupaten Bogor"
          />
        </form>
      </Modal>

      <Modal
        open={!!hapusModal}
        onClose={() => !hapusLoading && setHapusModal(null)}
        title="Hapus master data ini?"
        footer={
          <>
            <Button variant="ghost" disabled={hapusLoading} onClick={() => setHapusModal(null)}>
              Batal
            </Button>
            <Button variant="danger" loading={hapusLoading} onClick={konfirmasiHapus}>
              Ya, hapus
            </Button>
          </>
        }
      >
        <div className="ik-stack">
          {hapusError && <Alert tone="danger">{hapusError}</Alert>}
          <p style={{ margin: 0 }}>
            Data <b>{hapusModal?.kode}</b> — <b>{hapusModal?.nilai}</b> akan dihapus dari kategori {labelKategori}.
            Data yang masih dipakai entitas lain akan ditolak oleh sistem.
          </p>
        </div>
      </Modal>

      <Modal size="lg"
        open={imporOpen}
        onClose={() => !imporLoading && setImporOpen(false)}
        title={`Impor CSV ${labelKategori}`}
        subtitle="Unggah file CSV berisi dua kolom: kode dan nilai."
        footer={
          <>
            <Button variant="ghost" disabled={imporLoading} onClick={() => setImporOpen(false)}>
              Tutup
            </Button>
            <Button icon="ri-upload-2-line" loading={imporLoading} type="submit" form="form-impor-master">
              Mulai impor
            </Button>
          </>
        }
      >
        <form id="form-impor-master" className="ik-stack" onSubmit={kirimImpor}>
          <Alert tone="info">
            Format CSV: kolom pertama <b>kode</b> dan kolom kedua <b>nilai</b> (header <code>kode,nilai</code> di baris pertama diperbolehkan). Ukuran maksimal 2 MB.
          </Alert>
          {imporError && <Alert tone="danger">{imporError}</Alert>}

          <div className={`ik-field ${imporFieldError ? 'ik-field--error' : ''}`}>
            <label htmlFor={fileInputId} className="ik-field__label">
              File CSV<span className="ik-req" aria-hidden="true">*</span>
            </label>
            <div className="ik-field__control" style={{ paddingBlock: 'var(--ik-space-2)' }}>
              <input
                id={fileInputId}
                type="file"
                accept=".csv,.txt,text/csv"
                onChange={(e) => {
                  setCsvFile(e.target.files?.[0] || null)
                  setImporFieldError('')
                }}
              />
            </div>
            {imporFieldError && (
              <div className="ik-field__hint" role="alert">{imporFieldError}</div>
            )}
          </div>

          {imporHasil && (
            <div className="ik-stack">
              <Alert tone={imporHasil.gagal > 0 ? 'warning' : 'success'}>
                Total baris diproses: <b>{imporHasil.total_baris ?? 0}</b> · Berhasil:{' '}
                <b>{imporHasil.berhasil ?? 0}</b> · Gagal: <b>{imporHasil.gagal ?? 0}</b>.
              </Alert>

              {Array.isArray(imporHasil.baris_gagal) && imporHasil.baris_gagal.length > 0 && (
                <Card>
                  <div style={{ padding: 'var(--ik-space-3) var(--ik-space-4)', borderBottom: '1px solid var(--ik-border)' }}>
                    <b>Daftar baris gagal</b>
                  </div>
                  <DataTable
                    caption="Baris CSV yang gagal diimpor"
                    rowKey={(r, i) => `${r.baris ?? i}-${r.kode ?? ''}`}
                    rows={imporHasil.baris_gagal}
                    columns={[
                      { key: 'baris', header: 'Baris', mobile: 'meta', render: (r) => `#${r.baris}` },
                      { key: 'kode', header: 'Kode', mobile: 'title', render: (r) => r.kode || '-' },
                      { key: 'alasan', header: 'Alasan', mobile: 'meta' },
                    ]}
                  />
                </Card>
              )}
            </div>
          )}
        </form>
      </Modal>
    </div>
  )
}
