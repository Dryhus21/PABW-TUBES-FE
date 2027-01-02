import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { featureMenu } from '../features'
import { Avatar, IconButton } from './ui'
import ModalKeluar from './ModalKeluar'

// Menu halaman lama sudah dihapus; navigasi memakai featureMenu modul baru.
const MENU = {}

export const ROLE_LABEL = { guru: 'Guru / Terapis SLB', orang_tua: 'Orang Tua / Wali', dinas: 'Dinas Ketenagakerjaan' }

export default function Sidebar({ user: userProp, onNavigate }) {
  const auth = useAuth()
  const user = userProp || auth.user
  const [keluarOpen, setKeluarOpen] = useState(false)
  if (!user) return null
  const lama = MENU[user.role] || []
  const modul = featureMenu(user.role)

  const link = it => (
    <NavLink key={it.to} to={it.to} onClick={onNavigate} className={({ isActive }) => `ik-nav__link ${isActive ? 'active' : ''}`}>
      <i className={it.icon} aria-hidden="true" />
      <span>{it.label}</span>
    </NavLink>
  )

  return (
    <aside className="ik-sidebar" aria-label="Navigasi utama">
      <div className="ik-sidebar__brand">
        <img src="/assets/Logo Vector InkluSkill.png" alt="InkluSkill" />
        <div className="ik-sidebar__brand-sub">Belajar, Berlatih, Berdaya</div>
      </div>

      <nav className="ik-nav">
        {modul.length > 0 && <div className="ik-nav__label">Modul</div>}
        {modul.map(link)}
        {lama.length > 0 && <div className="ik-nav__label">Halaman lama</div>}
        {lama.map(link)}
      </nav>

      <div className="ik-sidebar__user">
        <Avatar name={user.name} size="sm" />
        <div className="ik-sidebar__user-main">
          <div className="ik-sidebar__user-name">{user.name}</div>
          <div className="ik-sidebar__user-role">{ROLE_LABEL[user.role] || user.role}</div>
        </div>
        <IconButton icon="ri-logout-box-r-line" label="Keluar" onClick={() => setKeluarOpen(true)} />
      </div>
      <ModalKeluar open={keluarOpen} onClose={() => setKeluarOpen(false)} />
    </aside>
  )
}
