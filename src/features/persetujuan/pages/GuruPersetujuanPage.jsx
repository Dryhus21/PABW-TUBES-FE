import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Badge, Button, Card, DataTable, EmptyState, ErrorState,
  PageHeader, StatusBadge,
} from '../../../components/ui'
import {
  ambilDaftarAbkDenganFallback, ambilStatusPersetujuanAbk, ekstrakError,
  formatPeriode, isAbortError, JENIS_DATA_RINGKAS,
} from '../api'
import FormPersetujuanSheet from '../components/FormPersetujuanSheet'

export default function GuruPersetujuanPage() {
  const [rows, setRows] = useState([])
  const [abkOptions, setAbkOptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [selectedAbkId, setSelectedAbkId] = useState(null)

  const muat = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      const { items: daftarAbk, isFallback } = await ambilDaftarAbkDenganFallback({ signal })
      if (signal?.aborted) return

      const hasilStatus = await Promise.allSettled(
        daftarAbk.map((abk) => ambilStatusPersetujuanAbk(abk.id_abk, { signal }))
      )
      if (signal?.aborted) return

      const gabungan = []
      let errorNon404 = ''

      hasilStatus.forEach((hasil, idx) => {
        const abk = daftarAbk[idx]
        if (hasil.status === 'fulfilled') {
          const data = hasil.value?.data?.data
          gabungan.push({
            id_abk: abk.id_abk,
            nama: data?.nama_abk || abk.nama,
            nisn: abk.nisn || '',
            status_persetujuan: data?.status_persetujuan || 'belum_diajukan',
            periode_mulai: data?.periode_mulai || null,
            periode_selesai: data?.periode_selesai || null,
            jenis_data_diizinkan: Array.isArray(data?.jenis_data_diizinkan) ? data.jenis_data_diizinkan : [],
          })
        } else if (!isAbortError(hasil.reason)) {
          const info = ekstrakError(hasil.reason)
          // Dalam mode fallback seeder, ABK milik guru lain mengembalikan 404 sehingga dilewati dari daftar dampingan.
          if (info.status === 404 && isFallback) {
            return
          }
          if (!errorNon404) errorNon404 = info.message
          if (!isFallback) {
            gabungan.push({
              id_abk: abk.id_abk,
              nama: abk.nama,
              nisn: abk.nisn || '',
              status_persetujuan: 'belum_diajukan',
              periode_mulai: null,
              periode_selesai: null,
              jenis_data_diizinkan: [],
            })
          }
        }
      })

      if (gabungan.length === 0 && errorNon404) {
        setError(errorNon404)
      } else {
        setRows(gabungan)
        setAbkOptions(gabungan.length > 0 ? gabungan : daftarAbk)
      }
    } catch (err) {
      if (isAbortError(err)) return
      setError(ekstrakError(err, 'Gagal memuat status persetujuan siswa.').message)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const ctrl = new AbortController()
    muat(ctrl.signal)
    return () => ctrl.abort()
  }, [muat])

  const bukaForm = (row = null) => {
    setSelectedAbkId(row?.id_abk || null)
    setFormOpen(true)
  }

  const kolom = [
    {
      key: 'nama',
      header: 'Siswa (ABK)',
      mobile: 'title',
      render: (r) => (
        <div>
          <b>{r.nama}</b>
          {r.nisn && (
            <div className="ik-muted" style={{ fontSize: 'var(--ik-text-xs)' }}>
              NISN {r.nisn}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'periode',
      header: 'Periode izin',
      mobile: 'meta',
      render: (r) =>
        r.periode_mulai || r.periode_selesai
          ? formatPeriode(r.periode_mulai, r.periode_selesai)
          : '-',
    },
    {
      key: 'jenis_data_diizinkan',
      header: 'Data diizinkan',
      mobile: 'meta',
      render: (r) =>
        r.jenis_data_diizinkan.length > 0 ? (
          <div className="ik-row" style={{ gap: 'var(--ik-space-1)' }}>
            {r.jenis_data_diizinkan.map((kode) => (
              <Badge key={kode} tone="primary" plain>
                {JENIS_DATA_RINGKAS[kode] || kode}
              </Badge>
            ))}
          </div>
        ) : (
          '-'
        ),
    },
    {
      key: 'status_persetujuan',
      header: 'Status persetujuan',
      mobile: 'trail',
      render: (r) => <StatusBadge status={r.status_persetujuan} />,
    },
  ]

  return (
    <div className="ik-stack">
      <PageHeader
        breadcrumbs={[{ label: 'Guru', to: '/guru' }, { label: 'Persetujuan Data' }]}
        title="Persetujuan Data Siswa"
        description="Pantau status persetujuan orang tua dan ajukan permintaan pemrosesan data siswa dampingan."
        actions={
          <Button icon="ri-shield-check-line" onClick={() => bukaForm()}>
            Minta persetujuan
          </Button>
        }
      />

      {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}

      <Card>
        {error ? (
          <ErrorState
            title="Status persetujuan gagal dimuat"
            text={error}
            onRetry={() => muat()}
          />
        ) : (
          <DataTable
            columns={kolom}
            rows={rows}
            rowKey="id_abk"
            loading={loading}
            onRowClick={(row) => bukaForm(row)}
            caption="Daftar status persetujuan siswa dampingan"
            empty={
              <EmptyState
                icon="ri-user-heart-line"
                title="Belum ada siswa dampingan"
                text="Daftar siswa dampingan Anda akan tampil di sini."
                action={
                  <Button icon="ri-shield-check-line" onClick={() => bukaForm()}>
                    Minta persetujuan
                  </Button>
                }
              />
            }
          />
        )}
      </Card>

      <FormPersetujuanSheet
        open={formOpen}
        abkList={abkOptions}
        initialAbkId={selectedAbkId}
        onClose={() => setFormOpen(false)}
        onSuccess={(pesan) => {
          setFeedback({ tone: 'success', text: pesan })
          setFormOpen(false)
          muat()
        }}
      />
    </div>
  )
}
