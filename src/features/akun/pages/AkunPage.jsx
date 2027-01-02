import { useSearchParams } from 'react-router-dom'
import { PageHeader, Segmented } from '../../../components/ui'
import TabNotifikasi from '../components/TabNotifikasi'
import TabProfil from '../components/TabProfil'
import TabSandi from '../components/TabSandi'

const TAB = [
  { value: 'profil', label: 'Profil' },
  { value: 'sandi', label: 'Kata sandi' },
  { value: 'notifikasi', label: 'Notifikasi' },
]

export default function AkunPage() {
  // Tab bisa dibuka langsung lewat ?tab=notifikasi.
  const [params, setParams] = useSearchParams()
  const tab = TAB.some((t) => t.value === params.get('tab')) ? params.get('tab') : 'profil'

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', display: 'grid', gap: 16 }}>
      <PageHeader title="Akun saya" description="Kelola profil, kata sandi, dan notifikasi." />
      <Segmented label="Bagian akun" options={TAB} value={tab} onChange={(v) => setParams({ tab: v })} block />
      {tab === 'profil' && <TabProfil />}
      {tab === 'sandi' && <TabSandi />}
      {tab === 'notifikasi' && <TabNotifikasi />}
    </div>
  )
}
