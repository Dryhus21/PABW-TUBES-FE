import { useEffect, useState } from 'react'
import {
  Alert, Badge, Button, Card, CardBody, CardHeader, DetailList, EmptyState, ErrorState,
  ListRow, PageHeader, SelectField, Skeleton, StatusBadge, TextField,
} from '../ui'
import {
  daftarAbk, daftarMinatPekerjaan, rekomendasiPekerjaan, riwayatPenyaluran,
  tambahMinatPekerjaan,
} from '../api'
import { ambilError, formatTanggal, isNotFound, pesanField } from '../utils'

// TODO: ganti daftar statis ini dengan hasil GET /api/v1/abk setelah endpoint modul ProfilAsesmen tersedia.
const ABK_SEEDER = [
  { id_abk: 1, nama: 'Farhan Maulana', nisn: '0051234001' },
  { id_abk: 2, nama: 'Sari Dewi', nisn: '0061234002' },
  { id_abk: 3, nama: 'Rizky Pratama', nisn: '0051234003' },
  { id_abk: 4, nama: 'Ayu Lestari', nisn: '0061234004' },
]

function opsiAbk(list) {
  return list.map((item) => ({
    value: String(item.id_abk),
    label: `${item.nama || item.nama_lengkap || 'ABK'}${item.nisn ? ` (${item.nisn})` : ''}`,
  }))
}

