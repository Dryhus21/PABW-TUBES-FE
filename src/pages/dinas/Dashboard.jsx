import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function DinasDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [notif, setNotif] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/api/dinas/dashboard'),
      api.get('/api/dinas/notifikasi'),
    ]).then(([s, n]) => {
      setStats(s.data.data)
      setNotif(n.data.data?.slice(0, 5) || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">Memuat...</div>

  const cards = [
    { icon: 'ri-group-line',       label: 'Total ABK',             value: stats?.total_siswa,       color: '#7c3aed', bg: '#ede9fe' },
    { icon: 'ri-school-line',      label: 'Sekolah Terverifikasi', value: stats?.total_sekolah,     color: '#2563eb', bg: '#dbeafe' },
    { icon: 'ri-building-line',    label: 'Mitra Aktif',           value: stats?.total_mitra,       color: '#059669', bg: '#d1fae5' },
    { icon: 'ri-inbox-line',       label: 'Pengajuan Baru',        value: stats?.pengajuan_baru,    color: '#d97706', bg: '#fef3c7' },
    { icon: 'ri-flow-chart',       label: 'Pipeline Proses',       value: stats?.pipeline_proses,   color: '#0891b2', bg: '#cffafe' },
    { icon: 'ri-check-double-line',label: 'ABK Diterima',          value: stats?.pipeline_diterima, color: '#16a34a', bg: '#dcfce7' },
    { icon: 'ri-shield-user-line', label: 'Persetujuan Menunggu',  value: stats?.persetujuan_menunggu, color: '#7c3aed', bg: '#ede9fe' },
    { icon: 'ri-shield-check-line',label: 'Validasi Profil Menunggu', value: stats?.validasi_menunggu, color: '#d97706', bg: '#fef3c7' },
  ]

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Dinas</h1>
          <p className="page-subtitle">Selamat datang, {user?.name} &bull; {user?.unit_kerja || 'Dinas Pendidikan'}</p>
        </div>
        <Link to="/dinas/pengajuan" className="btn btn-primary">
          <i className="ri-inbox-line"></i> Pengajuan Masuk
          {stats?.pengajuan_baru > 0 && <span className="badge-count">{stats.pengajuan_baru}</span>}
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-3" style={{marginBottom: '2rem'}}>
        {cards.map(c => (
          <div key={c.label} className="stat-card">
            <div className="stat-icon" style={{background: c.bg}}>
              <i className={c.icon} style={{color: c.color}}></i>
            </div>
            <div className="stat-value">{c.value ?? 0}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Aksi Cepat + Notifikasi */}
      <div className="grid grid-2">
        <div className="card">
          <div className="card-header"><h3>Aksi Cepat</h3></div>
          <div className="quick-actions">
            <Link to="/dinas/siswa"           className="quick-action-btn"><i className="ri-group-line"></i><span>Database ABK</span></Link>
            <Link to="/dinas/validasi-profil" className="quick-action-btn"><i className="ri-shield-check-line"></i><span>Validasi Profil</span></Link>
            <Link to="/dinas/pengajuan"       className="quick-action-btn"><i className="ri-inbox-line"></i><span>Pengajuan</span></Link>
            <Link to="/dinas/penyaluran"      className="quick-action-btn"><i className="ri-hand-heart-line"></i><span>Penyaluran</span></Link>
            <Link to="/dinas/pipeline"        className="quick-action-btn"><i className="ri-flow-chart"></i><span>Pipeline</span></Link>
            <Link to="/dinas/mitra"           className="quick-action-btn"><i className="ri-building-line"></i><span>Mitra</span></Link>
            <Link to="/dinas/lowongan"        className="quick-action-btn"><i className="ri-briefcase-line"></i><span>Lowongan</span></Link>
            <Link to="/dinas/program"         className="quick-action-btn"><i className="ri-book-open-line"></i><span>Publikasi Program</span></Link>
            <Link to="/dinas/master"          className="quick-action-btn"><i className="ri-settings-3-line"></i><span>Master Data</span></Link>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Notifikasi Terbaru</h3>
            <button className="card-link" onClick={() => api.post('/api/dinas/notifikasi', {id_notif: 'all'})}>
              Tandai semua dibaca
            </button>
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
