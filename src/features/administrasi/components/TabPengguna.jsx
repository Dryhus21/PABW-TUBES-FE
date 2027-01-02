import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Alert, Button, Card, DataTable, DetailList, EmptyState, ErrorState, ListRow, Modal,
  SearchFilterBar, SelectField, Skeleton, StatusBadge, TextArea, TextField,
} from '../../../components/ui'
import {
  ambilPengguna, ambilSekolah, buatPengguna, detailPengguna, ekstrakError,
  ekstrakPaginasi, isAbortError, kirimUlangUndanganPengguna, resetPasswordPengguna, ubahPengguna, ubahStatusPengguna,
} from '../api'
import PaginationFooter from './PaginationFooter'

const ROLE_OPSI = [
  { value: 'guru', label: 'Guru' },
  { value: 'orang_tua', label: 'Orang Tua' },
  { value: 'dinas', label: 'Disnaker' },
]

const STATUS_AKUN_OPSI = [
  { value: 'terdaftar', label: 'Terdaftar' },
  { value: 'aktif', label: 'Aktif' },
  { value: 'ditolak', label: 'Ditolak' },
  { value: 'nonaktif', label: 'Nonaktif' },
]

const STATUS_VERIFIKASI_OPSI = [
  { value: 'belum', label: 'Belum terverifikasi' },
  { value: 'terverifikasi', label: 'Terverifikasi' },
]

const ROLE_LABEL = {
  guru: 'Guru',
  orang_tua: 'Orang Tua',
  dinas: 'Disnaker',
}

const FORM_KOSONG = {
  nama: '',
  username: '',
  email: '',
  role: 'guru',
  no_kontak: '',
  password: '',
  nip: '',
  id_sekolah: '',
  wilayah_kerja: '',
  level_akses: '',
  status_verifikasi: 'belum',
}

const KONFIRMASI_STATUS = {
  aktif: {
    judul: 'Aktifkan akun pengguna?',
    aksi: 'Aktifkan',
    variant: 'primary',
    ket: 'Pengguna akan dapat masuk dan menggunakan aplikasi InkluSkill.',
  },
  ditolak: {
    judul: 'Tolak pendaftaran akun?',
    aksi: 'Ya, tolak',
    variant: 'danger',
    ket: 'Pendaftaran akun ini akan ditolak dan tidak dapat digunakan untuk masuk.',
  },
  nonaktif: {
    judul: 'Nonaktifkan akun pengguna?',
    aksi: 'Ya, nonaktifkan',
    variant: 'danger',
    ket: 'Pengguna tidak dapat masuk sampai akun diaktifkan kembali.',
  },
}

