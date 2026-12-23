import { useState, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV_ITEMS = [
  { to: '/orangtua/dashboard',  icon: 'ri-home-5-line',         iconActive: 'ri-home-5-fill',          label: 'Beranda' },
  { to: '/orangtua/anak',       icon: 'ri-user-heart-line',     iconActive: 'ri-user-heart-fill',      label: 'Profil Anak' },
  { to: '/orangtua/jalur',      icon: 'ri-route-line',          iconActive: 'ri-route-fill',           label: 'Jalur' },
  { to: '/orangtua/modul',      icon: 'ri-book-2-line',         iconActive: 'ri-book-2-fill',          label: 'Panduan' },
]

const DRAWER_ITEMS = [
  { to: '/orangtua/dashboard',  icon: 'ri-home-5-line',         label: 'Beranda' },
  { to: '/orangtua/anak',       icon: 'ri-user-heart-line',     label: 'Profil Anak' },
  { to: '/orangtua/feed',       icon: 'ri-notification-3-line', label: 'Feed Aktivitas' },
  { to: '/orangtua/galeri',     icon: 'ri-image-line',          label: 'Galeri Bukti' },
  { to: '/orangtua/jalur',      icon: 'ri-route-line',          label: 'Jalur Kemandirian' },
  { to: '/orangtua/modul',      icon: 'ri-book-2-line',         label: 'Panduan Latihan' },
  { to: '/orangtua/laporan',    icon: 'ri-file-chart-line',     label: 'Laporan Mingguan' },
  { to: '/orangtua/persetujuan',icon: 'ri-shield-user-line',    label: 'Persetujuan Data' },
]

export default function MobileLayout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => { setDrawerOpen(false) }, [location.pathname])

  const handleLogout = () => {
    setDrawerOpen(false)
    logout()
    navigate('/login')
  }

  const PAGE_TITLES = {
    '/orangtua/dashboard':   'Beranda',
    '/orangtua/anak':        'Profil Anak',
    '/orangtua/feed':        'Feed Aktivitas',
    '/orangtua/aktivitas':   'Laporan Aktivitas',
    '/orangtua/galeri':      'Galeri Bukti',
    '/orangtua/jalur':       'Jalur Kemandirian',
    '/orangtua/modul':       'Panduan Latihan',
    '/orangtua/laporan':     'Laporan Mingguan',
    '/orangtua/persetujuan': 'Persetujuan Data',
  }
  const pageTitle = PAGE_TITLES[location.pathname] || 'InkluSkill'

  return (
    <div className="mobile-app">
      <header className="mobile-header">
        <div className="mobile-header-left">
          <img src="/assets/Logo Vector InkluSkill.png" alt="InkluSkill" className="mobile-logo" />
        </div>
        <div className="mobile-header-title">{pageTitle}</div>
        <button className="mobile-hamburger" onClick={() => setDrawerOpen(true)} aria-label="Menu">
          <i className="ri-menu-line"></i>
        </button>
      </header>

      {drawerOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setDrawerOpen(false)} style={{zIndex: 200}} />
      )}

      <div className={`mobile-drawer ${drawerOpen ? 'open' : ''}`} style={{zIndex: 300}}>
        <div className="mobile-drawer-header">
          <div className="mobile-drawer-user">
            <div className="mobile-drawer-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div>
              <div className="mobile-drawer-name">{user?.name}</div>
              <div className="mobile-drawer-role">Orang Tua / Wali</div>
            </div>
          </div>
          <button className="mobile-drawer-close" onClick={() => setDrawerOpen(false)}>
            <i className="ri-close-line"></i>
          </button>
        </div>

        <nav className="mobile-drawer-nav">
          {DRAWER_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
            >
              <i className={item.icon}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <button
          className="mobile-drawer-logout"
          onClick={(e) => { e.stopPropagation(); handleLogout() }}
          type="button"
        >
          <i className="ri-logout-box-line"></i>
          <span>Keluar</span>
        </button>
      </div>

      <main className="mobile-main" style={{paddingBottom:'1rem'}}>{children}</main>

      <nav className="mobile-bottom-nav">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `mobile-bottom-item ${isActive ? 'active' : ''}`}
          >
            {({ isActive }) => (
              <>
                <i className={isActive ? item.iconActive : item.icon}></i>
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