export default function RekomendasiAbk({ peran = 'guru', mobile = false }) {
  const labelAbk = peran === 'orang_tua' ? 'anak' : 'siswa'

  const [abkOptions, setAbkOptions] = useState([])
  const [abkLoading, setAbkLoading] = useState(true)
  const [abkError, setAbkError] = useState(null)
  const [pakaiFallback, setPakaiFallback] = useState(false)
  const [selectedAbk, setSelectedAbk] = useState('')

  const [rekomendasi, setRekomendasi] = useState([])
  const [rekomendasiLoading, setRekomendasiLoading] = useState(false)
  const [rekomendasiError, setRekomendasiError] = useState(null)

  const [minat, setMinat] = useState([])
  const [minatLoading, setMinatLoading] = useState(false)
  const [minatError, setMinatError] = useState(null)

  const [penyaluran, setPenyaluran] = useState([])
  const [penyaluranLoading, setPenyaluranLoading] = useState(false)
  const [penyaluranError, setPenyaluranError] = useState(null)

  const [form, setForm] = useState({ pilihan: '', id_lowongan: '' })
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(null)
  const [actionError, setActionError] = useState(null)

  const muatAbk = async () => {
    setAbkLoading(true)
    setAbkError(null)

    try {
      const res = await daftarAbk({ per_page: 100 })
      const data = res.data.data
      const list = Array.isArray(data) ? data : data?.data || []
      setAbkOptions(opsiAbk(list))
      setPakaiFallback(false)
    } catch (err) {
      if (isNotFound(err)) {
        setAbkOptions(opsiAbk(ABK_SEEDER))
        setPakaiFallback(true)
      } else {
        setAbkError(ambilError(err).message)
      }
    } finally {
      setAbkLoading(false)
    }
  }

  useEffect(() => {
    muatAbk()
  }, [])

  const muatRekomendasi = async (idAbk) => {
    setRekomendasiLoading(true)
    setRekomendasiError(null)
    try {
      const res = await rekomendasiPekerjaan(idAbk, { per_page: 50 })
      const data = res.data.data
      setRekomendasi(Array.isArray(data) ? data : data?.data || [])
    } catch (err) {
      setRekomendasiError(ambilError(err).message)
    } finally {
      setRekomendasiLoading(false)
    }
  }

  const muatMinat = async (idAbk) => {
    setMinatLoading(true)
    setMinatError(null)
    try {
      const res = await daftarMinatPekerjaan(idAbk, { per_page: 50 })
      const data = res.data.data
      setMinat(Array.isArray(data) ? data : data?.data || [])
    } catch (err) {
      setMinatError(ambilError(err).message)
    } finally {
      setMinatLoading(false)
    }
  }

  const muatPenyaluran = async (idAbk) => {
    setPenyaluranLoading(true)
    setPenyaluranError(null)
    try {
      const res = await riwayatPenyaluran(idAbk, { per_page: 50 })
      const data = res.data.data
      setPenyaluran(Array.isArray(data) ? data : data?.data || [])
    } catch (err) {
      setPenyaluranError(ambilError(err).message)
    } finally {
      setPenyaluranLoading(false)
    }
  }

  useEffect(() => {
    setSuccess(null)
    setActionError(null)
    setForm({ pilihan: '', id_lowongan: '' })
    setFormErrors({})

    if (!selectedAbk) {
      setRekomendasi([])
      setMinat([])
      setPenyaluran([])
      return
    }

    muatRekomendasi(selectedAbk)
    muatMinat(selectedAbk)
    muatPenyaluran(selectedAbk)
  }, [selectedAbk])

  const simpanMinat = async (e) => {
    e.preventDefault()
    if (!selectedAbk) return

    setSaving(true)
    setActionError(null)
    setFormErrors({})

    try {
      await tambahMinatPekerjaan(selectedAbk, {
        pilihan: form.pilihan.trim(),
        id_lowongan: form.id_lowongan ? Number(form.id_lowongan) : null,
      })
      setSuccess('Minat pekerjaan berhasil dicatat.')
      setForm({ pilihan: '', id_lowongan: '' })
      await muatMinat(selectedAbk)
    } catch (err) {
      const hasil = ambilError(err)
      setActionError(hasil.message)
      setFormErrors(hasil.errors)
    } finally {
      setSaving(false)
    }
  }

  const opsiLowongan = rekomendasi.map((item) => ({
    value: String(item.id_lowongan),
    label: item.posisi,
  }))

  return (
    <div className="ik-stack">
      <PageHeader
        breadcrumbs={[{ label: 'Karier' }, { label: 'Rekomendasi Pekerjaan' }]}
        title="Rekomendasi Pekerjaan"
        description={`Pilih ${labelAbk}, lihat rekomendasi lowongan yang cocok, catat minat pekerjaan, dan pantau riwayat penyaluran.`}
      />

      {success && <Alert tone="success">{success}</Alert>}
      {actionError && <Alert tone="danger">{actionError}</Alert>}

      <Card padded>
        <div className="ik-stack">
          {abkLoading && <Skeleton height={48} />}
          {!abkLoading && abkError && (
            <ErrorState text={abkError} onRetry={muatAbk} />
          )}
          {!abkLoading && !abkError && (
            <SelectField
              label={`Pilih ${labelAbk}`}
              required
              placeholder={`Pilih ${labelAbk}`}
              options={abkOptions}
              value={selectedAbk}
              onChange={(e) => setSelectedAbk(e.target.value)}
            />
          )}
          {pakaiFallback && (
            <Alert tone="info">
              Daftar {labelAbk} sementara memakai data contoh karena endpoint daftar ABK belum tersedia di backend.
            </Alert>
          )}
        </div>
      </Card>

      {!selectedAbk && !abkLoading && !abkError && (
        <EmptyState
          icon="ri-user-search-line"
          title={`Pilih ${labelAbk} terlebih dahulu`}
          text={`Rekomendasi pekerjaan, minat, dan riwayat penyaluran akan tampil setelah ${labelAbk} dipilih.`}
        />
      )}

      {selectedAbk && (
        <div className="ik-stack">
          <div className="ik-stack">
            {rekomendasiLoading && (
              <>
                <Skeleton height={120} />
                <Skeleton height={120} />
              </>
            )}
            {!rekomendasiLoading && rekomendasiError && (
              <ErrorState text={rekomendasiError} onRetry={() => muatRekomendasi(selectedAbk)} />
            )}
            {!rekomendasiLoading && !rekomendasiError && rekomendasi.length === 0 && (
              <EmptyState
                icon="ri-briefcase-4-line"
                title="Belum ada rekomendasi pekerjaan"
                text="Rekomendasi muncul dari lowongan yang sudah diterbitkan oleh mitra aktif."
              />
            )}
            {!rekomendasiLoading && !rekomendasiError && rekomendasi.map((item) => (
              <Card key={item.id_lowongan}>
                <CardHeader
                  title={item.posisi}
                  subtitle={`${item.mitra || '-'}${item.bidang ? ` · ${item.bidang}` : ''}`}
                  actions={(
                    <Badge tone="primary">
                      Skor {item.skor === null || item.skor === undefined ? '-' : item.skor}
                    </Badge>
                  )}
                />
                <CardBody>
                  <div className="ik-stack">
                    <div className="ik-row" style={{ gap: 'var(--ik-space-2)' }}>
                      <Badge tone={item.data_lengkap ? 'success' : 'warning'}>
                        {item.data_lengkap ? 'Data lengkap' : 'Data belum lengkap'}
                      </Badge>
                      {item.lokasi && <Badge tone="neutral">{item.lokasi}</Badge>}
                    </div>
                    <p style={{ margin: 0 }}>{item.alasan || 'Belum ada alasan kecocokan.'}</p>
                    <DetailList
                      items={[
                        { label: 'Lokasi', value: item.lokasi || '-' },
                        { label: 'Akomodasi', value: item.akomodasi || '-' },
                        { label: 'Batas waktu', value: formatTanggal(item.batas_waktu) },
                      ]}
                    />
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader
              title="Minat pekerjaan"
              subtitle={`Catat pilihan pekerjaan ${labelAbk}.`}
            />
            <CardBody>
              <div className="ik-stack">
                <form className="ik-stack" onSubmit={simpanMinat}>
                  <TextField
                    label="Pilihan pekerjaan"
                    required
                    value={form.pilihan}
                    onChange={(e) => setForm((prev) => ({ ...prev, pilihan: e.target.value }))}
                    error={pesanField(formErrors, 'pilihan')}
                    placeholder="Contoh: Asisten penjahit"
                  />
                  <SelectField
                    label="Lowongan terkait (opsional)"
                    placeholder="Tidak terkait lowongan"
                    options={opsiLowongan}
                    value={form.id_lowongan}
                    onChange={(e) => setForm((prev) => ({ ...prev, id_lowongan: e.target.value }))}
                    error={pesanField(formErrors, 'id_lowongan')}
                    hint="Pilih lowongan jika minat ini terkait lowongan tertentu."
                  />
                  <div className="ik-row" style={{ justifyContent: 'flex-end' }}>
                    <Button type="submit" icon="ri-save-line" loading={saving} disabled={!form.pilihan.trim()}>
                      Simpan minat
                    </Button>
                  </div>
                </form>

                <div className="ik-stack">
                  {minatLoading && (
                    <>
                      <Skeleton height={44} />
                      <Skeleton height={44} />
                    </>
                  )}
                  {!minatLoading && minatError && (
                    <ErrorState text={minatError} onRetry={() => muatMinat(selectedAbk)} />
                  )}
                  {!minatLoading && !minatError && minat.length === 0 && (
                    <EmptyState
                      icon="ri-heart-3-line"
                      title="Belum ada minat tercatat"
                      text="Minat pekerjaan yang disimpan akan muncul di sini."
                    />
                  )}
                  {!minatLoading && !minatError && minat.map((item) => (
                    <ListRow
                      key={item.id_minat}
                      icon="ri-heart-3-line"
                      title={item.pilihan}
                      meta={`${formatTanggal(item.tanggal)}${item.lowongan?.posisi ? ` · ${item.lowongan.posisi}` : ''}`}
                    />
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Riwayat penyaluran"
              subtitle="Riwayat pengiriman kandidat ke mitra dan penempatan kerja."
            />
            <CardBody>
              <div className="ik-stack">
                {penyaluranLoading && (
                  <>
                    <Skeleton height={44} />
                    <Skeleton height={44} />
                  </>
                )}
                {!penyaluranLoading && penyaluranError && (
                  <ErrorState text={penyaluranError} onRetry={() => muatPenyaluran(selectedAbk)} />
                )}
                {!penyaluranLoading && !penyaluranError && penyaluran.length === 0 && (
                  <EmptyState
                    icon="ri-hand-heart-line"
                    title="Belum ada riwayat penyaluran"
                    text="Riwayat akan muncul setelah kandidat dikirim ke mitra."
                  />
                )}
                {!penyaluranLoading && !penyaluranError && penyaluran.map((item) => (
                  <ListRow
                    key={item.id_penyaluran}
                    icon="ri-hand-heart-line"
                    title={item.shortlist?.lowongan?.posisi || 'Penyaluran kerja'}
                    meta={`${item.mitra?.nama_perusahaan || '-'} · ${formatTanggal(item.tgl_kirim)}${item.penempatan ? ` · ${item.penempatan.posisi}` : ''}`}
                    trail={<StatusBadge status={item.status} />}
                  />
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  )
}
