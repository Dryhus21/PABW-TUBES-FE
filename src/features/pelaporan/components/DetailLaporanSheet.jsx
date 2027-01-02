import { useEffect, useState } from 'react'
import {
  Alert, Button, DetailList, Modal, Skeleton, StatusBadge,
} from '../../../components/ui'
import {
  ambilDetailLaporan, ekstrakError, formatTanggal, isAbortError, unduhPdfLaporan,
} from '../api'

export default function DetailLaporanSheet({ laporan, onClose, onUnduhSuccess }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')

  useEffect(() => {
    if (!laporan) {
      setData(null)
      return
    }
    setData({ laporan, isi: null })
    setError('')
    setDownloadError('')

    const ctrl = new AbortController()
    setLoading(true)
    ambilDetailLaporan(laporan.id_laporan, { signal: ctrl.signal })
      .then((res) => {
        if (res?.data?.data) setData(res.data.data)
      })
      .catch((err) => {
        if (isAbortError(err)) return
        setError(ekstrakError(err, 'Gagal memuat rincian laporan.').message)
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false)
      })

    return () => ctrl.abort()
  }, [laporan])

  const unduh = async () => {
    if (!laporan) return
    setDownloading(true)
    setDownloadError('')
    try {
      const nama = await unduhPdfLaporan(laporan.id_laporan)
      onUnduhSuccess?.(`Berkas PDF (${nama}) berhasil diunduh.`)
    } catch (err) {
      setDownloadError(ekstrakError(err, 'Gagal mengunduh PDF laporan.').message)
    } finally {
      setDownloading(false)
    }
  }

  const infoLaporan = data?.laporan || laporan
  const isi = data?.isi

  return (
    <Modal
      open={!!laporan}
      size="lg"
      onClose={() => !downloading && onClose?.()}
      title={`Laporan periode ${infoLaporan?.periode || ''}`}
      subtitle={isi?.abk?.nama || infoLaporan?.abk?.nama || 'Laporan perkembangan'}
      footer={
        <>
          <Button variant="ghost" disabled={downloading} onClick={onClose}>
            Tutup
          </Button>
          <Button icon="ri-file-pdf-2-line" loading={downloading} onClick={unduh}>
            Unduh PDF
          </Button>
        </>
      }
    >
      {loading && !isi ? (
        <div className="ik-stack">
          <Skeleton height={24} width="40%" />
          <Skeleton height={16} />
          <Skeleton height={16} />
          <Skeleton height={80} />
        </div>
      ) : (
        infoLaporan && (
          <div className="ik-stack">
            {error && <Alert tone="danger">{error}</Alert>}
            {downloadError && <Alert tone="danger">{downloadError}</Alert>}
            <StatusBadge status={infoLaporan.status} />
            <DetailList
              items={[
                { label: 'Jenis laporan', value: infoLaporan.jenis || 'perkembangan' },
                { label: 'Periode', value: infoLaporan.periode },
                { label: 'Tanggal dibuat', value: formatTanggal(infoLaporan.tgl_dibuat) },
                { label: 'Disusun oleh', value: infoLaporan.pengguna?.nama || '-' },
                ...(isi
                  ? [
                      { label: 'Asesmen terakhir', value: isi.asesmen?.rata_rata_terakhir ?? '-' },
                      { label: 'Pelatihan hadir', value: `${isi.pelatihan?.hadir ?? 0} / ${isi.pelatihan?.total_sesi ?? 0} sesi` },
                      { label: 'Nilai praktik rata-rata', value: isi.pelatihan?.nilai_praktik_rata_rata ?? '-' },
                      { label: 'Keterampilan terverifikasi', value: String(isi.portofolio?.total_terverifikasi ?? 0) },
                      { label: 'Status persetujuan', value: isi.status_persetujuan?.status || 'belum_diajukan' },
                      { label: 'Penyaluran terakhir', value: isi.penyaluran_terakhir ? `${isi.penyaluran_terakhir.posisi || '-'} (${isi.penyaluran_terakhir.status})` : '-' },
                    ]
                  : []),
              ]}
            />
            {infoLaporan.catatan_data && (
              <div className="ik-stack" style={{ gap: 'var(--ik-space-1)' }}>
                <div style={{ fontWeight: 700, fontSize: 'var(--ik-text-sm)' }}>Ringkasan catatan</div>
                <p style={{ margin: 0, fontSize: 'var(--ik-text-sm)', color: 'var(--ik-text-soft)' }}>
                  {infoLaporan.catatan_data}
                </p>
              </div>
            )}
          </div>
        )
      )}
    </Modal>
  )
}
