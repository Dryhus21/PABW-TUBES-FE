import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Badge, IconButton } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import { jumlahBelumDibaca } from '../api'

// Ikon lonceng beserta jumlah notifikasi yang belum dibaca.
export default function LoncengNotifikasi({ outline = false }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [jumlah, setJumlah] = useState(0)

  // Diambil saat halaman dibuka. Kalau gagal, lonceng tampil tanpa angka.
  useEffect(() => {
    if (!user) return
    jumlahBelumDibaca()
      .then((res) => setJumlah(res.data.data.jumlah))
      .catch(() => setJumlah(0))
  }, [user, pathname])

  const buka = () => {
    if (!user) return
    const dasar = user.role === 'orang_tua' ? 'orangtua' : user.role
    navigate(`/${dasar}/akun?tab=notifikasi`)
  }

  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      <IconButton
        icon="ri-notification-3-line"
        label={jumlah ? `Notifikasi, ${jumlah} belum dibaca` : 'Notifikasi'}
        outline={outline}
        onClick={buka}
      />
      {jumlah > 0 && (
        <span style={{ position: 'absolute', top: -4, right: -4, pointerEvents: 'none' }} aria-hidden="true">
          <Badge tone="danger">{jumlah > 99 ? '99+' : jumlah}</Badge>
        </span>
      )}
    </span>
  )
}