export default function TabPengguna() {
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [sekolahOpsi, setSekolahOpsi] = useState([])
  const [feedback, setFeedback] = useState(null)

  const detailCtrlRef = useRef(null)

  const [detailTarget, setDetailTarget] = useState(null)
  const [detailData, setDetailData] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(FORM_KOSONG)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [statusModal, setStatusModal] = useState(null)
  const [alasan, setAlasan] = useState('')
  const [statusErrors, setStatusErrors] = useState({})
  const [statusError, setStatusError] = useState('')
  const [statusSaving, setStatusSaving] = useState(false)

  const [resetModal, setResetModal] = useState(null)
  const [resetSaving, setResetSaving] = useState(false)
  const [resetError, setResetError] = useState('')
  const [undanganSaving, setUndanganSaving] = useState(false)

  const muat = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      const params = { page, per_page: 15 }
      if (q.trim()) params.q = q.trim()
      if (roleFilter) params['filter[role]'] = roleFilter
      if (statusFilter) params['filter[status_akun]'] = statusFilter

      const res = await ambilPengguna(params, { signal })
      const hasil = ekstrakPaginasi(res)
      setRows(hasil.items)
      setMeta(hasil.meta)
    } catch (err) {
      if (isAbortError(err)) return
      setError(ekstrakError(err, 'Gagal memuat daftar pengguna.').message)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [page, q, roleFilter, statusFilter])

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
    ambilSekolah({ per_page: 100 }, { signal: ctrl.signal })
      .then((res) => {
        const { items } = ekstrakPaginasi(res)
        setSekolahOpsi(items.map((s) => ({
          value: String(s.id_sekolah),
          label: `${s.nama_sekolah}${s.wilayah ? ` (${s.wilayah})` : ''}`,
        })))
      })
      .catch(() => {})
    return () => ctrl.abort()
  }, [])

  useEffect(() => () => { detailCtrlRef.current?.abort() }, [])

  const tutupDetail = () => {
    detailCtrlRef.current?.abort()
    setDetailTarget(null)
  }

  const bukaDetail = async (row) => {
    detailCtrlRef.current?.abort()
    const ctrl = new AbortController()
    detailCtrlRef.current = ctrl

    setDetailTarget(row)
    setDetailData(row)
    setDetailError('')
    setDetailLoading(true)
    try {
      const res = await detailPengguna(row.id_pengguna, { signal: ctrl.signal })
      setDetailData(res?.data?.data ?? row)
    } catch (err) {
      if (isAbortError(err)) return
      setDetailError(ekstrakError(err, 'Gagal memuat detail pengguna.').message)
    } finally {
      if (!ctrl.signal.aborted) setDetailLoading(false)
    }
  }

  const bukaTambah = () => {
    setEditId(null)
    setForm(FORM_KOSONG)
    setFieldErrors({})
    setFormError('')
    setFormOpen(true)
  }

  const bukaUbah = (pengguna) => {
    tutupDetail()
    setEditId(pengguna.id_pengguna)
    setForm({
      nama: pengguna.nama ?? '',
      username: pengguna.username ?? '',
      email: pengguna.email ?? '',
      role: pengguna.role ?? 'guru',
      no_kontak: pengguna.no_kontak ?? '',
      password: '',
      nip: pengguna.nip ?? '',
      id_sekolah: pengguna.id_sekolah ? String(pengguna.id_sekolah) : '',
      wilayah_kerja: pengguna.wilayah_kerja ?? '',
      level_akses: pengguna.level_akses ?? '',
      status_verifikasi: pengguna.status_verifikasi ?? 'belum',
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
      nama: form.nama.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      role: form.role,
      no_kontak: form.no_kontak.trim() || null,
    }

    if (!editId && form.password) {
      payload.password = form.password
    }

    if (form.role === 'guru') {
      payload.nip = form.nip.trim() || null
      payload.id_sekolah = form.id_sekolah ? Number(form.id_sekolah) : null
    } else if (form.role === 'dinas') {
      payload.wilayah_kerja = form.wilayah_kerja.trim() || null
      payload.level_akses = form.level_akses.trim() || null
    } else if (form.role === 'orang_tua' && editId) {
      payload.status_verifikasi = form.status_verifikasi
    }

    try {
      const res = editId
        ? await ubahPengguna(editId, payload)
        : await buatPengguna(payload)
      const terbaru = res?.data?.data
      setFeedback({
        tone: 'success',
        text: res?.data?.message || (editId ? 'Data pengguna berhasil diperbarui.' : 'Akun pengguna berhasil dibuat.'),
      })
      setFormOpen(false)
      if (editId && detailTarget?.id_pengguna === editId && terbaru) {
        setDetailTarget(terbaru)
        setDetailData(terbaru)
      }
      muat()
    } catch (err) {
      const info = ekstrakError(err, 'Gagal menyimpan data pengguna.')
      setFieldErrors(info.fieldErrors)
      setFormError(info.message)
    } finally {
      setSaving(false)
    }
  }

  const bukaModalStatus = (statusBaru) => {
    setAlasan('')
    setStatusErrors({})
    setStatusError('')
    setStatusModal({ pengguna: detailData, statusBaru })
  }

  const konfirmasiUbahStatus = async () => {
    if (!statusModal?.pengguna) return
    setStatusSaving(true)
    setStatusErrors({})
    setStatusError('')
    try {
      const res = await ubahStatusPengguna(statusModal.pengguna.id_pengguna, {
        status_akun: statusModal.statusBaru,
        alasan: alasan.trim() || null,
      })
      const terbaru = res?.data?.data
      setFeedback({
        tone: 'success',
        text: res?.data?.message || 'Status akun pengguna berhasil diperbarui.',
      })
      setStatusModal(null)
      if (terbaru) {
        setDetailTarget(terbaru)
        setDetailData(terbaru)
      }
      muat()
    } catch (err) {
      const info = ekstrakError(err, 'Gagal mengubah status akun pengguna.')
      setStatusErrors(info.fieldErrors)
      setStatusError(info.message)
    } finally {
      setStatusSaving(false)
    }
  }

  const konfirmasiResetPassword = async () => {
    if (!resetModal) return
    setResetSaving(true)
    setResetError('')
    try {
      const res = await resetPasswordPengguna(resetModal.id_pengguna)
      const data = res?.data?.data
      setFeedback({
        tone: 'success',
        text: `${res?.data?.message || 'Tautan atur ulang kata sandi berhasil dibuat.'} Dikirim ke ${data?.email || resetModal.email}.`,
      })
      setResetModal(null)
    } catch (err) {
      setResetError(ekstrakError(err, 'Gagal membuat tautan atur ulang kata sandi.').message)
    } finally {
      setResetSaving(false)
    }
  }

  const konfirmasiKirimUlangUndangan = async (pengguna) => {
    if (!pengguna) return
    setUndanganSaving(true)
    try {
      const res = await kirimUlangUndanganPengguna(pengguna.id_pengguna)
      setFeedback({
        tone: 'success',
        text: `${res?.data?.message || 'Undangan aktivasi berhasil dikirim ulang.'} Dikirim ke ${res?.data?.data?.email || pengguna.email}.`,
      })
    } catch (err) {
      setFeedback({ tone: 'danger', text: ekstrakError(err, 'Gagal mengirim ulang undangan aktivasi.').message })
    } finally {
      setUndanganSaving(false)
    }
  }

  const kolom = [
    {
      key: 'nama',
      header: 'Nama',
      mobile: 'title',
      render: (r) => (
        <div>
          <b>{r.nama}</b>
          <div className="ik-muted" style={{ fontSize: 'var(--ik-text-xs)' }}>@{r.username}</div>
        </div>
      ),
    },
    { key: 'email', header: 'Email', mobile: 'meta' },
    {
      key: 'role',
      header: 'Peran',
      mobile: 'meta',
      render: (r) => ROLE_LABEL[r.role] || r.role,
    },
    {
      key: 'relasi',
      header: 'Siswa dampingan / anak',
      mobile: 'meta',
      render: (r) => r.role === 'guru'
        ? `${r.jumlah_siswa_dampingan ?? 0} siswa`
        : r.role === 'orang_tua'
          ? `${r.jumlah_anak ?? 0} anak`
          : '-',
    },
    {
      key: 'sekolah',
      header: 'Sekolah',
      mobile: 'meta',
      render: (r) => r.sekolah?.nama_sekolah || '-',
    },
    {
      key: 'status_akun',
      header: 'Status',
      mobile: 'trail',
      render: (r) => <StatusBadge status={r.status_akun} />,
    },
  ]

  const renderTombolAksiDetail = () => {
    if (!detailData) return null
    const st = detailData.status_akun
    return (
      <div className="ik-row" style={{ width: '100%', justifyContent: 'space-between' }}>
        <div className="ik-row">
          <Button variant="secondary" icon="ri-edit-line" onClick={() => bukaUbah(detailData)}>
            Ubah data
          </Button>
          <Button variant="secondary" icon="ri-key-2-line" onClick={() => { setResetError(''); setResetModal(detailData) }}>
            Reset kata sandi
          </Button>
          {st === 'terdaftar' && (
            <Button variant="secondary" icon="ri-mail-send-line" loading={undanganSaving} onClick={() => konfirmasiKirimUlangUndangan(detailData)}>
              Kirim ulang undangan
            </Button>
          )}
        </div>
        <div className="ik-row">
          {st === 'terdaftar' && (
            <>
              <Button variant="danger" icon="ri-close-line" onClick={() => bukaModalStatus('ditolak')}>
                Tolak
              </Button>
              <Button icon="ri-check-line" onClick={() => bukaModalStatus('aktif')}>
                Setujui
              </Button>
            </>
          )}
          {st === 'aktif' && (
            <Button variant="danger" icon="ri-forbid-line" onClick={() => bukaModalStatus('nonaktif')}>
              Nonaktifkan
            </Button>
          )}
          {st === 'nonaktif' && (
            <Button icon="ri-check-line" onClick={() => bukaModalStatus('aktif')}>
              Aktifkan
            </Button>
          )}
        </div>
      </div>
    )
  }

  const infoStatus = statusModal ? KONFIRMASI_STATUS[statusModal.statusBaru] : null

  return (
    <div className="ik-stack">
      {feedback && (
        <Alert tone={feedback.tone}>
          {feedback.text}
        </Alert>
      )}

      <Card>
        <div style={{ padding: 'var(--ik-space-4)' }}>
          <SearchFilterBar
            search={q}
            onSearch={(val) => { setQ(val); setPage(1) }}
            placeholder="Cari nama, username, atau email"
            filters={[
              {
                name: 'role',
                placeholder: 'Semua peran',
                options: ROLE_OPSI,
                value: roleFilter,
                onChange: (val) => { setRoleFilter(val); setPage(1) },
              },
              {
                name: 'status_akun',
                placeholder: 'Semua status',
                options: STATUS_AKUN_OPSI,
                value: statusFilter,
                onChange: (val) => { setStatusFilter(val); setPage(1) },
              },
            ]}
            actions={
              <Button icon="ri-user-add-line" onClick={bukaTambah}>
                Tambah akun
              </Button>
            }
          />
        </div>

        {error ? (
          <ErrorState title="Daftar pengguna gagal dimuat" text={error} onRetry={() => muat()} />
        ) : (
          <DataTable
            columns={kolom}
            rows={rows}
            rowKey="id_pengguna"
            loading={loading}
            onRowClick={bukaDetail}
            caption="Daftar akun pengguna"
            empty={
              <EmptyState
                icon="ri-user-search-line"
                title="Tidak ada pengguna ditemukan"
                text="Coba ubah kata kunci pencarian atau filter peran dan status akun."
              />
            }
            footer={<PaginationFooter meta={meta} satuan="pengguna" onPageChange={setPage} />}
          />
        )}
      </Card>

      <Modal size="lg"
        open={!!detailTarget}
        onClose={tutupDetail}
        title={detailData?.nama || 'Detail pengguna'}
        subtitle={detailData ? `${ROLE_LABEL[detailData.role] || detailData.role} · @${detailData.username}` : ''}
        footer={renderTombolAksiDetail()}
      >
        {detailLoading && !detailData ? (
          <div className="ik-stack">
            <Skeleton height={24} width="40%" />
            <Skeleton height={16} />
            <Skeleton height={16} />
            <Skeleton height={16} />
          </div>
        ) : (
          detailData && (
            <div className="ik-stack">
              {detailError && <Alert tone="danger">{detailError}</Alert>}
              <div className="ik-row">
                <StatusBadge status={detailData.status_akun} />
                {detailData.role === 'orang_tua' && detailData.status_verifikasi && (
                  <StatusBadge status={detailData.status_verifikasi} />
                )}
              </div>
              <DetailList
                items={[
                  { label: 'Nama lengkap', value: detailData.nama },
                  { label: 'Username', value: detailData.username },
                  { label: 'Email', value: detailData.email },
                  { label: 'Peran', value: ROLE_LABEL[detailData.role] || detailData.role },
                  { label: 'No. kontak', value: detailData.no_kontak || '-' },
                  ...(detailData.role === 'guru'
                    ? [
                        { label: 'NIP', value: detailData.nip || '-' },
                        { label: 'Sekolah', value: detailData.sekolah?.nama_sekolah || '-' },
                        { label: 'Wilayah sekolah', value: detailData.sekolah?.wilayah || '-' },
                      ]
                    : []),
                  ...(detailData.role === 'dinas'
                    ? [
                        { label: 'Wilayah kerja', value: detailData.wilayah_kerja || '-' },
                        { label: 'Level akses', value: detailData.level_akses || '-' },
                      ]
                    : []),
                ]}
              />

              {detailData.role === 'guru' && (
                <div className="ik-stack" style={{ gap: 'var(--ik-space-2)' }}>
                  <b>Siswa dampingan</b>
                  {(detailData.abk_dampingan ?? []).length === 0 ? (
                    <span className="ik-muted">Belum ada siswa dampingan.</span>
                  ) : (
                    detailData.abk_dampingan.map((a) => (
                      <ListRow
                        key={a.id_abk}
                        icon="ri-user-line"
                        title={a.nama}
                        meta={`NISN: ${a.nisn || '-'} · ${a.sekolah?.nama_sekolah || '-'}`}
                      />
                    ))
                  )}
                </div>
              )}

              {detailData.role === 'orang_tua' && (
                <div className="ik-stack" style={{ gap: 'var(--ik-space-2)' }}>
                  <b>Anak</b>
                  {(detailData.anak ?? []).length === 0 ? (
                    <span className="ik-muted">Belum ada data anak yang terhubung.</span>
                  ) : (
                    detailData.anak.map((a) => (
                      <ListRow
                        key={a.id_abk}
                        icon="ri-user-heart-line"
                        title={a.nama}
                        meta={`NISN: ${a.nisn || '-'} · ${a.sekolah?.nama_sekolah || '-'}`}
                      />
                    ))
                  )}
                </div>
              )}
            </div>
          )
        )}
      </Modal>

      <Modal size="lg"
        open={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editId ? 'Ubah data pengguna' : 'Tambah akun pengguna'}
        subtitle={editId ? 'Perbarui profil atau peran pengguna.' : 'Akun baru akan berstatus terdaftar sampai diaktifkan.'}
        footer={
          <>
            <Button variant="ghost" disabled={saving} onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button icon="ri-save-line" loading={saving} type="submit" form="form-pengguna">
              {editId ? 'Simpan perubahan' : 'Buat akun'}
            </Button>
          </>
        }
      >
        <form id="form-pengguna" className="ik-stack" onSubmit={simpanForm}>
          {formError && <Alert tone="danger">{formError}</Alert>}
          <TextField
            label="Nama lengkap"
            required
            value={form.nama}
            onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
            error={fieldErrors.nama}
            placeholder="Contoh: Surya Pratama"
          />
          <TextField
            label="Username"
            required
            value={form.username}
            onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
            error={fieldErrors.username}
            placeholder="Contoh: surya_guru"
          />
          <TextField
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            error={fieldErrors.email}
            placeholder="nama@inkluskill.id"
          />
          <SelectField
            label="Peran"
            required
            options={ROLE_OPSI}
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            error={fieldErrors.role}
          />
          <TextField
            label="No. kontak"
            value={form.no_kontak}
            onChange={(e) => setForm((f) => ({ ...f, no_kontak: e.target.value }))}
            error={fieldErrors.no_kontak}
            placeholder="Contoh: 081299998888"
          />
          {!editId && (
            <TextField
              label="Kata sandi awal"
              type="password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              error={fieldErrors.password}
              hint="Opsional, minimal 8 karakter. Jika kosong akan dibuatkan otomatis oleh sistem."
            />
          )}

          {form.role === 'guru' && (
            <>
              <TextField
                label="NIP"
                value={form.nip}
                onChange={(e) => setForm((f) => ({ ...f, nip: e.target.value }))}
                error={fieldErrors.nip}
                placeholder="Contoh: 199101012020011001"
              />
              <SelectField
                label="Sekolah"
                required={!editId}
                placeholder="Pilih sekolah"
                options={sekolahOpsi}
                value={form.id_sekolah}
                onChange={(e) => setForm((f) => ({ ...f, id_sekolah: e.target.value }))}
                error={fieldErrors.id_sekolah}
              />
            </>
          )}

          {form.role === 'dinas' && (
            <>
              <TextField
                label="Wilayah kerja"
                value={form.wilayah_kerja}
                onChange={(e) => setForm((f) => ({ ...f, wilayah_kerja: e.target.value }))}
                error={fieldErrors.wilayah_kerja}
                placeholder="Contoh: Kota Bandung"
              />
              <TextField
                label="Level akses"
                value={form.level_akses}
                onChange={(e) => setForm((f) => ({ ...f, level_akses: e.target.value }))}
                error={fieldErrors.level_akses}
                placeholder="Contoh: admin"
              />
            </>
          )}

          {form.role === 'orang_tua' && editId && (
            <SelectField
              label="Status verifikasi orang tua"
              options={STATUS_VERIFIKASI_OPSI}
              value={form.status_verifikasi}
              onChange={(e) => setForm((f) => ({ ...f, status_verifikasi: e.target.value }))}
              error={fieldErrors.status_verifikasi}
            />
          )}
        </form>
      </Modal>

      <Modal
        open={!!statusModal}
        onClose={() => !statusSaving && setStatusModal(null)}
        title={infoStatus?.judul || 'Ubah status akun'}
        footer={
          <>
            <Button variant="ghost" disabled={statusSaving} onClick={() => setStatusModal(null)}>
              Batal
            </Button>
            <Button
              variant={infoStatus?.variant || 'primary'}
              loading={statusSaving}
              onClick={konfirmasiUbahStatus}
            >
              {infoStatus?.aksi || 'Simpan'}
            </Button>
          </>
        }
      >
        <div className="ik-stack">
          {statusError && <Alert tone="danger">{statusError}</Alert>}
          <p style={{ margin: 0 }}>
            Pengguna: <b>{statusModal?.pengguna?.nama}</b> ({statusModal?.pengguna?.email}). {infoStatus?.ket}
          </p>
          <TextArea
            label="Alasan (opsional)"
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            error={statusErrors.alasan}
            placeholder="Catat alasan perubahan status untuk log audit dan notifikasi pengguna"
            rows={3}
          />
        </div>
      </Modal>

      <Modal
        open={!!resetModal}
        onClose={() => !resetSaving && setResetModal(null)}
        title="Reset kata sandi pengguna?"
        footer={
          <>
            <Button variant="ghost" disabled={resetSaving} onClick={() => setResetModal(null)}>
              Batal
            </Button>
            <Button loading={resetSaving} onClick={konfirmasiResetPassword}>
              Kirim tautan reset
            </Button>
          </>
        }
      >
        <div className="ik-stack">
          {resetError && <Alert tone="danger">{resetError}</Alert>}
          <p style={{ margin: 0 }}>
            Sistem akan membuat token atur ulang kata sandi dan mengirimkannya ke <b>{resetModal?.email}</b> atas nama <b>{resetModal?.nama}</b>.
          </p>
        </div>
      </Modal>
    </div>
  )
}
