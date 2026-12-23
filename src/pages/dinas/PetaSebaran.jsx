import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function PetaSebaran() {
  const [data, setData]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/dinas/peta-sebaran').then(r => setData(r.data.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">Memuat...</div>

  const totalSiswa = data?.sebaran_kota?.reduce((acc, s) => acc + parseInt(s.jumlah), 0) || 0

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Peta Sebaran ABK</h1>
          <p className="page-subtitle">{totalSiswa} siswa ABK dari {data?.sebaran_kota?.length || 0} kota/kabupaten</p>
        </div>
      </div>

      <div className="grid grid-2" style={{marginBottom:'2rem'}}>
        {/* Sebaran per kota */}
        <div className="card">
          <div className="card-header"><h3>Sebaran per Kota/Kabupaten</h3></div>
          {data?.sebaran_kota?.length === 0 ? (
            <p className="empty-state">Belum ada data</p>
          ) : (
            <div style={{display:'flex', flexDirection:'column', gap:'0.75rem'}}>
              {data?.sebaran_kota?.sort((a,b) => b.jumlah - a.jumlah).map(k => {
                const pct = totalSiswa > 0 ? (k.jumlah / totalSiswa * 100).toFixed(1) : 0
                return (
                  <div key={k.kota_kabupaten}>
                    <div style={{display:'flex', justifyContent:'space-between', marginBottom:'0.3rem'}}>
                      <span style={{fontWeight:500}}>{k.kota_kabupaten}</span>
                      <span style={{color:'var(--text-light)'}}>{k.jumlah} siswa ({pct}%)</span>
                    </div>
                    <div style={{background:'var(--extra-light)', borderRadius:4, height:8}}>
                      <div style={{width:`${pct}%`, background:'var(--primary-color)', borderRadius:4, height:'100%'}} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* List sekolah */}
        <div className="card">
          <div className="card-header"><h3>Daftar Sekolah</h3></div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Sekolah</th><th>Kota</th><th>Siswa</th><th>Status</th></tr>
              </thead>
              <tbody>
                {data?.sekolah?.map(s => (
                  <tr key={s.id_sekolah}>
                    <td>{s.nama_sekolah}</td>
                    <td>{s.kota_kabupaten}</td>
                    <td>{s.jumlah_siswa}</td>
                    <td>
                      <span className={`badge badge-${s.status_verifikasi === 'terverifikasi' ? 'success' : 'warning'}`}>
                        {s.status_verifikasi}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
