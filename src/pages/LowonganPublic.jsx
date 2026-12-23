import { useEffect, useState } from 'react'
import api from '../services/api'

export default function LowonganPublic() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/public/lowongan').then(r => { setList(r.data.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  return (
    <div className="container" style={{padding:'40px 24px'}}>
      <h1 className="page-title">Lowongan Kerja</h1>
      <p className="page-subtitle">Peluang kerja ramah ABK dari mitra & dinas</p>
      {loading ? <div className="loading">Memuat...</div> : (
        list.length === 0 ? <div className="card"><p style={{color:'var(--gray)'}}>Belum ada lowongan tersedia.</p></div> :
        <div className="grid grid-2">
          {list.map(l => (
            <div key={l.id_lowongan} className="card">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'start',marginBottom:8}}>
                <div>
                  <h3>{l.nama_posisi}</h3>
                  <p style={{color:'var(--primary)',fontWeight:500}}>{l.nama_perusahaan}</p>
                </div>
                <span className="badge badge-active">{l.jenis_pekerjaan}</span>
              </div>
              <p style={{fontSize:'.9rem',marginBottom:12,color:'var(--gray)'}}>{l.deskripsi_pekerjaan}</p>
              <div style={{display:'flex',gap:16,fontSize:'.85rem',color:'var(--gray)'}}>
                <span><i className="ri-map-pin-line"></i> {l.lokasi_kota}, {l.lokasi_provinsi}</span>
                <span><i className="ri-group-line"></i> Kuota: {l.kuota}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
