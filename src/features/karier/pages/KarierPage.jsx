import { useState } from 'react'
import { PageHeader, Segmented } from '../ui'
import MitraTab from '../components/MitraTab'
import LowonganTab from '../components/LowonganTab'

const TAB_OPSI = [
  { value: 'mitra', label: 'Mitra industri' },
  { value: 'lowongan', label: 'Lowongan' },
]

export default function KarierPage() {
  const [tab, setTab] = useState('mitra')

  return (
    <div className="ik-stack">
      <PageHeader
        breadcrumbs={[{ label: 'Karier' }]}
        title="Karier"
        description="Kelola mitra industri, lowongan kerja, kriteria matching, kandidat, dan shortlist."
      />
      <Segmented label="Bagian Karier" options={TAB_OPSI} value={tab} onChange={setTab} />
      {tab === 'mitra' ? <MitraTab /> : <LowonganTab />}
    </div>
  )
}
