import { useSearchParams } from 'react-router-dom'
import { EmptyState, PageHeader, Segmented } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import ModulTab from '../components/ModulTab'
import JadwalTab from '../components/JadwalTab'
import TnaTab from '../components/TnaTab'
import LatihanRumahTab from '../components/LatihanRumahTab'

export default function PelatihanPage() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? 'modul'
  const setTab = v => setParams({ tab: v }, { replace: true })

  // Tampilan orang tua dibuat di tahap terakhir.
  if (user?.role === 'orang_tua') {
    return <EmptyState title="Halaman sedang disiapkan" text="Jadwal dan hasil pelatihan anak akan tampil di sini." />
  }

  const tabs = [
    { value: 'modul', label: 'Modul' },
    { value: 'jadwal', label: 'Jadwal' },
    user?.role === 'dinas' ? { value: 'tna', label: 'Kebutuhan TNA' } : { value: 'latihan', label: 'Latihan di rumah' },
  ]

  return (
    <>
      <PageHeader title="Pelatihan" description="Kelola modul, jadwal, dan hasil pelatihan." />
      <div className="ik-stack">
        <Segmented label="Bagian pelatihan" options={tabs} value={tab} onChange={setTab} />
        {tab === 'modul' && <ModulTab user={user} />}
        {tab === 'jadwal' && <JadwalTab user={user} />}
        {tab === 'tna' && user?.role === 'dinas' && <TnaTab />}
        {tab === 'latihan' && user?.role === 'guru' && <LatihanRumahTab user={user} />}
      </div>
    </>
  )
}
