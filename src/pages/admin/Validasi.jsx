import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function AdminValidasi() {
  const [sekolah, setSekolah] = useState([])
  const [dinas, setDinas] = useState([])
  const [tab, setTab] = useState('sekolah')
  const [msg, setMsg] = useState('')

  const load = async () => {
    const [s, d] = await Promise.all([
      api.get('/api/admin/pending_sekolah'),
      api.get('/api/admin/pending_dinas'),
    ])
    setSekolah(s.data.data); setDinas(d.data.data)
  }

  useEffect(() => { load() }, [])

  const handle = async (kind, id, status) => {
    setMsg('')
    await api.post(`/api/admin/verifikasi_${kind}`, { id, status })
    setMsg(`${kind} berhasil di-${status}`)
    load()
  }

  return (
    <div>
      <h1 className="page-title">Validasi Akun</h1>
      <p className="page-subtitle">Sekolah dan Dinas/BLK menunggu persetujuan</p>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div style={{display:'flex',gap:8,marginBottom:16}}>
        <button className={`btn ${tab==='sekolah'?'btn-primary':'btn-outline'}`} onClick={() => setTab('sekolah')}>
          Sekolah ({sekolah.length})
        </button>
        <button className={`btn ${tab==='dinas'?'btn-primary':'btn-outline'}`} onClick={() => setTab('dinas')}>
          Dinas/BLK ({dinas.length})
        </button>
      </div>

      <div className="card" style={{padding:0,overflow:'hidden'}}>
        <table>
          <thead>
            <tr>
              <th>Nama</th><th>Email</th><th>Kabupaten</th><th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {tab === 'sekolah' && sekolah.map(s => (
              <tr key={s.id_sekolah}>
                <td>{s.nama_sekolah}</td>
                <td>{s.email_sekolah}</td>
                <td>{s.kabupaten}</td>
                <td style={{display:'flex',gap:6}}>
                  <button className="btn btn-success btn-sm" onClick={() => handle('sekolah', s.id_sekolah, 'verified')}>Setujui</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handle('sekolah', s.id_sekolah, 'rejected')}>Tolak</button>
                </td>
              </tr>
            ))}
            {tab === 'dinas' && dinas.map(d => (
              <tr key={d.id_dinas}>
                <td>{d.nama_lembaga}</td>
                <td>{d.email}</td>
                <td>{d.kabupaten}</td>
                <td style={{display:'flex',gap:6}}>
                  <button className="btn btn-success btn-sm" onClick={() => handle('dinas', d.id_dinas, 'verified')}>Setujui</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handle('dinas', d.id_dinas, 'rejected')}>Tolak</button>
                </td>
              </tr>
            ))}
            {((tab==='sekolah' && sekolah.length===0) || (tab==='dinas' && dinas.length===0)) && (
              <tr><td colSpan={4} style={{textAlign:'center',color:'var(--gray)',padding:24}}>Tidak ada data menunggu validasi</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
