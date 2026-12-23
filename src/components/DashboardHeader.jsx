import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const PAGE_TITLES = {
  // Guru
  '/guru/dashboard':  'Dashboard',
  '/guru/siswa':      'Daftar Siswa',
  '/guru/validasi':   'Validasi Kompetensi',
  '/guru/heatmap':    'Skill Heatmap',
  '/guru/modul':      'Modul Ajar',
  '/guru/pengajuan':  'Laporan & Pengajuan',
  // Orang Tua
  '/orangtua/dashboard': 'Beranda',
  '/orangtua/anak':      'Profil Anak',
  '/orangtua/feed':      'Feed Aktivitas',
  '/orangtua/aktivitas': 'Laporan Aktivitas',
  '/orangtua/galeri':    'Galeri Bukti',
  '/orangtua/jalur':     'Jalur Kemandirian',
  '/orangtua/modul':     'Panduan Latihan',
  '/orangtua/laporan':   'Laporan Mingguan',
  '/orangtua/persetujuan': 'Persetujuan Data',
  // Dinas
  '/dinas/dashboard':   'Dashboard',
  '/dinas/peta':        'Peta Sebaran ABK',
  '/dinas/siswa':       'Database ABK',
  '/dinas/validasi-profil': 'Validasi Profil Kompetensi',
  '/dinas/pengajuan':   'Pengajuan Masuk',
  '/dinas/pipeline':    'Matching & Pipeline',
  '/dinas/penyaluran':  'Penyaluran Kerja',
  '/dinas/mitra':       'Mitra Industri',
  '/dinas/lowongan':    'Lowongan Kerja',
  '/dinas/program':     'Publikasi & Evaluasi Program',
  '/dinas/pelatihan':   'Publikasi Pelatihan',
  '/dinas/laporan':     'Laporan & Riwayat',
  '/dinas/master':      'Master Data',
}

export default function DashboardHeader() {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const pageTitle = PAGE_TITLES[location.pathname]
    || Object.entries(PAGE_TITLES).find(([k]) => location.pathname.startsWith(k + '/'))?.[1]
    || 'InkluSkill'

  return (
    <header className="dashboard-header">
      <h1 style={{fontSize:'1.25rem', fontWeight:600, color:'#262626', margin:0}}>{pageTitle}</h1>

      <div style={{display:'flex', alignItems:'center', gap:16}}>
        <div className="dashboard-search">
          <i className="ri-search-line" style={{color:'#94a3b8', fontSize:'0.875rem', flexShrink:0}}></i>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari siswa atau modul..."
          />
        </div>
        <div className="dashboard-avatar" title={user?.name} onClick={() => navigate(user ? (user.role === 'orang_tua' ? '/orangtua/dashboard' : `/${user.role}/dashboard`) : '/login')}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  )
}
