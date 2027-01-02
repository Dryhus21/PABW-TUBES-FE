import { useEffect, useState } from 'react'
import {
  Alert, Badge, Button, DetailList, Modal, Skeleton, StatusBadge,
} from '../../../components/ui'
import {
  ambilDetailPersetujuan, cabutPersetujuan, ekstrakError, formatPeriode,
  formatTanggal, isAbortError, JENIS_DATA_OPSI, JENIS_DATA_RINGKAS,
  parseJenisData, PIHAK_MELIHAT_LABEL, setujuiPersetujuan, tolakPersetujuan,
} from '../api'

export default function DetailPermintaanSheet({ item, onClose, onSuccess }) {
  const [detail, setDetail] = useState(item)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [selectedJenis, setSelectedJenis] = useState([])
  const [jenisError, setJenisError] = useState('')

  const [konfirmasi, setKonfirmasi] = useState(null) // 'setujui' | 'tolak' | 'cabut'
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    if (!item) {
      setDetail(null)
      return
    }
    setDetail(item)
    setLoadError('')
    setJenisError('')
    setActionError('')
    setKonfirmasi(null)
    setSelectedJenis(parseJenisData(item.daftar_jenis_data || item.jenis_data))

    const ctrl = new AbortController()
    setLoading(true)
    ambilDetailPersetujuan(item.id_persetujuan, { signal: ctrl.signal })
      .then((res) => {
        const data = res?.data?.data
        if (data) {
          setDetail(data)
          setSelectedJenis(parseJenisData(data.daftar_jenis_data || data.jenis_data))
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

  const toggleJenis = (kode) => {
    setJenisError('')
    setSelectedJenis((prev) =>
      prev.includes(kode) ? prev.filter((itemKode) => itemKode !== kode) : [...prev, kode]
    )
  }

  const bukaKonfirmasi = (aksi) => {
    if (aksi === 'setujui' && selectedJenis.length === 0) {
      setJenisError('Pilih minimal satu jenis data untuk disetujui.')
      return
    }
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
        res = await setujuiPersetujuan(detail.id_persetujuan, selectedJenis)
      } else if (konfirmasi === 'tolak') {
        res = await tolakPersetujuan(detail.id_persetujuan)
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
        <div className="ik-row" style={{ width: '100%', justifyContent: 'space-between' }}>
          <Button variant="danger" icon="ri-close-line" onClick={() => bukaKonfirmasi('tolak')}>
            Tolak
          </Button>
          <Button icon="ri-check-line" onClick={() => bukaKonfirmasi('setujui')}>
            Setujui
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
                  Akun Anda harus diaktifkan dan diverifikasi terlebih dahulu sebelum dapat menyetujui atau menolak permintaan ini.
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

                {status === 'menunggu_persetujuan' ? (
                  <>
                    <div className="ik-muted" style={{ fontSize: 'var(--ik-text-xs)' }}>
                      Hilangkan centang pada data yang tidak ingin Anda bagikan (persetujuan sebagian).
                    </div>
                    <div className="ik-stack" style={{ gap: 'var(--ik-space-2)' }}>
                      {daftarDiminta.map((kode) => {
                        const opsi = JENIS_DATA_OPSI.find((o) => o.value === kode)
                        const checked = selectedJenis.includes(kode)
                        return (
                          <label
                            key={kode}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 'var(--ik-space-3)',
                              padding: 'var(--ik-space-3)',
                              borderRadius: 'var(--ik-radius-md)',
                              border: '1px solid var(--ik-border)',
                              background: 'var(--ik-surface-muted)',
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleJenis(kode)}
                              style={{ width: 18, height: 18, accentColor: 'var(--ik-primary-600)' }}
                            />
                            <span style={{ fontSize: 'var(--ik-text-sm)', fontWeight: 500 }}>
                              {opsi?.label || JENIS_DATA_RINGKAS[kode] || kode}
                            </span>
                          </label>
                        )
                      })}
                    </div>
                    {jenisError && (
                      <div className="ik-field__hint" style={{ color: 'var(--ik-danger)' }} role="alert">
                        {jenisError}
                      </div>
                    )}
                  </>
                ) : (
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
                )}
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
            : konfirmasi === 'tolak'
              ? 'Tolak permintaan persetujuan?'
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
                ? 'Ya, setujui'
                : konfirmasi === 'tolak'
                  ? 'Ya, tolak'
                  : 'Ya, cabut persetujuan'}
            </Button>
          </>
        }
      >
        <div className="ik-stack">
          {actionError && <Alert tone="danger">{actionError}</Alert>}
          {konfirmasi === 'setujui' && (
            <p style={{ margin: 0 }}>
              Anda akan mengizinkan Guru pendamping dan Disnaker melihat data{' '}
              <b>{selectedJenis.map((k) => JENIS_DATA_RINGKAS[k] || k).join(', ')}</b> milik{' '}
              <b>{detail?.abk?.nama}</b> selama periode{' '}
              <b>{formatPeriode(detail?.periode_mulai, detail?.periode_selesai)}</b>.
            </p>
          )}
          {konfirmasi === 'tolak' && (
            <p style={{ margin: 0 }}>
              Permintaan pemrosesan data untuk <b>{detail?.abk?.nama}</b> akan ditolak dan ditandai kedaluwarsa. Guru dan Disnaker tidak akan memperoleh akses.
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
