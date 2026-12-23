import { useEffect, useState } from 'react'
import api from '../services/api'

export default function PelatihanPublic() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/public/pelatihan').then(r => { setList(r.data.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  return (
    <div className="container" style={{padding:'40px 24px'}}>
      <h1 className="page-title">Pelatihan Vokasional</h1>
      <p className="page-subtitle">Pelatihan yang tersedia dari berbagai BLK & Dinas</p>
      {loading ? <div className="loading">Memuat...</div> : (
        list.length === 0 ? <div className="card"><p style={{color:'var(--gray)'}}>Belum ada pelatihan yang tersedia.</p></div> :
        <div className="grid grid-2">
          {list.map(p => (
            <div key={p.id_pelatihan} className="card">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'start',marginBottom:8}}>
                <h3 style={{color:'var(--primary)'}}>{p.nama_pelatihan}</h3>
                <span className="badge badge-active">{p.program_vokasional}</span>
              </div>
              <p style={{color:'var(--gray)',fontSize:'.9rem',marginBottom:8}}><i className="ri-building-line"></i> {p.nama_lembaga || '-'}</p>
              <p style={{fontSize:'.9rem',marginBottom:12}}>{p.deskripsi}</p>
              <div style={{display:'flex',gap:16,fontSize:'.85rem',color:'var(--gray)'}}>
                <span><i className="ri-calendar-line"></i> {p.tanggal_mulai} → {p.tanggal_selesai}</span>
                <span><i className="ri-group-line"></i> {p.kapasitas_peserta} peserta</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
