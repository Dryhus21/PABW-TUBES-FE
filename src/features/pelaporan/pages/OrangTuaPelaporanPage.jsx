import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Button, Card, CardHeader, EmptyState, ErrorState, PageHeader,
  Segmented, Skeleton, StatusBadge,
} from '../../../components/ui'
import {
  ambilDaftarAbkDenganFallback, ambilDaftarLaporanAbk, ambilProgresAbk,
  ekstrakError, ekstrakPaginasi, formatTanggal, isAbortError, unduhPdfLaporan,
} from '../api'
import DetailLaporanSheet from '../components/DetailLaporanSheet'
import ProgressRingkasanCards from '../components/ProgressRingkasanCards'

export default function OrangTuaPelaporanPage() {
  const [anakList, setAnakList] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [anakLoading, setAnakLoading] = useState(true)
  const [anakError, setAnakError] = useState('')

  const [progres, setProgres] = useState(null)
  const [laporanList, setLaporanList] = useState([])
  const [laporanMeta, setLaporanMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [laporanPage, setLaporanPage] = useState(1)
  const [dataLoading, setDataLoading] = useState(false)
  const [dataError, setDataError] = useState('')
  const [feedback, setFeedback] = useState(null)

  const [detailLaporan, setDetailLaporan] = useState(null)
  const [downloadingId, setDownloadingId] = useState(null)

  const muatDaftarAnak = useCallback(async (signal) => {
    setAnakLoading(true)
    setAnakError('')
    try {
      const { items, isFallback } = await ambilDaftarAbkDenganFallback({ signal })
      if (signal?.aborted) return

      const hasilCek = await Promise.allSettled(
        items.map((abk) => ambilProgresAbk(abk.id_abk, { signal }))
      )
      if (signal?.aborted) return

      const anakWali = []
      let non404 = ''
      hasilCek.forEach((hasil, idx) => {
        if (hasil.status === 'fulfilled') {
          anakWali.push(items[idx])
        } else if (!isAbortError(hasil.reason)) {
          const info = ekstrakError(hasil.reason)
          if ((info.status !== 404 || !isFallback) && !non404) {
            non404 = info.message
          }
        }
      })

      if (anakWali.length === 0 && non404) {
        setAnakError(non404)
      } else {
        setAnakList(anakWali)
        if (anakWali[0]) setSelectedId((prev) => prev || String(anakWali[0].id_abk))
      }
    } catch (err) {
      if (isAbortError(err)) return
      setAnakError(ekstrakError(err, 'Gagal memuat data anak.').message)
    } finally {
      if (!signal?.aborted) setAnakLoading(false)
    }
  }, [])

  useEffect(() => {
    const ctrl = new AbortController()
    muatDaftarAnak(ctrl.signal)
    return () => ctrl.abort()
  }, [muatDaftarAnak])

  const muatDataAnak = useCallback(async (idAbk, pageNum, signal) => {
    if (!idAbk) return
    setDataLoading(true)
    setDataError('')
    try {
      const [resProgres, resLaporan] = await Promise.all([
        ambilProgresAbk(idAbk, { signal }),
        ambilDaftarLaporanAbk(idAbk, { page: pageNum, per_page: 15 }, { signal }),
      ])
      if (signal?.aborted) return
      const hasilLap = ekstrakPaginasi(resLaporan)
      setProgres(resProgres?.data?.data || null)
      setLaporanList(hasilLap.items)
      setLaporanMeta(hasilLap.meta)
    } catch (err) {
      if (isAbortError(err)) return
      setDataError(ekstrakError(err, 'Gagal memuat ringkasan perkembangan anak.').message)
    } finally {
      if (!signal?.aborted) setDataLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!selectedId) return
    const ctrl = new AbortController()
    muatDataAnak(selectedId, laporanPage, ctrl.signal)
    return () => ctrl.abort()
  }, [selectedId, laporanPage, muatDataAnak])

  const handleUnduh = async (lap) => {
    setDownloadingId(lap.id_laporan)
    setFeedback(null)
    try {
      const nama = await unduhPdfLaporan(lap.id_laporan)
      setFeedback({ tone: 'success', text: `Berkas PDF (${nama}) berhasil diunduh.` })
    } catch (err) {
      setFeedback({ tone: 'danger', text: ekstrakError(err, 'Gagal mengunduh PDF laporan.').message })
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <div className="ik-stack">
      <PageHeader
        title="Laporan Perkembangan Anak"
        description="Pantau ringkasan perkembangan belajar, pelatihan, dan unduh laporan resmi anak Anda."
      />

      {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}

      {anakLoading ? (
        <Card padded>
          <Skeleton height={44} />
        </Card>
      ) : anakError ? (
        <Card>
          <ErrorState title="Data anak gagal dimuat" text={anakError} onRetry={() => muatDaftarAnak()} />
        </Card>
      ) : anakList.length === 0 ? (
        <Card>
          <EmptyState
            icon="ri-user-heart-line"
            title="Belum ada data anak terhubung"
            text="Data perkembangan akan tampil setelah profil anak terhubung ke akun Anda."
          />
        </Card>
      ) : (
        <>
          {anakList.length > 1 && (
            <Segmented
              block
              label="Pilih anak"
              options={anakList.map((a) => ({ value: String(a.id_abk), label: a.nama }))}
              value={selectedId}
              onChange={(val) => { setSelectedId(val); setLaporanPage(1) }}
            />
          )}

          {dataLoading ? (
            <div className="ik-stack">
              <Card padded><Skeleton height={160} /></Card>
              <Card padded><Skeleton height={100} /></Card>
            </div>
          ) : dataError ? (
            <Card>
              <ErrorState
                title="Laporan anak gagal dimuat"
                text={dataError}
                onRetry={() => muatDataAnak(selectedId, laporanPage)}
              />
            </Card>
          ) : (
            <>
              <ProgressRingkasanCards progres={progres} compact />

              <Card>
                <CardHeader title="Daftar laporan" subtitle="Ketuk Unduh PDF untuk menyimpan berkas" />
              </Card>

              {laporanList.length === 0 ? (
                <Card>
                  <EmptyState
                    icon="ri-file-text-line"
                    title="Belum ada laporan tersedia"
                    text="Guru pendamping belum menerbitkan laporan perkembangan untuk periode saat ini."
                  />
                </Card>
              ) : (
                laporanList.map((lap) => (
                  <Card key={lap.id_laporan} padded>
                    <div className="ik-stack" style={{ gap: 'var(--ik-space-3)' }}>
                      <div className="ik-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontWeight: 700 }}>
                            Laporan {lap.jenis || 'perkembangan'} · {lap.periode}
                          </div>
                          <div className="ik-muted" style={{ fontSize: 'var(--ik-text-xs)' }}>
                            Dibuat {formatTanggal(lap.tgl_dibuat)}
                          </div>
                        </div>
                        <StatusBadge status={lap.status} />
                      </div>
                      {lap.catatan_data && (
                        <p style={{ margin: 0, fontSize: 'var(--ik-text-sm)', color: 'var(--ik-text-soft)' }}>
                          {lap.catatan_data}
                        </p>
                      )}
                      <div className="ik-row">
                        <Button
                          size="sm"
                          variant="secondary"
                          icon="ri-eye-line"
                          onClick={() => setDetailLaporan(lap)}
                        >
                          Lihat rincian
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          icon="ri-file-pdf-2-line"
                          loading={downloadingId === lap.id_laporan}
                          onClick={() => handleUnduh(lap)}
                        >
                          Unduh PDF
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
              {laporanMeta.last_page > 1 && (
                <div className="ik-row" style={{ justifyContent: 'space-between' }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon="ri-arrow-left-s-line"
                    disabled={laporanMeta.current_page <= 1}
                    onClick={() => setLaporanPage((p) => p - 1)}
                  >
                    Sebelumnya
                  </Button>
                  <span className="ik-muted" style={{ fontSize: 'var(--ik-text-xs)' }}>
                    Halaman {laporanMeta.current_page} dari {laporanMeta.last_page}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    iconRight="ri-arrow-right-s-line"
                    disabled={laporanMeta.current_page >= laporanMeta.last_page}
                    onClick={() => setLaporanPage((p) => p + 1)}
                  >
                    Berikutnya
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}

      <DetailLaporanSheet
        laporan={detailLaporan}
        onClose={() => setDetailLaporan(null)}
        onUnduhSuccess={(pesan) => setFeedback({ tone: 'success', text: pesan })}
      />
    </div>
  )
}
