import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const TAHAP_COLOR = { direkomendasikan:'#3b82f6', wawancara:'#f59e0b', penawaran:'#8b5cf6', diterima:'#10b981', ditolak:'#ef4444' }

export default function DinasDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [notif, setNotif] = useState([])
  const [laporan, setLaporan] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/api/dinas/dashboard'),
      api.get('/api/dinas/notifikasi'),
      api.get('/api/dinas/laporan'),
    ]).then(([s, n, l]) => {
      setStats(s.data.data)
      setNotif(n.data.data?.slice(0, 5) || [])
      setLaporan(l.data.data)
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
    { icon: 'ri-briefcase-line', label: 'Lowongan Buka', value: stats?.total_lowongan, color: '#7c3aed', bg: '#ede9fe' },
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
            <Link to="/dinas/sekolah"         className="quick-action-btn"><i className="ri-building-2-line"></i><span>Daftar Sekolah</span></Link>
            <Link to="/dinas/pengajuan"       className="quick-action-btn"><i className="ri-inbox-line"></i><span>Pengajuan</span></Link>
            <Link to="/dinas/penyaluran"      className="quick-action-btn"><i className="ri-hand-heart-line"></i><span>Penyaluran</span></Link>
            <Link to="/dinas/pipeline"        className="quick-action-btn"><i className="ri-flow-chart"></i><span>Pipeline</span></Link>
            <Link to="/dinas/mitra"           className="quick-action-btn"><i className="ri-building-line"></i><span>Mitra</span></Link>
            <Link to="/dinas/lowongan"        className="quick-action-btn"><i className="ri-briefcase-line"></i><span>Lowongan</span></Link>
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

      {/* Laporan & Riwayat Penyaluran */}
      <div className="card" style={{marginTop:'1.5rem'}}>
        <div className="card-header"><h3>Ringkasan Pipeline per Status</h3></div>
        {Object.keys(laporan?.pipeline_summary || {}).length === 0 ? (
          <p className="empty-state">Belum ada data pipeline</p>
        ) : (
          <div style={{display:'flex', gap:'1rem', flexWrap:'wrap'}}>
            {Object.entries(laporan.pipeline_summary || {}).map(([status, jumlah]) => (
              <div key={status} style={{textAlign:'center', padding:'1rem 1.5rem', background:'var(--bg-soft)', borderRadius:12, minWidth:120}}>
                <div style={{fontSize:'1.75rem', fontWeight:700, color: TAHAP_COLOR[status] || 'var(--primary-color)'}}>{jumlah}</div>
                <div style={{fontSize:'0.85rem', color:'var(--text-light)', marginTop:'0.25rem'}}>{status}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card" style={{marginTop:'1.5rem'}}>
        <div className="card-header"><h3>Detail Riwayat Pipeline</h3></div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr><th>Siswa</th><th>Disabilitas</th><th>Perusahaan</th><th>Posisi</th><th>Match</th><th>Status</th></tr>
            </thead>
            <tbody>
              {!laporan?.pipeline_detail?.length ? (
                <tr><td colSpan={6} style={{textAlign:'center', padding:'2rem', color:'var(--text-light)'}}>Belum ada data</td></tr>
              ) : (
                laporan.pipeline_detail.map(p => (
                  <tr key={p.id_pipeline}>
                    <td>{p.nama_siswa}</td>
                    <td><span className="badge badge-info">{p.kategori_disabilitas || '-'}</span></td>
                    <td>{p.nama_perusahaan || '-'}</td>
                    <td>{p.judul_posisi || '-'}</td>
                    <td>{p.persentase_match ? `${p.persentase_match}%` : '-'}</td>
                    <td>
                      <span className="badge" style={{background: TAHAP_COLOR[p.status_tahap], color:'white'}}>
                        {p.status_tahap}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
