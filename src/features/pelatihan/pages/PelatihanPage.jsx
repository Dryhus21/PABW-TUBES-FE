import { useState } from 'react'
import { Card, EmptyState, PageHeader, Segmented } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import ModulTab from '../components/ModulTab'

export default function PelatihanPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState('modul')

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
        {tab === 'modul'
          ? <ModulTab user={user} />
          : <Card padded><EmptyState title="Belum tersedia" text="Tab ini dikerjakan di tahap berikutnya." /></Card>}
      </div>
    </>
  )
}
