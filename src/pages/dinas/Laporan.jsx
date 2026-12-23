import { useEffect, useState } from 'react'
import api from '../../services/api'

const TAHAP_COLOR = { direkomendasikan:'#3b82f6', wawancara:'#f59e0b', penawaran:'#8b5cf6', diterima:'#10b981', ditolak:'#ef4444' }

export default function Laporan() {
  const [data, setData]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/dinas/laporan').then(r => setData(r.data.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Laporan & Riwayat</h1>
          <p className="page-subtitle">Rekap penyaluran ABK ke mitra industri</p>
        </div>
      </div>

      <div className="grid grid-2" style={{marginBottom:'2rem'}}>
        <div className="stat-card">
          <div className="stat-value">{data?.total_mitra || 0}</div>
          <div className="stat-label">Mitra Aktif</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{data?.total_lowongan || 0}</div>
          <div className="stat-label">Lowongan Buka</div>
        </div>
      </div>

      {/* Summary pipeline per status */}
      <div className="card" style={{marginBottom:'1.5rem'}}>
        <div className="card-header"><h3>Ringkasan Pipeline per Status</h3></div>
        <div style={{display:'flex', gap:'1rem', flexWrap:'wrap'}}>
          {Object.entries(data?.pipeline_summary || {}).map(([status, jumlah]) => (
            <div key={status} style={{textAlign:'center', padding:'1rem 1.5rem', background:'var(--bg-soft)', borderRadius:12, minWidth:120}}>
              <div style={{fontSize:'1.75rem', fontWeight:700, color: TAHAP_COLOR[status] || 'var(--primary-color)'}}>{jumlah}</div>
              <div style={{fontSize:'0.85rem', color:'var(--text-light)', marginTop:'0.25rem'}}>{status}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabel pipeline detail */}
      <div className="card">
        <div className="card-header"><h3>Detail Riwayat Pipeline</h3></div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr><th>Siswa</th><th>Disabilitas</th><th>Perusahaan</th><th>Posisi</th><th>Match</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data?.pipeline_detail?.length === 0 ? (
                <tr><td colSpan={6} style={{textAlign:'center', padding:'2rem', color:'var(--text-light)'}}>Belum ada data</td></tr>
              ) : (
                data?.pipeline_detail?.map(p => (
                  <tr key={p.id_pipeline}>
                    <td>{p.nama_siswa}</td>
                    <td><span className="badge badge-info">{p.kategori_disabilitas || '-'}</span></td>
                    <td>{p.nama_perusahaan || '-'}</td>
                    <td>{p.judul_posisi || '-'}</td>
                    <td>{p.persentase_match ? `${p.persentase_match}%` : '-'}</td>
                    <td>
                      <span className="badge" style={{background: TAHAP_COLOR[p.status_tahap], color:'white'}}>
                        {p.status_tahap}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
