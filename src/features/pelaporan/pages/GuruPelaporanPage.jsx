import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Button, Card, CardHeader, EmptyState, ErrorState, IconButton,
  ListRow, PageHeader, SelectField, Skeleton, StatusBadge,
} from '../../../components/ui'
import {
  ambilDaftarAbkDenganFallback, ambilDaftarLaporanAbk, ambilProgresAbk,
  ekstrakError, ekstrakPaginasi, formatTanggal, isAbortError, unduhPdfLaporan,
} from '../api'
import BuatLaporanSheet from '../components/BuatLaporanSheet'
import DetailLaporanSheet from '../components/DetailLaporanSheet'
import JadwalLaporanSheet from '../components/JadwalLaporanSheet'
import ProgressRingkasanCards from '../components/ProgressRingkasanCards'

export default function GuruPelaporanPage() {
  const [abkList, setAbkList] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [abkLoading, setAbkLoading] = useState(true)
  const [abkError, setAbkError] = useState('')

  const [progres, setProgres] = useState(null)
  const [laporanList, setLaporanList] = useState([])
  const [laporanMeta, setLaporanMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [laporanPage, setLaporanPage] = useState(1)
  const [dataLoading, setDataLoading] = useState(false)
  const [dataError, setDataError] = useState('')
  const [feedback, setFeedback] = useState(null)

  const [buatOpen, setBuatOpen] = useState(false)
  const [detailLaporan, setDetailLaporan] = useState(null)
  const [jadwalLaporan, setJadwalLaporan] = useState(null)
  const [downloadingId, setDownloadingId] = useState(null)

  const muatDaftarAbk = useCallback(async (signal) => {
    setAbkLoading(true)
    setAbkError('')
    try {
      const { items, isFallback } = await ambilDaftarAbkDenganFallback({ signal })
      if (signal?.aborted) return

      if (!isFallback) {
        setAbkList(items)
        if (items[0]) setSelectedId((prev) => prev || String(items[0].id_abk))
        return
      }

      // Dalam mode fallback seeder, verifikasi siswa yang benar-benar didampingi guru aktif.
      const cek = await Promise.allSettled(
        items.map((abk) => ambilProgresAbk(abk.id_abk, { signal }))
      )
      if (signal?.aborted) return

      const milikGuru = []
      let non404 = ''
      cek.forEach((hasil, idx) => {
        if (hasil.status === 'fulfilled') {
          milikGuru.push(items[idx])
        } else if (!isAbortError(hasil.reason)) {
          const info = ekstrakError(hasil.reason)
          if (info.status !== 404 && !non404) non404 = info.message
        }
      })

      if (milikGuru.length === 0 && non404) {
        setAbkError(non404)
      } else {
        const hasilList = milikGuru.length > 0 ? milikGuru : items
        setAbkList(hasilList)
        if (hasilList[0]) setSelectedId((prev) => prev || String(hasilList[0].id_abk))
      }
    } catch (err) {
      if (isAbortError(err)) return
      setAbkError(ekstrakError(err, 'Gagal memuat daftar siswa dampingan.').message)
    } finally {
      if (!signal?.aborted) setAbkLoading(false)
    }
  }, [])

  useEffect(() => {
    const ctrl = new AbortController()
    muatDaftarAbk(ctrl.signal)
    return () => ctrl.abort()
  }, [muatDaftarAbk])

  const muatDetailSiswa = useCallback(async (idAbk, pageNum, signal) => {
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
      setDataError(ekstrakError(err, 'Gagal memuat progres dan laporan siswa.').message)
    } finally {
      if (!signal?.aborted) setDataLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!selectedId) return
    const ctrl = new AbortController()
    muatDetailSiswa(selectedId, laporanPage, ctrl.signal)
    return () => ctrl.abort()
  }, [selectedId, laporanPage, muatDetailSiswa])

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

  const abkAktif = abkList.find((a) => String(a.id_abk) === String(selectedId)) || null

  return (
    <div className="ik-stack">
      <PageHeader
        breadcrumbs={[{ label: 'Guru', to: '/guru' }, { label: 'Laporan Perkembangan' }]}
        title="Laporan Perkembangan Siswa"
        description="Pantau capaian asesmen, pelatihan, dan portofolio siswa serta kelola laporan PDF dan jadwal kirim."
        actions={
          <Button
            icon="ri-file-add-line"
            disabled={!abkAktif}
            onClick={() => setBuatOpen(true)}
          >
            Buat laporan
          </Button>
        }
      />

      {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}

      <Card padded>
        {abkLoading ? (
          <Skeleton height={44} />
        ) : abkError ? (
          <ErrorState title="Daftar siswa gagal dimuat" text={abkError} onRetry={() => muatDaftarAbk()} />
        ) : (
          <SelectField
            label="Pilih siswa (ABK)"
            placeholder="Pilih siswa dampingan"
            options={abkList.map((a) => ({
              value: String(a.id_abk),
              label: `${a.nama}${a.nisn ? ` (${a.nisn})` : ''}`,
            }))}
            value={selectedId}
            onChange={(e) => { setSelectedId(e.target.value); setLaporanPage(1) }}
          />
        )}
      </Card>

      {selectedId && (
        dataLoading ? (
          <div className="ik-stack">
            <div className="ik-grid">
              {Array.from({ length: 4 }, (_, i) => (
                <Card key={i} padded>
                  <Skeleton height={54} />
                </Card>
              ))}
            </div>
            <Card padded>
              <Skeleton height={120} />
            </Card>
          </div>
        ) : dataError ? (
          <Card>
            <ErrorState
              title="Progres siswa gagal dimuat"
              text={dataError}
              onRetry={() => muatDetailSiswa(selectedId, laporanPage)}
            />
          </Card>
        ) : (
          <>
            <ProgressRingkasanCards progres={progres} />

            <Card>
              <CardHeader
                title="Laporan"
                subtitle={abkAktif ? `Daftar laporan perkembangan ${abkAktif.nama}` : undefined}
              />
              {laporanList.length === 0 ? (
                <EmptyState
                  icon="ri-file-text-line"
                  title="Belum ada laporan"
                  text="Buat laporan perkembangan pertama untuk siswa ini."
                  action={
                    <Button icon="ri-file-add-line" onClick={() => setBuatOpen(true)}>
                      Buat laporan
                    </Button>
                  }
                />
              ) : (
                laporanList.map((lap) => (
                  <ListRow
                    key={lap.id_laporan}
                    icon="ri-file-chart-line"
                    title={`Laporan ${lap.jenis || 'perkembangan'} · Periode ${lap.periode}`}
                    meta={`Dibuat ${formatTanggal(lap.tgl_dibuat)}${lap.jadwal?.length ? ` · ${lap.jadwal.length} jadwal kirim` : ''}`}
                    trail={
                      <div className="ik-row" style={{ gap: 'var(--ik-space-2)' }}>
                        <StatusBadge status={lap.status} />
                        <IconButton
                          icon="ri-eye-line"
                          label={`Lihat ringkasan laporan periode ${lap.periode}`}
                          onClick={() => setDetailLaporan(lap)}
                        />
                        <IconButton
                          icon="ri-calendar-event-line"
                          label={`Atur jadwal laporan periode ${lap.periode}`}
                          onClick={() => setJadwalLaporan(lap)}
                        />
                        <IconButton
                          icon="ri-file-pdf-2-line"
                          label={`Unduh PDF laporan periode ${lap.periode}`}
                          disabled={downloadingId === lap.id_laporan}
                          onClick={() => handleUnduh(lap)}
                        />
                      </div>
                    }
                  />
                ))
              )}
              {laporanMeta.last_page > 1 && (
                <div className="ik-pager">
                  <span>{laporanMeta.total} laporan · Halaman {laporanMeta.current_page} dari {laporanMeta.last_page}</span>
                  <div className="ik-row">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon="ri-arrow-left-s-line"
                      disabled={laporanMeta.current_page <= 1}
                      onClick={() => setLaporanPage((p) => p - 1)}
                    >
                      Sebelumnya
                    </Button>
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
                </div>
              )}
            </Card>
          </>
        )
      )}

      <BuatLaporanSheet
        open={buatOpen}
        abk={abkAktif}
        onClose={() => setBuatOpen(false)}
        onSuccess={(pesan) => {
          setFeedback({ tone: 'success', text: pesan })
          setBuatOpen(false)
          muatDetailSiswa(selectedId, laporanPage)
        }}
      />

      <DetailLaporanSheet
        laporan={detailLaporan}
        onClose={() => setDetailLaporan(null)}
        onUnduhSuccess={(pesan) => setFeedback({ tone: 'success', text: pesan })}
      />

      <JadwalLaporanSheet
        laporan={jadwalLaporan}
        onClose={() => setJadwalLaporan(null)}
        onChanged={() => muatDetailSiswa(selectedId, laporanPage)}
      />
    </div>
  )
}
