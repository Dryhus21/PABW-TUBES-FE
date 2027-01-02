import { useCallback, useEffect, useState } from 'react'
import {
  Badge, Button, Card, CardBody, CardHeader, EmptyState, ErrorState, ListRow, PageHeader,
  SelectField, Skeleton, StatusBadge,
} from '../../../components/ui'
import { daftarAbk, daftarJadwal, daftarModulOrtu, formatTanggal, pesanError } from '../api'
import CatatanLatihanModal from '../components/CatatanLatihanModal'

const KEHADIRAN = { hadir: 'Hadir', izin: 'Izin', tidak_hadir: 'Tidak hadir' }

export default function OrangTuaPelatihanPage() {
  const [anak, setAnak] = useState(null)
  const [idAbk, setIdAbk] = useState('')
  const [data, setData] = useState(null) // { jadwal, panduan }
  const [error, setError] = useState('')
  const [dipilih, setDipilih] = useState(null)

  const muatAnak = useCallback(async () => {
    setError('')
    try {
      // Selama memakai data cadangan, saring hanya ABK yang boleh diakses orang tua ini.
      const semua = await daftarAbk()
      const cek = await Promise.allSettled(semua.map(a => daftarModulOrtu(a.id_abk)))
      const milik = semua.filter((_, i) => cek[i].status === 'fulfilled')
      const gagal = cek.find(c => c.status === 'rejected' && c.reason.response?.status !== 404)
      if (gagal) throw gagal.reason
      setAnak(milik)
      setIdAbk(String(milik[0]?.id_abk ?? ''))
    } catch (err) {
      setError(pesanError(err))
    }
  }, [])
  useEffect(() => { muatAnak() }, [muatAnak])

  const muat = useCallback(async () => {
    if (!idAbk) return
    setData(null); setError('')
    try {
      const [j, p] = await Promise.all([daftarJadwal({ per_page: 100 }), daftarModulOrtu(idAbk)])
      const jadwal = j.data.data.data
        .map(x => ({ ...x, milik: x.hasil?.find(h => String(h.id_abk) === idAbk) }))
        .filter(x => x.milik)
      setData({ jadwal, panduan: p.data.data })
    } catch (err) {
      setError(pesanError(err))
    }
  }, [idAbk])
  useEffect(() => { muat() }, [muat])

  const aktif = data?.panduan.filter(p => p.status === 'aktif') ?? []

  return (
    <>
      <PageHeader title="Pelatihan" description="Jadwal, hasil, dan latihan di rumah." />
      <div className="ik-stack">
        {error && <ErrorState text={error} onRetry={anak ? muat : muatAnak} />}
        {!anak && !error && <Skeleton height={48} />}
        {anak?.length === 0 && <EmptyState title="Belum ada data anak" text="Hubungi guru pendamping di sekolah." />}
        {anak?.length > 0 && (
          <SelectField label="Anak" options={anak.map(a => ({ value: a.id_abk, label: a.nama }))}
            value={idAbk} onChange={e => setIdAbk(e.target.value)} />
        )}
        {idAbk && !data && !error && <Skeleton height={160} />}
        {data && (
          <>
            <Card>
              <CardHeader title="Jadwal dan hasil" />
              <CardBody>
                {data.jadwal.length === 0 && <EmptyState title="Belum ada jadwal" text="Jadwal pelatihan anak akan tampil di sini." />}
                {data.jadwal.map(j => {
                  const h = j.milik
                  const final = h.status === 'final'
                  return (
                    <ListRow key={j.id_jadwal} icon="ri-calendar-line" title={j.modul?.judul}
                      meta={<>
                        {formatTanggal(j.tanggal)} · {j.lokasi}
                        {final && <><br />Kehadiran: {KEHADIRAN[h.kehadiran] ?? '-'} · Nilai: {h.nilai_praktik ?? '-'}</>}
                      </>}
                      trail={final ? <Badge tone="success">Hasil tersedia</Badge> : <StatusBadge status={j.status} />} />
                  )
                })}
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Latihan di rumah" subtitle="Panduan yang sedang aktif." />
              <CardBody>
                {aktif.length === 0 && <EmptyState title="Belum ada panduan aktif" text="Panduan dari guru akan tampil di sini." />}
                {aktif.map(p => (
                  <ListRow key={p.id_modul_ortu} title={p.judul}
                    meta={`Tenggat: ${formatTanggal(p.deadline)} · ${p.jumlah_log} catatan`}
                    trail={<Button size="sm" icon="ri-edit-line" onClick={() => setDipilih(p)}>Tulis catatan</Button>} />
                ))}
              </CardBody>
            </Card>
          </>
        )}
      </div>

      {dipilih && <CatatanLatihanModal panduan={dipilih} onClose={() => setDipilih(null)} onTersimpan={muat} />}
    </>
  )
}
