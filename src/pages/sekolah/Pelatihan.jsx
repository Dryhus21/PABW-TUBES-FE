import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function SekolahPelatihan() {
  const [list, setList] = useState([])
  useEffect(() => { api.get('/api/public/pelatihan').then(r => setList(r.data.data)) }, [])
  return (
    <div>
      <h1 className="page-title">Pelatihan Tersedia</h1>
      <p className="page-subtitle">Pelatihan yang dapat diikuti peserta</p>
      <div className="grid grid-2">
        {list.map(p => (
          <div key={p.id_pelatihan} className="card">
            <h3 style={{color:'var(--primary)'}}>{p.nama_pelatihan}</h3>
            <p style={{color:'var(--gray)',fontSize:'.85rem'}}>{p.nama_lembaga}</p>
            <p style={{margin:'8px 0',fontSize:'.9rem'}}>{p.deskripsi}</p>
            <div style={{display:'flex',gap:12,fontSize:'.85rem',color:'var(--gray)'}}>
              <span><i className="ri-calendar-line"></i> {p.tanggal_mulai} → {p.tanggal_selesai}</span>
              <span><i className="ri-group-line"></i> {p.kapasitas_peserta}</span>
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="card"><p style={{color:'var(--gray)'}}>Belum ada pelatihan.</p></div>}
      </div>
    </div>
  )
}
