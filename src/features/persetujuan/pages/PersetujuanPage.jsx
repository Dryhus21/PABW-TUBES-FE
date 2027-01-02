import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Button, Card, EmptyState, ErrorState, ListRow, PageHeader,
  Segmented, Skeleton, StatusBadge,
} from '../../../components/ui'
import {
  ambilDaftarPersetujuan, ekstrakError, ekstrakPaginasi, formatPeriode, isAbortError,
} from '../api'
import DetailPermintaanSheet from '../components/DetailPermintaanSheet'

const FILTER_STATUS = [
  { value: 'menunggu_persetujuan', label: 'Menunggu' },
  { value: 'disetujui', label: 'Disetujui' },
  { value: '', label: 'Semua' },
]

export default function PersetujuanPage() {
  const [statusFilter, setStatusFilter] = useState('menunggu_persetujuan')
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [selected, setSelected] = useState(null)

  const muat = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      const params = { page, per_page: 15 }
      if (statusFilter) params['filter[status]'] = statusFilter

      const res = await ambilDaftarPersetujuan(params, { signal })
      const hasil = ekstrakPaginasi(res)
      setRows(hasil.items)
      setMeta(hasil.meta)
    } catch (err) {
      if (isAbortError(err)) return
      setError(ekstrakError(err, 'Gagal memuat daftar permintaan persetujuan.').message)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [page, statusFilter])

  useEffect(() => {
    const ctrl = new AbortController()
    muat(ctrl.signal)
    return () => ctrl.abort()
  }, [muat])

  const adaPerluVerifikasi = rows.some((r) => r.status === 'perlu_verifikasi_akun')

  const handleSuccess = (pesan) => {
    setFeedback({ tone: 'success', text: pesan })
    setSelected(null)
    muat()
  }

  return (
    <div className="ik-stack">
      <PageHeader
        title="Persetujuan Data Anak"
        description="Tinjau dan tentukan izin pemrosesan data anak Anda oleh sekolah dan Disnaker."
      />

      <Segmented
        block
        label="Filter status persetujuan"
        options={FILTER_STATUS}
        value={statusFilter}
        onChange={(val) => { setStatusFilter(val); setPage(1) }}
      />

      {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}

      {adaPerluVerifikasi && (
        <Alert tone="info" title="Verifikasi akun diperlukan">
          Terdapat permintaan yang tertahan karena akun Anda belum terverifikasi. Hubungi pihak sekolah atau Disnaker untuk aktivasi dan verifikasi akun.
        </Alert>
      )}

      {loading ? (
        <div className="ik-stack">
          {Array.from({ length: 3 }, (_, i) => (
            <Card key={i} padded>
              <div className="ik-stack" style={{ gap: 'var(--ik-space-2)' }}>
                <Skeleton width="55%" height={18} />
                <Skeleton width="85%" height={14} />
                <Skeleton width="35%" height={24} />
              </div>
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card>
          <ErrorState
            title="Permintaan persetujuan gagal dimuat"
            text={error}
            onRetry={() => muat()}
          />
        </Card>
      ) : rows.length === 0 ? (
        <Card>
          <EmptyState
            icon="ri-shield-check-line"
            title="Belum ada permintaan persetujuan"
            text={
              statusFilter === 'menunggu_persetujuan'
                ? 'Tidak ada permintaan yang menunggu keputusan Anda saat ini.'
                : 'Belum ada riwayat permintaan persetujuan pada filter ini.'
            }
          />
        </Card>
      ) : (
        <div className="ik-stack">
          {rows.map((item) => (
            <Card key={item.id_persetujuan}>
              <ListRow
                icon="ri-shield-user-line"
                title={item.abk?.nama || 'Data Anak'}
                meta={`${item.tujuan_pemrosesan || 'Pemrosesan data'} · ${formatPeriode(item.periode_mulai, item.periode_selesai)}`}
                trail={<StatusBadge status={item.status} />}
                onClick={() => setSelected(item)}
              />
            </Card>
          ))}

          {meta.last_page > 1 && (
            <div className="ik-row" style={{ justifyContent: 'space-between' }}>
              <Button
                variant="secondary"
                size="sm"
                icon="ri-arrow-left-s-line"
                disabled={meta.current_page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Sebelumnya
              </Button>
              <span className="ik-muted" style={{ fontSize: 'var(--ik-text-xs)' }}>
                Halaman {meta.current_page} dari {meta.last_page}
              </span>
              <Button
                variant="secondary"
                size="sm"
                iconRight="ri-arrow-right-s-line"
                disabled={meta.current_page >= meta.last_page}
                onClick={() => setPage((p) => p + 1)}
              >
                Berikutnya
              </Button>
            </div>
          )}
        </div>
      )}

      <DetailPermintaanSheet
        item={selected}
        onClose={() => setSelected(null)}
        onSuccess={handleSuccess}
      />
    </div>
  )
}
