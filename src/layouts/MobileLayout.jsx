import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { featureMenu } from '../features'
import { Avatar, IconButton } from '../components/ui'
import ModalKeluar from '../components/ModalKeluar'

const MENU = [
  { to: '/orangtua/dashboard', icon: 'ri-home-5-line',      label: 'Beranda' },
  { to: '/orangtua/anak',      icon: 'ri-user-heart-line',  label: 'Profil Anak' },
  { to: '/orangtua/aktivitas', icon: 'ri-file-list-3-line', label: 'Laporan Aktivitas' },
  { to: '/orangtua/galeri',    icon: 'ri-image-line',       label: 'Galeri Bukti' },
]

// Kerangka untuk orang tua: bilah atas dengan menu hamburger, isi halaman selebar layar HP.
export default function MobileLayout({ children, demoUser }) {
  const auth = useAuth()
  const user = demoUser || auth.user
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [keluarOpen, setKeluarOpen] = useState(false)
  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => {
    if (!open) return
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const items = [
    ...MENU,
    ...featureMenu('orang_tua'),
    { to: '/orangtua/akun?tab=notifikasi', icon: 'ri-notification-3-line', label: 'Notifikasi' },
  ]
  const beranda = location.pathname === '/orangtua/dashboard' || location.pathname.startsWith('/ui-kit')
  const title = items.find(m => location.pathname === m.to || location.pathname.startsWith(m.to + '/'))?.label || 'InkluSkill'

  return (
    <div className={`ik-root ik-mobile ${open ? 'is-nav-open' : ''}`}>
      <header className="ik-mobile__top">
        <div className="ik-mobile__title">
          {beranda ? <img src="/assets/Logo Vector InkluSkill.png" alt="InkluSkill" /> : title}
        </div>
        <IconButton icon="ri-menu-line" label="Buka menu" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="ik-drawer" />
      </header>

      <div className="ik-scrim" onClick={() => setOpen(false)} />
      <aside id="ik-drawer" className="ik-sidebar ik-drawer" aria-label="Menu" aria-hidden={!open}>
        <div className="ik-drawer__head">
          <div className="ik-sidebar__brand" style={{ padding: 0 }}>
            <img src="/assets/Logo Vector InkluSkill.png" alt="InkluSkill" />
            <div className="ik-sidebar__brand-sub">Belajar, Berlatih, Berdaya</div>
          </div>
          <IconButton icon="ri-close-line" label="Tutup menu" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} />
        </div>

        <nav className="ik-nav">
          {items.map(it => (
            <NavLink key={it.to} to={it.to} tabIndex={open ? 0 : -1}
              className={({ isActive }) => `ik-nav__link ${isActive ? 'active' : ''}`}>
              <i className={it.icon} aria-hidden="true" />
              <span>{it.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="ik-sidebar__user">
          <Avatar name={user?.name} size="sm" />
          <div className="ik-sidebar__user-main">
            <div className="ik-sidebar__user-name">{user?.name}</div>
            <div className="ik-sidebar__user-role">Orang Tua / Wali</div>
          </div>
          <IconButton icon="ri-logout-box-r-line" label="Keluar" tabIndex={open ? 0 : -1} onClick={() => setKeluarOpen(true)} />
        </div>
      </aside>

      <main className="ik-mobile__main">{children}</main>
      <ModalKeluar open={keluarOpen} onClose={() => setKeluarOpen(false)} />
    </div>
  )
}
