import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert, Button, Card, CardHeader, DataTable, EmptyState, ErrorState,
  PageHeader, SelectField, Skeleton, StatCard, TextField,
} from '../../../components/ui'
import {
  ambilRingkasanAnalitik, ambilSebaranAnalitik, eksporCsvAnalitik, eksporExcelAnalitik,
  ekstrakError, isAbortError,
} from '../api'

function BatangJumlah({ nilai, maks }) {
  const angka = Number(nilai) || 0
  const maxVal = Math.max(Number(maks) || 0, 1)
  const persen = Math.min(100, Math.round((angka / maxVal) * 100))

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 'var(--ik-space-3)' }}>
      <div
        aria-hidden="true"
        style={{
          width: 'clamp(64px, 24vw, 140px)',
          height: 8,
          borderRadius: 'var(--ik-radius-pill)',
          background: 'var(--ik-gray-100)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${angka > 0 ? Math.max(persen, 6) : 0}%`,
            height: '100%',
            background: 'var(--ik-primary-500)',
            borderRadius: 'var(--ik-radius-pill)',
          }}
        />
      </div>
      <span style={{ minWidth: 28, textAlign: 'right', fontWeight: 700 }}>{angka}</span>
    </div>
  )
}

export default function DinasAnalitikPage() {
  const [wilayah, setWilayah] = useState('')
  const [periode, setPeriode] = useState('')
  const [periodeError, setPeriodeError] = useState('')

  const [ringkasan, setRingkasan] = useState(null)
  const [ringkasanLoading, setRingkasanLoading] = useState(true)
  const [ringkasanError, setRingkasanError] = useState('')

  const [sebaran, setSebaran] = useState({ per_wilayah: [], per_sekolah: [], per_keterampilan: [] })
  const [sebaranLoading, setSebaranLoading] = useState(true)
  const [sebaranError, setSebaranError] = useState('')

  const [exporting, setExporting] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const muatRingkasan = useCallback(async (signal) => {
    setRingkasanLoading(true)
    setRingkasanError('')
    setPeriodeError('')
    try {
      const params = {}
      if (wilayah) params.wilayah = wilayah
      if (periode.trim()) params.periode = periode.trim()

      const res = await ambilRingkasanAnalitik(params, { signal })
      setRingkasan(res?.data?.data || null)
    } catch (err) {
      if (isAbortError(err)) return
      const info = ekstrakError(err, 'Gagal memuat ringkasan analitik.')
      if (info.status === 422) {
        setPeriodeError(info.message)
      }
      setRingkasanError(info.message)
    } finally {
      if (!signal?.aborted) setRingkasanLoading(false)
    }
  }, [wilayah, periode])

  const muatSebaran = useCallback(async (signal) => {
    setSebaranLoading(true)
    setSebaranError('')
    try {
      const res = await ambilSebaranAnalitik({ signal })
      const data = res?.data?.data
      setSebaran({
        per_wilayah: Array.isArray(data?.per_wilayah) ? data.per_wilayah : [],
        per_sekolah: Array.isArray(data?.per_sekolah) ? data.per_sekolah : [],
        per_keterampilan: Array.isArray(data?.per_keterampilan) ? data.per_keterampilan : [],
      })
    } catch (err) {
      if (isAbortError(err)) return
      setSebaranError(ekstrakError(err, 'Gagal memuat sebaran data analitik.').message)
    } finally {
      if (!signal?.aborted) setSebaranLoading(false)
    }
  }, [])

  useEffect(() => {
    const ctrl = new AbortController()
    muatRingkasan(ctrl.signal)
    return () => ctrl.abort()
  }, [muatRingkasan])

  useEffect(() => {
    const ctrl = new AbortController()
    muatSebaran(ctrl.signal)
    return () => ctrl.abort()
  }, [muatSebaran])

  const handleEkspor = async (format) => {
    setExporting(format)
    setFeedback(null)
    try {
      const params = {}
      if (wilayah) params.wilayah = wilayah
      if (periode.trim()) params.periode = periode.trim()
      const nama = format === 'xls'
        ? await eksporExcelAnalitik(params)
        : await eksporCsvAnalitik(params)
      setFeedback({ tone: 'success', text: `Data agregat (${nama}) berhasil diekspor.` })
    } catch (err) {
      const info = ekstrakError(err, `Gagal mengekspor data analitik ${format === 'xls' ? 'Excel' : 'CSV'}.`)
      if (info.status === 422) setPeriodeError(info.message)
      setFeedback({ tone: 'danger', text: info.message })
    } finally {
      setExporting(null)
    }
  }

  const wilayahOpsi = useMemo(
    () => sebaran.per_wilayah.map((w) => ({ value: w.wilayah, label: w.wilayah })),
    [sebaran.per_wilayah]
  )

  const maksWilayah = useMemo(
    () => Math.max(0, ...sebaran.per_wilayah.map((w) => Number(w.jumlah_abk) || 0)),
    [sebaran.per_wilayah]
  )
  const maksSekolah = useMemo(
    () => Math.max(0, ...sebaran.per_sekolah.map((s) => Number(s.jumlah_abk) || 0)),
    [sebaran.per_sekolah]
  )
  const maksKeterampilan = useMemo(
    () => Math.max(0, ...sebaran.per_keterampilan.map((k) => Number(k.jumlah_abk) || 0)),
    [sebaran.per_keterampilan]
  )

  return (
    <div className="ik-stack">
      <PageHeader
        breadcrumbs={[{ label: 'Disnaker', to: '/dinas' }, { label: 'Laporan & Analitik' }]}
        title="Laporan & Analitik Disnaker"
        description="Statistik agregat kesiapan kerja dan sebaran kompetensi per wilayah, sekolah, dan keterampilan (tanpa identitas ABK)."
        actions={
          <>
            <Button variant="secondary" icon="ri-file-excel-2-line" loading={exporting === 'xls'} disabled={!!exporting} onClick={() => handleEkspor('xls')}>
              Ekspor Excel
            </Button>
            <Button icon="ri-download-2-line" loading={exporting === 'csv'} disabled={!!exporting} onClick={() => handleEkspor('csv')}>
              Ekspor CSV
            </Button>
          </>
        }
      />

      {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}

      <Card padded>
        <div className="ik-filterbar">
          <SelectField
            label="Filter wilayah"
            placeholder="Semua wilayah"
            options={wilayahOpsi}
            value={wilayah}
            onChange={(e) => setWilayah(e.target.value)}
          />
          <TextField
            label="Periode agregat"
            type="month"
            value={periode}
            onChange={(e) => setPeriode(e.target.value)}
            error={periodeError}
            hint="Kosongkan untuk menampilkan akumulasi seluruh periode."
          />
          {(wilayah || periode) && (
            <Button
              variant="ghost"
              icon="ri-filter-off-line"
              onClick={() => { setWilayah(''); setPeriode(''); setPeriodeError('') }}
              style={{ alignSelf: 'flex-end' }}
            >
              Reset filter
            </Button>
          )}
        </div>
      </Card>

      {ringkasanLoading ? (
        <div className="ik-grid">
          {Array.from({ length: 4 }, (_, i) => (
            <Card key={i} padded><Skeleton height={54} /></Card>
          ))}
        </div>
      ) : ringkasanError ? (
        <Card>
          <ErrorState
            title="Ringkasan analitik gagal dimuat"
            text={ringkasanError}
            onRetry={() => muatRingkasan()}
          />
        </Card>
      ) : (
        <div className="ik-grid">
          <StatCard
            icon="ri-user-star-line"
            label="ABK usia produktif"
            value={String(ringkasan?.jumlah_abk_produktif ?? 0)}
            note="Usia >= 15 tahun"
          />
          <StatCard
            icon="ri-award-line"
            label="ABK terverifikasi"
            value={String(ringkasan?.jumlah_abk_terverifikasi ?? 0)}
            note="Memiliki bukti terverifikasi"
          />
          <StatCard
            icon="ri-briefcase-4-line"
            label="Lowongan diterbitkan"
            value={String(ringkasan?.jumlah_lowongan_diterbitkan ?? 0)}
            note="Status aktif diterbitkan"
          />
          <StatCard
            icon="ri-checkbox-circle-line"
            label="Penyaluran ditempatkan"
            value={String(ringkasan?.jumlah_penyaluran_ditempatkan ?? 0)}
            note="Total penempatan kerja"
          />
        </div>
      )}

      {sebaranError ? (
        <Card>
          <ErrorState
            title="Sebaran data gagal dimuat"
            text={sebaranError}
            onRetry={() => muatSebaran()}
          />
        </Card>
      ) : (
        <div className="ik-stack">
          <Card>
            <CardHeader title="Sebaran per wilayah" subtitle="Jumlah agregat ABK berdasarkan wilayah sekolah" />
            <DataTable
              caption="Sebaran agregat ABK per wilayah"
              rowKey="wilayah"
              loading={sebaranLoading}
              rows={sebaran.per_wilayah}
              empty={<EmptyState icon="ri-map-pin-line" title="Belum ada data wilayah" />}
              columns={[
                { key: 'wilayah', header: 'Wilayah', mobile: 'title', render: (r) => <b>{r.wilayah}</b> },
                {
                  key: 'jumlah_abk',
                  header: 'Jumlah ABK',
                  align: 'right',
                  mobile: 'trail',
                  render: (r) => <BatangJumlah nilai={r.jumlah_abk} maks={maksWilayah} />,
                },
              ]}
            />
          </Card>

          <Card>
            <CardHeader title="Sebaran per sekolah" subtitle="Jumlah agregat ABK per SLB terdaftar" />
            <DataTable
              caption="Sebaran agregat ABK per sekolah"
              rowKey="id_sekolah"
              loading={sebaranLoading}
              rows={sebaran.per_sekolah}
              empty={<EmptyState icon="ri-school-line" title="Belum ada data sekolah" />}
              columns={[
                { key: 'nama_sekolah', header: 'Nama sekolah', mobile: 'title', render: (r) => <b>{r.nama_sekolah}</b> },
                { key: 'wilayah', header: 'Wilayah', mobile: 'meta' },
                {
                  key: 'jumlah_abk',
                  header: 'Jumlah ABK',
                  align: 'right',
                  mobile: 'trail',
                  render: (r) => <BatangJumlah nilai={r.jumlah_abk} maks={maksSekolah} />,
                },
              ]}
            />
          </Card>

          <Card>
            <CardHeader title="Sebaran per keterampilan" subtitle="Jumlah bukti terverifikasi dan ABK per keterampilan" />
            <DataTable
              caption="Sebaran agregat keterampilan terverifikasi"
              rowKey="id_keterampilan"
              loading={sebaranLoading}
              rows={sebaran.per_keterampilan}
              empty={<EmptyState icon="ri-tools-line" title="Belum ada data keterampilan" />}
              columns={[
                { key: 'nama_keterampilan', header: 'Keterampilan', mobile: 'title', render: (r) => <b>{r.nama_keterampilan}</b> },
                { key: 'kategori', header: 'Kategori', mobile: 'meta' },
                { key: 'jumlah_bukti_terverifikasi', header: 'Bukti terverifikasi', align: 'right', mobile: 'meta' },
                {
                  key: 'jumlah_abk',
                  header: 'Jumlah ABK',
                  align: 'right',
                  mobile: 'trail',
                  render: (r) => <BatangJumlah nilai={r.jumlah_abk} maks={maksKeterampilan} />,
                },
              ]}
            />
          </Card>
        </div>
      )}
    </div>
  )
}
