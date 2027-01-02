import { useState } from 'react'
import { PageHeader, Segmented } from '../../../components/ui'
import TabKeterampilan from '../components/TabKeterampilan'
import TabLogAktivitas from '../components/TabLogAktivitas'
import TabMasterData from '../components/TabMasterData'
import TabPengguna from '../components/TabPengguna'
import TabRubrik from '../components/TabRubrik'
import TabSekolah from '../components/TabSekolah'

const TABS = [
  { value: 'pengguna', label: 'Pengguna' },
  { value: 'sekolah', label: 'Sekolah' },
  { value: 'master', label: 'Master data' },
  { value: 'keterampilan', label: 'Keterampilan' },
  { value: 'rubrik', label: 'Rubrik' },
  { value: 'log', label: 'Log aktivitas' },
]

export default function AdministrasiPage() {
  const [tab, setTab] = useState('pengguna')

  return (
    <div className="ik-stack">
      <PageHeader
        breadcrumbs={[{ label: 'Disnaker', to: '/dinas' }, { label: 'Administrasi' }]}
        title="Administrasi"
        description="Kelola akun pengguna, verifikasi sekolah, master data wilayah dan kebutuhan, keterampilan, rubrik asesmen, serta log aktivitas."
      />

      <div style={{ overflowX: 'auto' }}>
        <Segmented
          label="Bagian administrasi"
          options={TABS}
          value={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'pengguna' && <TabPengguna />}
      {tab === 'sekolah' && <TabSekolah />}
      {tab === 'master' && <TabMasterData />}
      {tab === 'keterampilan' && <TabKeterampilan />}
      {tab === 'rubrik' && <TabRubrik />}
      {tab === 'log' && <TabLogAktivitas />}
    </div>
  )
}
