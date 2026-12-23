import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function AdminPengguna() {
  const [users, setUsers] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    api.get('/api/admin/users').then(r => setUsers(r.data.data)).catch(() => {})
  }, [])

  const filtered = filter === 'all' ? users : users.filter(u => u.role === filter)

  return (
    <div>
      <h1 className="page-title">Manajemen Pengguna</h1>
      <p className="page-subtitle">Daftar seluruh pengguna terdaftar</p>

      <div style={{display:'flex',gap:8,marginBottom:16,flexWrap:'wrap'}}>
        {['all','sekolah','dinas','orangtua','guru'].map(r => (
          <button key={r} className={`btn btn-sm ${filter===r?'btn-primary':'btn-outline'}`} onClick={() => setFilter(r)}>
            {r.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="card" style={{padding:0,overflow:'auto'}}>
        <table>
          <thead><tr><th>Nama</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
          <tbody>
            {filtered.map((u,i) => (
              <tr key={`${u.role}-${u.id}-${i}`}>
                <td>{u.nama}</td>
                <td>{u.email}</td>
                <td><span className="badge badge-active">{u.role}</span></td>
                <td><span className={`badge badge-${u.status==='verified'||u.status==='aktif'?'verified':u.status==='pending'?'pending':'rejected'}`}>{u.status}</span></td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={4} style={{textAlign:'center',color:'var(--gray)',padding:24}}>Tidak ada data</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
