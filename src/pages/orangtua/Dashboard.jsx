import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const LEVEL_COLOR = { belum: '#94a3b8', dasar: '#3b82f6', mahir: '#f59e0b', ahli: '#10b981' }
const LEVEL_LABEL = { belum: 'Belum', dasar: 'Dasar', mahir: 'Mahir', ahli: 'Ahli' }
const LEVEL_ORDER = { belum: 0, dasar: 1, mahir: 2, ahli: 3 }

export default function OrangtuaDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [laporan, setLaporan] = useState(null)
  const [selectedAnak, setSelectedAnak] = useState('')
  const [loadingLaporan, setLoadingLaporan] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/orangtua/dashboard').then(r => {
      const data = r.data.data
      setStats(data)
      if (data?.anak?.length) setSelectedAnak(String(data.anak[0].id_siswa))
    }).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!selectedAnak) return
    setLoadingLaporan(true)
    api.get(`/api/orangtua/laporan?id_siswa=${selectedAnak}`)
      .then(r => setLaporan(r.data.data))
      .catch(() => setLaporan(null))
      .finally(() => setLoadingLaporan(false))
  }, [selectedAnak])

  if (loading) return (
    <div className="mobile-loading">
      <div className="mobile-spinner"></div>
      <p>Memuat data...</p>
    </div>
  )

  const anak = stats?.anak?.find(a => String(a.id_siswa) === String(selectedAnak)) || stats?.anak?.[0]

  return (
    <div className="mobile-page">
      <div className="mobile-greeting">
        <div>
          <p className="mobile-greeting-sub">Halo,</p>
          <h2 className="mobile-greeting-name">{user?.name?.split(' ')[0]} 👋</h2>
        </div>
        <Link to="/orangtua/anak" className="mobile-avatar-btn">
          <div className="mobile-user-avatar">{user?.name?.charAt(0)}</div>
        </Link>
      </div>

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

      {stats?.anak?.length > 1 && (
        <div className="mobile-chip-row">
          {stats.anak.map(a => (
            <button key={a.id_siswa}
              className={`mobile-chip ${String(selectedAnak) === String(a.id_siswa) ? 'active' : ''}`}
              onClick={() => setSelectedAnak(String(a.id_siswa))}>
              {a.nama_lengkap.split(' ')[0]}
            </button>
          ))}
        </div>
      )}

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

      {/* Laporan 7 Hari Terakhir */}
      <div className="mobile-laporan-week">
        <i className="ri-calendar-week-line"></i> Laporan 7 Hari Terakhir
      </div>
      {loadingLaporan ? (
        <div className="mobile-loading" style={{padding:'1.5rem'}}><div className="mobile-spinner"></div></div>
      ) : laporan && (
        <>
          <div className="mobile-stats-row">
            <div className="mobile-stat-box">
              <div className="mobile-stat-val">{laporan.total_sesi}</div>
              <div className="mobile-stat-lbl">Sesi Latihan</div>
            </div>
            <div className="mobile-stat-box">
              <div className="mobile-stat-val" style={{color:'var(--success)'}}>{laporan.tervalidasi}</div>
              <div className="mobile-stat-lbl">Divalidasi</div>
            </div>
            <div className="mobile-stat-box">
              <div className="mobile-stat-val" style={{color:'var(--primary-color)'}}>
                {laporan.skill_summary?.length ?? 0}
              </div>
              <div className="mobile-stat-lbl">Keterampilan</div>
            </div>
          </div>

          {laporan.skill_summary?.length > 0 ? (
            <div style={{marginBottom:'1.25rem'}}>
              <h3 className="mobile-section-title">Ringkasan Keterampilan</h3>
              {laporan.skill_summary.map(s => (
                <div key={s.nama} className="mobile-skill-summary-card">
                  <div className="mobile-skill-summary-top">
                    <span className="mobile-skill-nama">{s.nama}</span>
                    <span className="mobile-level-badge" style={{background: LEVEL_COLOR[s.level_max]}}>
                      {LEVEL_LABEL[s.level_max]}
                    </span>
                  </div>
                  <div className="mobile-skill-sesi">{s.sesi} sesi latihan minggu ini</div>
                  <div className="mobile-skill-bar">
                    <div className="mobile-skill-bar-fill"
                      style={{
                        width: `${(LEVEL_ORDER[s.level_max] / 3) * 100}%`,
                        background: LEVEL_COLOR[s.level_max],
                      }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mobile-empty-state" style={{padding:'1.5rem 1rem'}}>
              <i className="ri-calendar-line"></i>
              <p>Tidak ada aktivitas 7 hari terakhir</p>
            </div>
          )}
        </>
      )}

      <h3 className="mobile-section-title">Menu</h3>
      <div className="mobile-menu-grid">
        {[
          { to:'/orangtua/aktivitas', icon:'ri-file-list-3-fill',  label:'Laporan Aktivitas',  color:'#7c3aed', bg:'#ede9fe' },
          { to:'/orangtua/modul',     icon:'ri-book-2-fill',        label:'Panduan Latihan',    color:'#d97706', bg:'#fef3c7' },
          { to:'/orangtua/anak',      icon:'ri-user-heart-fill',    label:'Profil Anak',        color:'#0891b2', bg:'#cffafe' },
          { to:'/orangtua/persetujuan', icon:'ri-shield-user-fill', label:'Persetujuan Data',   color:'#be185d', bg:'#fce7f3' },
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
              <div className="mobile-recent-sub">Laporan aktivitas & galeri bukti perkembangan anak</div>
            </div>
            <i className="ri-arrow-right-s-line" style={{color:'var(--text-light)'}}></i>
          </Link>
        )}
      </div>
    </div>
  )
}
