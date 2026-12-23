import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const LEVEL_COLOR = { belum: '#94a3b8', dasar: '#3b82f6', mahir: '#f59e0b', ahli: '#10b981' }
const LEVEL_LABEL = { belum: 'Belum', dasar: 'Dasar', mahir: 'Mahir', ahli: 'Ahli' }

export default function GuruDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats]   = useState(null)
  const [siswa, setSiswa]   = useState([])
  const [notif, setNotif]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/api/guru/dashboard'),
      api.get('/api/guru/siswa'),
      api.get('/api/guru/notifikasi'),
    ]).then(([s, sw, n]) => {
      setStats(s.data.data)
      setSiswa(sw.data.data || [])
      setNotif(n.data.data?.slice(0, 5) || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Selamat datang, {user?.name}</h1>
          <p className="page-subtitle">Ringkasan aktivitas kelas hari ini</p>
        </div>
        <Link to="/guru/pengajuan" className="btn btn-primary">
          <i className="ri-send-plane-line"></i> Ajukan ke Dinas
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-4" style={{marginBottom:'2rem'}}>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'#ede9fe'}}>
            <i className="ri-group-line" style={{color:'#7c3aed'}}></i>
          </div>
          <div className="stat-value">{stats?.total_siswa ?? 0}</div>
          <div className="stat-label">Total Siswa</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'#dbeafe'}}>
            <i className="ri-calendar-check-line" style={{color:'#2563eb'}}></i>
          </div>
          <div className="stat-value">{stats?.total_sesi ?? 0}</div>
          <div className="stat-label">Sesi Latihan</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'#fef3c7'}}>
            <i className="ri-time-line" style={{color:'#d97706'}}></i>
          </div>
          <div className="stat-value">{stats?.menunggu_validasi ?? 0}</div>
          <div className="stat-label">Menunggu Validasi</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'#d1fae5'}}>
            <i className="ri-send-plane-line" style={{color:'#059669'}}></i>
          </div>
          <div className="stat-value">{stats?.total_pengajuan ?? 0}</div>
          <div className="stat-label">Pengajuan ke Dinas</div>
        </div>
      </div>

      {/* Daftar Siswa dengan aksi cepat */}
      <div className="card" style={{marginBottom:'1.5rem'}}>
        <div className="card-header">
          <h3>Daftar Siswa Saya</h3>
          <Link to="/guru/siswa" className="card-link">Lihat semua</Link>
        </div>

        {siswa.length === 0 ? (
          <div className="empty-state">
            <i className="ri-group-line" style={{fontSize:'2.5rem', color:'var(--extra-light)'}}></i>
            <p>Belum ada siswa terdaftar</p>
          </div>
        ) : (
          <div className="guru-siswa-grid">
            {siswa.slice(0, 6).map(s => (
              <div key={s.id_siswa} className="guru-siswa-card">
                {/* Avatar + Info */}
                <div className="guru-siswa-top">
                  <div className="guru-siswa-avatar">{s.nama_lengkap?.charAt(0)}</div>
                  <div className="guru-siswa-info">
                    <div className="guru-siswa-nama">{s.nama_lengkap}</div>
                    <div className="guru-siswa-meta">{s.kategori_disabilitas || 'ABK'}</div>
                    <div className="guru-siswa-meta">{s.kelas}</div>
                  </div>
                  <span className={`badge badge-${s.status === 'aktif' ? 'success' : 'warning'}`}>
                    {s.status}
                  </span>
                </div>

                {/* Tombol aksi */}
                <div className="guru-siswa-actions">
                  <Link
                    to={`/guru/siswa/${s.id_siswa}`}
                    className="guru-action-btn primary"
                  >
                    <i className="ri-eye-line"></i> Detail
                  </Link>
                  <Link
                    to="/guru/validasi"
                    className="guru-action-btn warning"
                  >
                    <i className="ri-shield-check-line"></i> Validasi
                  </Link>
                  <Link
                    to="/guru/pengajuan"
                    className="guru-action-btn success"
                  >
                    <i className="ri-send-plane-line"></i> Ajukan
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom row: Aksi Cepat + Notifikasi */}
      <div className="grid grid-2">
        <div className="card">
          <div className="card-header"><h3>Aksi Cepat</h3></div>
          <div className="quick-actions">
            <Link to="/guru/siswa"     className="quick-action-btn"><i className="ri-group-line"></i><span>Daftar Siswa</span></Link>
            <Link to="/guru/validasi"  className="quick-action-btn"><i className="ri-shield-check-line"></i><span>Validasi Log</span></Link>
            <Link to="/guru/heatmap"   className="quick-action-btn"><i className="ri-fire-line"></i><span>Skill Heatmap</span></Link>
            <Link to="/guru/modul"     className="quick-action-btn"><i className="ri-book-open-line"></i><span>Modul Ajar</span></Link>
            <Link to="/guru/pengajuan" className="quick-action-btn"><i className="ri-send-plane-line"></i><span>Pengajuan</span></Link>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Notifikasi Terbaru</h3>
            <Link to="/guru/pengajuan" className="card-link">Lihat semua</Link>
          </div>
          {notif.length === 0 ? (
            <p className="empty-state">Tidak ada notifikasi baru</p>
          ) : (
            <div className="notif-list">
              {notif.map(n => (
                <div key={n.id_notif} className={`notif-item ${!n.is_read ? 'unread' : ''}`}>
                  <div className="notif-title">{n.judul}</div>
                  <div className="notif-pesan">{n.pesan}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
