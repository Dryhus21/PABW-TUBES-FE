import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

// Kerangka untuk guru dan Disnaker: sidebar di kiri, bilah atas, lalu isi halaman.
// Di layar kecil sidebar jadi laci yang dibuka dari tombol menu.
export default function DashboardLayout({ children, demoUser }) {
  const [navOpen, setNavOpen] = useState(false)
  const location = useLocation()
  useEffect(() => { setNavOpen(false) }, [location.pathname])

  return (
    <div className={`ik-root ik-app ${navOpen ? 'is-nav-open' : ''}`}>
      <a href="#ik-main" className="ik-sr-only">Langsung ke isi halaman</a>
      <Sidebar user={demoUser} onNavigate={() => setNavOpen(false)} />
      <div className="ik-scrim" onClick={() => setNavOpen(false)} />
      <div className="ik-main-col">
        <DashboardHeader onMenu={() => setNavOpen(true)} />
        <main id="ik-main" className="ik-main">{children}</main>
      </div>
    </div>
  )
}
