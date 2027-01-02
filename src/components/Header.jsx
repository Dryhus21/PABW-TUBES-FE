import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ModalKeluar from './ModalKeluar'

export default function Header({ transparent = false }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [keluarOpen, setKeluarOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const handleLogout = () => { closeDrawer(); setKeluarOpen(true) }
  const closeDrawer = () => setDrawerOpen(false)

  const isTransparent = transparent && location.pathname === '/'
  const isLanding = location.pathname === '/'

  // Tutup drawer setiap kali pindah halaman
  useEffect(() => { closeDrawer() }, [location.pathname])

  // Navbar tetap mengikuti scroll; di landing berubah dari transparan menjadi glass
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock body scroll saat drawer terbuka
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [drawerOpen])

  const scrollTo = (sectionId) => {
    closeDrawer()
    if (isLanding) {
      const el = document.getElementById(sectionId)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/')
      setTimeout(() => {
        const el = document.getElementById(sectionId)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 300)
    }
  }

  return (
    <>
      <header className={`main-header ${isTransparent && !scrolled ? 'transparent' : ''} ${scrolled ? 'scrolled' : ''}`}>
        <div className="header-inner">
          <Link to="/" className="brand">
            <img src="/assets/Logo Vector InkluSkill.png" alt="InkluSkill" />
          </Link>

          {/* Navigasi desktop */}
          <nav className="navigation-items desktop-nav">
            <NavLink to="/" end>Beranda</NavLink>
            <button onClick={() => scrollTo('service')} className="nav-scroll-btn">Pelatihan</button>
            <button onClick={() => scrollTo('workflow')} className="nav-scroll-btn">Cara Kerja</button>

            {!user && (
              <>
                <Link to="/login" className="nav-outline">Masuk</Link>
                <Link to="/register" className="nav-login">Daftar</Link>
              </>
            )}
            {user && (
              <>
                <Link to={`/${user.role}/dashboard`} className="nav-outline">
                  <i className="ri-dashboard-line"></i> Dashboard
                </Link>
                <button onClick={handleLogout} className="nav-login" style={{cursor:'pointer',border:'none'}}>
                  <i className="ri-logout-box-line"></i> Keluar
                </button>
              </>
            )}
          </nav>

          {/* Tombol hamburger (mobile) */}
          <button
            className="mobile-menu-btn"
            aria-label="Buka menu"
            onClick={() => setDrawerOpen(true)}
          >
            <i className="ri-menu-line"></i>
          </button>
        </div>
      </header>

      {/* Backdrop */}
      <div
        className={`mobile-drawer-backdrop ${drawerOpen ? 'show' : ''}`}
        onClick={closeDrawer}
      />

      {/* Sidebar Drawer (mobile) */}
      <aside className={`public-drawer ${drawerOpen ? 'open' : ''}`}>
        <div className="public-drawer-header">
          <Link to="/" className="brand" onClick={closeDrawer}>
            <img src="/assets/Logo Vector InkluSkill.png" alt="InkluSkill" />
            <span className="brand-text">Inklu<span>Skill</span></span>
          </Link>
          <button className="public-drawer-close" aria-label="Tutup menu" onClick={closeDrawer}>
            <i className="ri-close-line"></i>
          </button>
        </div>

        {user && (
          <div style={{padding:'1rem 1.25rem',background:'var(--bg-soft)',borderBottom:'1px solid var(--border)'}}>
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <div className="user-avatar">
                <i className="ri-user-line"></i>
              </div>
              <div>
                <div style={{fontWeight:600,color:'var(--text-dark)'}}>{user.name}</div>
                <span className="badge badge-active" style={{marginTop:4}}>
                  {user.role.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        )}

        <nav className="public-drawer-nav">
          <NavLink to="/" end onClick={closeDrawer}>
            <i className="ri-home-5-line"></i> Beranda
          </NavLink>
          <button onClick={() => scrollTo('service')}>
            <i className="ri-book-open-line"></i> Pelatihan
          </button>
          <button onClick={() => scrollTo('workflow')}>
            <i className="ri-briefcase-line"></i> Lowongan
          </button>

          {user && (
            <NavLink to={`/${user.role}/dashboard`} onClick={closeDrawer}>
              <i className="ri-dashboard-line"></i> Dashboard
            </NavLink>
          )}
        </nav>

        <div className="public-drawer-footer">
          {!user && (
            <>
              <Link to="/login" className="btn btn-outline" onClick={closeDrawer} style={{width:'100%',textAlign:'center',marginBottom:10}}>
                <i className="ri-login-box-line"></i> Masuk
              </Link>
              <Link to="/register" className="btn btn-primary" onClick={closeDrawer} style={{width:'100%',textAlign:'center'}}>
                <i className="ri-user-add-line"></i> Daftar
              </Link>
            </>
          )}
          {user && (
            <button className="btn btn-danger" onClick={handleLogout} style={{width:'100%'}}>
              <i className="ri-logout-box-line"></i> Keluar
            </button>
          )}
        </div>
      </aside>
      <ModalKeluar open={keluarOpen} onClose={() => setKeluarOpen(false)} tujuan="/" />
    </>
  )
}
