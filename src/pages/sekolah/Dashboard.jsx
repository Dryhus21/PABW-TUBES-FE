import { useEffect, useState } from 'react'
import api from '../../services/api'
import StatCard from '../../components/StatCard'

export default function SekolahDashboard() {
  const [stats, setStats] = useState(null)
  useEffect(() => { api.get('/api/sekolah/dashboard').then(r => setStats(r.data.data)).catch(() => {}) }, [])
  if (!stats) return <div className="loading">Memuat...</div>

  return (
    <div>
      <h1 className="page-title">Dashboard Sekolah</h1>
      <p className="page-subtitle">Ringkasan peserta dan pelatihan</p>
      <div className="grid grid-3">
        <StatCard icon="ri-user-line" label="Total Peserta" value={stats.total_peserta} />
        <StatCard icon="ri-file-list-line" label="Pendaftaran Pelatihan" value={stats.total_pendaftaran} color="var(--accent)" />
        <StatCard icon="ri-time-line" label="Pendaftaran Pending" value={stats.pending_pendaftaran} color="var(--danger)" />
      </div>
    </div>
  )
}
