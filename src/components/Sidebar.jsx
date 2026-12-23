import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const MENU = {
  guru: [
    { to: '/guru/dashboard',   icon: 'ri-dashboard-line',    label: 'Dashboard' },
    { to: '/guru/siswa',       icon: 'ri-group-line',        label: 'Daftar Siswa' },
    { to: '/guru/validasi',    icon: 'ri-shield-check-line', label: 'Validasi Kompetensi' },
    { to: '/guru/heatmap',     icon: 'ri-fire-line',         label: 'Skill Heatmap' },
    { to: '/guru/modul',       icon: 'ri-book-open-line',    label: 'Modul Ajar' },
    { to: '/guru/pengajuan',   icon: 'ri-send-plane-line',   label: 'Laporan & Pengajuan' },
  ],
  orang_tua: [
    { to: '/orangtua/dashboard',  icon: 'ri-dashboard-line',      label: 'Dashboard' },
    { to: '/orangtua/feed',       icon: 'ri-notification-3-line', label: 'Feed Aktivitas' },
    { to: '/orangtua/anak',       icon: 'ri-user-heart-line',     label: 'Profil Anak' },
    { to: '/orangtua/galeri',     icon: 'ri-image-line',          label: 'Galeri Bukti' },
    { to: '/orangtua/jalur',      icon: 'ri-route-line',          label: 'Jalur Kemandirian' },
    { to: '/orangtua/modul',      icon: 'ri-book-2-line',         label: 'Panduan Latihan' },
    { to: '/orangtua/laporan',    icon: 'ri-file-chart-line',     label: 'Laporan Mingguan' },
    { to: '/orangtua/persetujuan',icon: 'ri-shield-user-line',    label: 'Persetujuan Data' },
  ],
  dinas: [
    { to: '/dinas/dashboard',       icon: 'ri-dashboard-line',      label: 'Dashboard' },
    { to: '/dinas/siswa',           icon: 'ri-group-line',          label: 'Database ABK' },
    { to: '/dinas/validasi-profil', icon: 'ri-shield-check-line',   label: 'Validasi Profil' },
    { to: '/dinas/pengajuan',       icon: 'ri-inbox-line',          label: 'Pengajuan Masuk' },
    { to: '/dinas/penyaluran',      icon: 'ri-hand-heart-line',     label: 'Penyaluran Kerja' },
    { to: '/dinas/pipeline',        icon: 'ri-flow-chart',          label: 'Matching & Pipeline' },
    { to: '/dinas/mitra',           icon: 'ri-building-line',       label: 'Mitra Industri' },
    { to: '/dinas/lowongan',        icon: 'ri-briefcase-line',      label: 'Lowongan Kerja' },
    { to: '/dinas/program',         icon: 'ri-book-open-line',      label: 'Publikasi Program' },
    { to: '/dinas/peta',            icon: 'ri-map-pin-line',        label: 'Peta Sebaran' },
    { to: '/dinas/laporan',         icon: 'ri-file-chart-line',     label: 'Laporan & Riwayat' },
    { to: '/dinas/master',          icon: 'ri-settings-3-line',     label: 'Master Data' },
  ],
}

const ROLE_LABEL = { guru: 'Guru SLB', orang_tua: 'Orang Tua / Wali', dinas: 'Dinas Ketenagakerjaan' }

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null
  const items = MENU[user.role] || []
  const roleLabel = ROLE_LABEL[user.role] || user.role

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-inner">
          <img src="/assets/Logo Vector InkluSkill.png" alt="InkluSkill" />
        </div>
      </div>

      <nav>
        {items.map(it => (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <i className={it.icon}></i>
            <span>{it.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-profile">
        <div className="sidebar-profile-card">
          <div className="sidebar-profile-avatar">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div className="sidebar-profile-text">
            <div className="sidebar-profile-name">{user.name}</div>
            <div className="sidebar-profile-role">{roleLabel}</div>
          </div>
        </div>
      </div>

      <div className="sidebar-logout-section">
        <button
          className="sidebar-logout-btn"
          onClick={() => { logout(); navigate('/login') }}
        >
          <i className="ri-logout-box-line"></i>
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  )
}
