import { useEffect, useState } from 'react'
import {
  Alert, Badge, Button, DetailList, Modal, Skeleton, StatusBadge,
} from '../../../components/ui'
import {
  ambilDetailPersetujuan, cabutPersetujuan, ekstrakError, formatPeriode,
  formatTanggal, isAbortError, JENIS_DATA_RINGKAS,
  parseJenisData, PIHAK_MELIHAT_LABEL, setujuiPersetujuan,
} from '../api'

export default function DetailPermintaanSheet({ item, onClose, onSuccess }) {
  const [detail, setDetail] = useState(item)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')

  const [konfirmasi, setKonfirmasi] = useState(null) // 'setujui' | 'cabut'
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    if (!item) {
      setDetail(null)
      return
    }
    setDetail(item)
    setLoadError('')
    setActionError('')
    setKonfirmasi(null)

    const ctrl = new AbortController()
    setLoading(true)
    ambilDetailPersetujuan(item.id_persetujuan, { signal: ctrl.signal })
      .then((res) => {
        const data = res?.data?.data
        if (data) {
          setDetail(data)
        }
      })
      .catch((err) => {
        if (isAbortError(err)) return
        setLoadError(ekstrakError(err, 'Gagal memuat rincian permintaan persetujuan.').message)
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false)
      })

    return () => ctrl.abort()
  }, [item])

  const daftarDiminta = parseJenisData(detail?.daftar_jenis_data || detail?.jenis_data)
  const daftarDiizinkan = parseJenisData(detail?.jenis_data_diizinkan)
  const pihakMelihat = (detail?.pihak_yang_melihat || ['guru', 'dinas'])
    .map((r) => PIHAK_MELIHAT_LABEL[r] || r)
    .join(', ')

  const bukaKonfirmasi = (aksi) => {
    setActionError('')
    setKonfirmasi(aksi)
  }

  const eksekusiAksi = async () => {
    if (!detail || !konfirmasi) return
    setSaving(true)
    setActionError('')
    try {
      let res
      if (konfirmasi === 'setujui') {
        res = await setujuiPersetujuan(detail.id_persetujuan)
      } else {
        res = await cabutPersetujuan(detail.id_persetujuan)
      }
      const terbaru = res?.data?.data
      setKonfirmasi(null)
      onSuccess?.(res?.data?.message || 'Keputusan persetujuan berhasil disimpan.', terbaru)
    } catch (err) {
      setActionError(ekstrakError(err, 'Gagal memproses keputusan persetujuan.').message)
    } finally {
      setSaving(false)
    }
  }

  const status = detail?.status
  const renderFooter = () => {
    if (!detail) return null
    if (status === 'menunggu_persetujuan') {
      return (
        <div className="ik-row" style={{ width: '100%', justifyContent: 'flex-end' }}>
          <Button icon="ri-check-line" onClick={() => bukaKonfirmasi('setujui')}>
            Setujui semua data
          </Button>
        </div>
      )
    }
    if (status === 'disetujui') {
      return (
        <div className="ik-row" style={{ width: '100%', justifyContent: 'space-between' }}>
          <Button variant="ghost" onClick={onClose}>
            Tutup
          </Button>
          <Button variant="danger" icon="ri-shield-cross-line" onClick={() => bukaKonfirmasi('cabut')}>
            Cabut persetujuan
          </Button>
        </div>
      )
    }
    return (
      <Button variant="ghost" onClick={onClose}>
        Tutup
      </Button>
    )
  }

  return (
    <>
      <Modal
        open={!!item}
        size="lg"
        onClose={() => !saving && onClose?.()}
        title={detail?.abk?.nama || 'Rincian persetujuan'}
        subtitle={detail?.abk?.sekolah?.nama_sekolah || 'Permintaan pemrosesan data anak'}
        footer={renderFooter()}
      >
        {loading && !detail ? (
          <div className="ik-stack">
            <Skeleton height={24} width="45%" />
            <Skeleton height={16} />
            <Skeleton height={16} />
            <Skeleton height={60} />
          </div>
        ) : (
          detail && (
            <div className="ik-stack">
              {loadError && <Alert tone="danger">{loadError}</Alert>}

              <StatusBadge status={detail.status} />

              {detail.status === 'perlu_verifikasi_akun' && (
                <Alert tone="info" title="Akun perlu verifikasi">
                  Akun Anda harus diaktifkan dan diverifikasi terlebih dahulu sebelum dapat menyetujui permintaan ini.
                </Alert>
              )}

              <DetailList
                items={[
                  { label: 'Nama anak', value: detail.abk?.nama || '-' },
                  { label: 'Sekolah', value: detail.abk?.sekolah?.nama_sekolah || '-' },
                  { label: 'Guru pendamping', value: detail.abk?.guru?.nama || '-' },
                  { label: 'Tujuan pemrosesan', value: detail.tujuan_pemrosesan || '-' },
                  { label: 'Pihak yang melihat', value: pihakMelihat },
                  { label: 'Periode berlaku', value: formatPeriode(detail.periode_mulai, detail.periode_selesai) },
                  ...(detail.waktu_persetujuan
                    ? [{ label: 'Waktu keputusan', value: formatTanggal(detail.waktu_persetujuan) }]
                    : []),
                ]}
              />

              <div className="ik-stack" style={{ gap: 'var(--ik-space-2)' }}>
                <div style={{ fontWeight: 700, fontSize: 'var(--ik-text-sm)' }}>
                  Jenis data yang diminta
                </div>

                <div className="ik-row">
                  {daftarDiminta.map((kode) => {
                    const diizinkan = status === 'disetujui' && daftarDiizinkan.includes(kode)
                    const label = JENIS_DATA_RINGKAS[kode] || kode
                    return (
                      <Badge key={kode} tone={diizinkan ? 'success' : 'neutral'} plain>
                        {diizinkan ? `${label}: Diizinkan` : label}
                      </Badge>
                    )
                  })}
                </div>
              </div>
            </div>
          )
        )}
      </Modal>

      <Modal
        open={!!konfirmasi}
        onClose={() => !saving && setKonfirmasi(null)}
        title={
          konfirmasi === 'setujui'
            ? 'Setujui permintaan data ini?'
            : 'Cabut persetujuan data?'
        }
        footer={
          <>
            <Button variant="ghost" disabled={saving} onClick={() => setKonfirmasi(null)}>
              Batal
            </Button>
            <Button
              variant={konfirmasi === 'setujui' ? 'primary' : 'danger'}
              loading={saving}
              onClick={eksekusiAksi}
            >
              {konfirmasi === 'setujui'
                ? 'Ya, setujui semua'
                : 'Ya, cabut persetujuan'}
            </Button>
          </>
        }
      >
        <div className="ik-stack">
          {actionError && <Alert tone="danger">{actionError}</Alert>}
          {konfirmasi === 'setujui' && (
            <p style={{ margin: 0 }}>
              Anda akan mengizinkan Guru pendamping dan Disnaker melihat seluruh data{' '}
              <b>{daftarDiminta.map((k) => JENIS_DATA_RINGKAS[k] || k).join(', ')}</b> milik{' '}
              <b>{detail?.abk?.nama}</b> selama periode{' '}
              <b>{formatPeriode(detail?.periode_mulai, detail?.periode_selesai)}</b>.
            </p>
          )}
          {konfirmasi === 'cabut' && (
            <Alert tone="warning" title="Dampak pencabutan">
              Jika dicabut, seluruh izin akses Guru dan Disnaker terhadap data <b>{detail?.abk?.nama}</b> dari persetujuan ini akan langsung dinonaktifkan dan tidak dapat digunakan untuk pelaporan maupun penyaluran.
            </Alert>
          )}
        </div>
      </Modal>
    </>
  )
}
