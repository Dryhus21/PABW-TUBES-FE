import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const LEVEL_COLOR = { belum: '#94a3b8', dasar: '#3b82f6', mahir: '#f59e0b', ahli: '#10b981' }
const LEVEL_LABEL = { belum: 'Belum', dasar: 'Dasar', mahir: 'Mahir', ahli: 'Ahli' }

export default function OrangtuaDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/orangtua/dashboard').then(r => setStats(r.data.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="mobile-loading">
      <div className="mobile-spinner"></div>
      <p>Memuat data...</p>
    </div>
  )

  const anak = stats?.anak?.[0]

  return (
    <div className="mobile-page">
      {/* Greeting */}
      <div className="mobile-greeting">
        <div>
          <p className="mobile-greeting-sub">Halo,</p>
          <h2 className="mobile-greeting-name">{user?.name?.split(' ')[0]} 👋</h2>
        </div>
        <Link to="/orangtua/anak" className="mobile-avatar-btn">
          <div className="mobile-user-avatar">{user?.name?.charAt(0)}</div>
        </Link>
      </div>

      {/* Kartu Anak */}
      {anak && (
        <div className="mobile-anak-card">
          <div className="mobile-anak-card-left">
            <div className="mobile-anak-avatar">{anak.nama_lengkap?.charAt(0)}</div>
            <div>
              <div className="mobile-anak-name">{anak.nama_lengkap}</div>
              <div className="mobile-anak-meta">{anak.kategori_disabilitas}</div>
              <div className="mobile-anak-meta">{anak.kelas} • {anak.nama_sekolah}</div>
            </div>
          </div>
          <Link to="/orangtua/anak" className="mobile-anak-btn">
            <i className="ri-arrow-right-s-line"></i>
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="mobile-stats-row">
        <div className="mobile-stat-box">
          <div className="mobile-stat-val">{stats?.total_aktivitas ?? 0}</div>
          <div className="mobile-stat-lbl">Aktivitas</div>
        </div>
        <div className="mobile-stat-box">
          <div className="mobile-stat-val" style={{color:'var(--success)'}}>{stats?.kompetensi_tervalidasi ?? 0}</div>
          <div className="mobile-stat-lbl">Tervalidasi</div>
        </div>
        <div className="mobile-stat-box">
          <div className="mobile-stat-val" style={{color:'var(--primary-color)'}}>{stats?.total_anak ?? 0}</div>
          <div className="mobile-stat-lbl">Anak</div>
        </div>
      </div>

      {/* Menu Grid */}
      <h3 className="mobile-section-title">Menu</h3>
      <div className="mobile-menu-grid">
        {[
          { to:'/orangtua/aktivitas', icon:'ri-file-list-3-fill',  label:'Laporan Aktivitas',  color:'#7c3aed', bg:'#ede9fe' },
          { to:'/orangtua/jalur',     icon:'ri-route-fill',         label:'Jalur Kemandirian',  color:'#059669', bg:'#d1fae5' },
          { to:'/orangtua/modul',     icon:'ri-book-2-fill',        label:'Panduan Latihan',    color:'#d97706', bg:'#fef3c7' },
          { to:'/orangtua/anak',      icon:'ri-user-heart-fill',    label:'Profil Anak',        color:'#0891b2', bg:'#cffafe' },
          { to:'/orangtua/persetujuan', icon:'ri-shield-user-fill', label:'Persetujuan Data',   color:'#be185d', bg:'#fce7f3' },
          { to:'/orangtua/feed',      icon:'ri-notification-3-fill',label:'Feed Aktivitas',     color:'#2563eb', bg:'#dbeafe' },
          { to:'/orangtua/galeri',    icon:'ri-image-fill',         label:'Galeri Bukti',       color:'#7c3aed', bg:'#ede9fe' },
        ].map(m => (
          <Link key={m.to} to={m.to} className="mobile-menu-item">
            <div className="mobile-menu-icon" style={{background: m.bg}}>
              <i className={m.icon} style={{color: m.color}}></i>
            </div>
            <span>{m.label}</span>
          </Link>
        ))}
      </div>

      {/* Aktivitas Terbaru */}
      <div className="mobile-section-header">
        <h3 className="mobile-section-title" style={{marginBottom:0}}>Aktivitas Terbaru</h3>
        <Link to="/orangtua/aktivitas" className="mobile-see-all">Lihat semua</Link>
      </div>
      <div className="mobile-recent-list">
        {!stats?.anak?.length ? (
          <div className="mobile-empty">Belum ada aktivitas</div>
        ) : (
          <Link to="/orangtua/aktivitas" className="mobile-recent-item">
            <div className="mobile-recent-icon" style={{background:'#ede9fe'}}>
              <i className="ri-calendar-check-line" style={{color:'#7c3aed'}}></i>
            </div>
            <div className="mobile-recent-info">
              <div className="mobile-recent-title">Lihat semua aktivitas</div>
              <div className="mobile-recent-sub">Feed & galeri bukti perkembangan anak</div>
            </div>
            <i className="ri-arrow-right-s-line" style={{color:'var(--text-light)'}}></i>
          </Link>
        )}
      </div>
    </div>
  )
}
