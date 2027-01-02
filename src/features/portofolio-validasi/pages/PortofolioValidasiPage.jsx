import { useCallback, useEffect, useState } from 'react'
import { Card, EmptyState, ErrorState, PageHeader, SelectField, Skeleton } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import { ambilPortofolio, daftarAbk, pesanError } from '../api'
import KartuPortofolio from '../components/KartuPortofolio'
import KartuBukti from '../components/KartuBukti'

export default function PortofolioValidasiPage() {
  const { user } = useAuth()
  // Tampilan Disnaker dan orang tua dibuat di tahap berikutnya.
  if (user?.role !== 'guru') {
    return <EmptyState title="Halaman sedang disiapkan" text="Halaman ini dikerjakan di tahap berikutnya." />
  }
  return <HalamanGuru />
}

function HalamanGuru() {
  const [abk, setAbk] = useState([])
  const [idAbk, setIdAbk] = useState('')
  const [portofolio, setPortofolio] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => { daftarAbk().then(setAbk).catch(err => setError(pesanError(err))) }, [])

  const muat = useCallback(() => {
    setPortofolio(null); setError('')
    if (!idAbk) return
    ambilPortofolio(idAbk).then(res => setPortofolio(res.data.data)).catch(err => setError(pesanError(err)))
  }, [idAbk])
  useEffect(muat, [muat])

  return (
    <>
      <PageHeader title="Portofolio dan validasi" description="Kelola bukti kompetensi siswa dan ajukan validasinya." />
      <div className="ik-stack">
        <Card padded>
          <SelectField label="Siswa" placeholder="Pilih siswa" options={abk.map(a => ({ value: a.id_abk, label: a.nama }))}
            value={idAbk} onChange={e => setIdAbk(e.target.value)} />
        </Card>
        {error && <ErrorState text={error} onRetry={idAbk ? muat : undefined} />}
        {!idAbk && !error && <EmptyState title="Pilih siswa" text="Portofolio tampil setelah siswa dipilih." />}
        {idAbk && !portofolio && !error && <Skeleton height={200} />}
        {portofolio && (
          <>
            <KartuPortofolio data={portofolio} />
            <KartuBukti key={idAbk} idAbk={idAbk} riwayat={portofolio.riwayat_pelatihan} />
          </>
        )}
      </div>
    </>
  )
}
