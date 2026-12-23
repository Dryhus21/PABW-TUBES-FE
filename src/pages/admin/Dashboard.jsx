import { useEffect, useState } from 'react'
import api from '../../services/api'
import StatCard from '../../components/StatCard'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/api/admin/dashboard').then(r => setStats(r.data.data)).catch(() => {})
  }, [])

  if (!stats) return <div className="loading">Memuat dashboard...</div>

  return (
    <div>
      <h1 className="page-title">Dashboard Admin</h1>
      <p className="page-subtitle">Ringkasan sistem InkluSkill</p>

      <div className="grid grid-4" style={{marginBottom:24}}>
        <StatCard icon="ri-building-line" label="Sekolah" value={stats.total_sekolah} />
        <StatCard icon="ri-government-line" label="Dinas/BLK" value={stats.total_dinas} color="var(--accent)" />
        <StatCard icon="ri-parent-line" label="Orang Tua" value={stats.total_orangtua} color="var(--success)" />
        <StatCard icon="ri-user-line" label="Guru SLB" value={stats.total_guru} color="#8b5cf6" />
      </div>
      <div className="grid grid-4">
        <StatCard icon="ri-team-line" label="Peserta ABK" value={stats.total_peserta} />
        <StatCard icon="ri-book-open-line" label="Pelatihan" value={stats.total_pelatihan} color="var(--accent)" />
        <StatCard icon="ri-briefcase-line" label="Lowongan" value={stats.total_lowongan} color="var(--success)" />
        <StatCard icon="ri-time-line" label="Menunggu Validasi" value={stats.pending_sekolah + stats.pending_dinas} color="var(--danger)" />
      </div>
    </div>
  )
}
