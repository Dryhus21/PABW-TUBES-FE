import { PageHeader } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import LatihanRumahTab from '../components/LatihanRumahTab'

export default function PanduanLatihanPage() {
  const { user } = useAuth()

  return (
    <div className="ik-stack">
      <PageHeader
        title="Panduan Latihan"
        description="Kirim panduan latihan di rumah kepada orang tua dan pantau catatan latihan siswa."
      />
      <LatihanRumahTab user={user} />
    </div>
  )
}
