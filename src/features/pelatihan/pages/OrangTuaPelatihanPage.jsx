import { useCallback, useEffect, useState } from 'react'
import {
  Card, CardBody, CardHeader, EmptyState, ErrorState, ListRow, PageHeader, SelectField, Skeleton,
} from '../../../components/ui'
import { daftarAbk, daftarJadwal, formatTanggal, pesanError } from '../api'
import DetailHasilPelatihanModal from '../components/DetailHasilPelatihanModal'

export default function OrangTuaPelatihanPage() {
  const [anak, setAnak] = useState(null)
  const [idAbk, setIdAbk] = useState('')
  const [jadwal, setJadwal] = useState(null)
  const [error, setError] = useState('')
  const [dipilih, setDipilih] = useState(null)

  const muatAnak = useCallback(async () => {
    setError('')
    try {
      const list = await daftarAbk()
      setAnak(list)
      setIdAbk(String(list[0]?.id_abk ?? ''))
    } catch (err) {
      setError(pesanError(err))
    }
  }, [])
  useEffect(() => { muatAnak() }, [muatAnak])

  const muat = useCallback(async () => {
    if (!idAbk) return
    setJadwal(null); setError('')
    try {
      const res = await daftarJadwal({ per_page: 100 })
      const semua = res.data.data.data
        .map(x => ({ ...x, milik: x.hasil?.find(h => String(h.id_abk) === idAbk) }))
        .filter(x => x.milik)
      setJadwal(semua)
    } catch (err) {
      setError(pesanError(err))
    }
  }, [idAbk])
  useEffect(() => { muat() }, [muat])

  return (
    <>
      <PageHeader title="Pelatihan" description="Jadwal dan hasil pelatihan anak." />
      <div className="ik-stack">
        {error && <ErrorState text={error} onRetry={anak ? muat : muatAnak} />}
        {!anak && !error && <Skeleton height={48} />}
        {anak?.length === 0 && <EmptyState title="Belum ada data anak" text="Hubungi guru pendamping di sekolah." />}
        {anak?.length > 0 && (
          <SelectField label="Anak" options={anak.map(a => ({ value: a.id_abk, label: a.nama }))}
            value={idAbk} onChange={e => setIdAbk(e.target.value)} />
        )}
        {idAbk && !jadwal && !error && <Skeleton height={160} />}
        {jadwal && (
          <Card>
            <CardHeader title="Jadwal dan hasil" subtitle="Klik pelatihan untuk melihat hasil yang tersedia." />
            <CardBody>
              {jadwal.length === 0 && <EmptyState title="Belum ada jadwal" text="Jadwal pelatihan anak akan tampil di sini." />}
              {jadwal.map(j => (
                <ListRow
                  key={j.id_jadwal}
                  icon="ri-calendar-line"
                  title={j.modul?.judul}
                  meta={formatTanggal(j.tanggal)}
                  onClick={() => setDipilih(j)}
                />
              ))}
            </CardBody>
          </Card>
        )}
      </div>

      {dipilih && <DetailHasilPelatihanModal jadwal={dipilih} onClose={() => setDipilih(null)} />}
    </>
  )
}
