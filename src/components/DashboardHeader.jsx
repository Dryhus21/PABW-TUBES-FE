import { useLocation } from 'react-router-dom'
import { IconButton } from './ui'
import { features } from '../features'
import LoncengNotifikasi from '../features/akun/components/LoncengNotifikasi'

const PAGE_TITLES = {
  '/guru/dashboard':  'Dashboard',
  '/guru/siswa':      'Daftar Siswa',
  '/guru/heatmap':    'Skill Heatmap',
  '/guru/modul':      'Modul Ajar',
  '/guru/pengajuan':  'Laporan & Pengajuan',
  '/dinas/dashboard':   'Dashboard',
  '/dinas/peta':        'Peta Sebaran ABK',
  '/dinas/siswa':       'Database ABK',
  '/dinas/pengajuan':   'Pengajuan Masuk',
  '/dinas/pipeline':    'Matching & Pipeline',
  '/dinas/penyaluran':  'Penyaluran Kerja',
  '/dinas/mitra':       'Mitra Industri',
  '/dinas/lowongan':    'Lowongan Kerja',
  '/dinas/master':      'Master Data',
  '/dinas/sekolah':     'Daftar Sekolah',
}

const today = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

// Bilah atas. Judul besar halaman ditulis di halaman itu sendiri lewat <PageHeader>.
export default function DashboardHeader({ onMenu }) {
  const location = useLocation()
  const title = PAGE_TITLES[location.pathname]
    || Object.entries(PAGE_TITLES).find(([k]) => location.pathname.startsWith(k + '/'))?.[1]
    || features.flatMap(f => Object.values(f.menu || {}).flat()).find(m => location.pathname.startsWith(m.to))?.label
    || 'InkluSkill'

  return (
    <header className="ik-topbar">
      <IconButton className="ik-topbar__menu" icon="ri-menu-line" label="Buka menu" onClick={onMenu} />
      <div className="ik-topbar__title">{title}</div>
      <div className="ik-topbar__date">{today()}</div>
      <LoncengNotifikasi outline />
    </header>
  )
}
