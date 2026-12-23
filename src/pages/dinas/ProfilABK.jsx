import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'

const LEVEL_COLOR = { belum: '#94a3b8', dasar: '#3b82f6', mahir: '#f59e0b', ahli: '#10b981' }
const TAHAP_COLOR = { direkomendasikan: '#3b82f6', wawancara: '#f59e0b', penawaran: '#8b5cf6', diterima: '#10b981', ditolak: '#ef4444' }

export default function ProfilABK() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData]   = useState(null)
  const [tab, setTab]     = useState('log')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/api/dinas/siswa/${id}`).then(r => setData(r.data.data)).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="loading">Memuat...</div>
  if (!data)   return <div className="empty-state">Siswa tidak ditemukan</div>

  return (
    <div>
      <button className="btn btn-outline btn-sm" onClick={() => navigate(-1)} style={{marginBottom:'1rem'}}>
        <i className="ri-arrow-left-line"></i> Kembali
      </button>

      <div className="card profil-header" style={{marginBottom:'1.5rem'}}>
        <div className="profil-avatar">{data.nama_lengkap?.charAt(0)}</div>
        <div className="profil-info">
          <h2>{data.nama_lengkap}</h2>
          <p style={{color:'var(--text-light)'}}>
            {data.kategori_disabilitas} &bull; {data.kelas} &bull; {data.nama_sekolah}
          </p>
          <p style={{color:'var(--text-light)', fontSize:'0.85rem'}}>{data.kota_kabupaten}</p>
        </div>
        <div>
          <span className={`badge badge-${data.status === 'aktif' ? 'success' : 'warning'}`}>{data.status}</span>
        </div>
      </div>

      <div className="tabs" style={{marginBottom:'1.5rem'}}>
        {[
          {key:'log',       label:'Log Aktivitas'},
          {key:'kompetensi',label:'Kompetensi'},
          {key:'pengajuan', label:'Pengajuan'},
          {key:'pipeline',  label:'Pipeline'},
        ].map(t => (
          <button key={t.key} className={`tab-btn ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'log' && (
        <div className="card">
          {!data.log_aktivitas?.length ? <p className="empty-state">Belum ada log</p> : (
            <div className="log-list">
              {data.log_aktivitas.map(l => (
                <div key={l.id_log} className="log-item">
                  <div className="log-date">{l.tanggal_sesi}</div>
                  <div className="log-content">
                    <span style={{fontWeight:500}}>{l.nama_keterampilan}</span>
                    <span className="badge" style={{background: LEVEL_COLOR[l.level_tercapai], color:'white', marginLeft:'0.5rem'}}>{l.level_tercapai}</span>
                    <span className={`badge badge-${l.status_validasi === 'tervalidasi' ? 'success' : 'warning'}`} style={{marginLeft:'0.25rem'}}>{l.status_validasi}</span>
                    <div style={{fontSize:'0.85rem', color:'var(--text-light)', marginTop:'0.25rem'}}>Oleh: {l.nama_guru}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'kompetensi' && (
        <div className="card">
          {!data.kompetensi_tervalidasi?.length ? <p className="empty-state">Belum ada kompetensi tervalidasi</p> : (
            <div className="grid grid-2">
              {data.kompetensi_tervalidasi.map(v => (
                <div key={v.id_validasi} className="kompetensi-card">
                  <div style={{display:'flex', justifyContent:'space-between'}}>
                    <span style={{fontWeight:600}}>{v.nama_keterampilan}</span>
                    <span className="badge" style={{background: LEVEL_COLOR[v.level_tercapai], color:'white'}}>{v.level_tercapai}</span>
                  </div>
                  <div style={{fontSize:'0.8rem', color:'var(--text-light)', marginTop:'0.25rem'}}>
                    {v.tanggal_validasi?.split(' ')[0]} &bull; {v.nama_validator}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'pengajuan' && (
        <div className="card">
          {!data.pengajuan?.length ? <p className="empty-state">Belum ada pengajuan</p> : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Tanggal</th><th>Guru</th><th>Keterangan</th><th>Status</th></tr></thead>
                <tbody>
                  {data.pengajuan.map(p => (
                    <tr key={p.id_pengajuan}>
                      <td>{p.tanggal_pengajuan?.split(' ')[0]}</td>
                      <td>{p.nama_guru}</td>
                      <td>{p.keterangan || '-'}</td>
                      <td><span className={`badge badge-${p.status === 'diterima' ? 'success' : p.status === 'dikembalikan' ? 'danger' : 'warning'}`}>{p.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'pipeline' && (
        <div className="card">
          {!data.pipeline?.length ? <p className="empty-state">Belum ada pipeline</p> : (
            data.pipeline.map((p, i) => (
              <div key={i} className="pipeline-item" style={{display:'flex', justifyContent:'space-between', padding:'0.75rem', borderBottom:'1px solid var(--border)'}}>
                <div>
                  <div style={{fontWeight:500}}>{p.nama_perusahaan || 'Tanpa perusahaan'}</div>
                  {p.judul_posisi && <div style={{fontSize:'0.85rem', color:'var(--text-light)'}}>{p.judul_posisi}</div>}
                </div>
                <span className="badge" style={{background: TAHAP_COLOR[p.status_tahap], color:'white'}}>{p.status_tahap}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
