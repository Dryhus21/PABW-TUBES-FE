import { useEffect, useState } from 'react'
import api from '../../services/api'

const LEVEL_COLOR = { belum: '#94a3b8', dasar: '#3b82f6', mahir: '#f59e0b', ahli: '#10b981' }
const LEVEL_LABEL = { belum: 'Belum', dasar: 'Dasar', mahir: 'Mahir', ahli: 'Ahli' }
const TAHAP_COLOR = { direkomendasikan:'#3b82f6', wawancara:'#f59e0b', penawaran:'#8b5cf6', diterima:'#10b981', ditolak:'#ef4444' }

export default function ProfilAnak() {
  const [anak, setAnak]         = useState([])
  const [selected, setSelected] = useState(null)
  const [detail, setDetail]     = useState(null)
  const [tab, setTab]           = useState('kompetensi')
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    api.get('/api/orangtua/anak').then(r => {
      const list = r.data.data || []
      setAnak(list)
      if (list.length > 0) loadDetail(list[0].id_siswa)
    }).finally(() => setLoading(false))
  }, [])

  const loadDetail = (id) => {
    setSelected(id)
    api.get(`/api/orangtua/anak/${id}`).then(r => setDetail(r.data.data))
  }

  if (loading) return <div className="mobile-loading"><div className="mobile-spinner"></div></div>

  return (
    <div className="mobile-page">
      {/* Selector anak */}
      {anak.length > 1 && (
        <div className="mobile-chip-row">
          {anak.map(a => (
            <button key={a.id_siswa}
              className={`mobile-chip ${selected == a.id_siswa ? 'active' : ''}`}
              onClick={() => loadDetail(a.id_siswa)}>
              {a.nama_lengkap.split(' ')[0]}
            </button>
          ))}
        </div>
      )}

      {detail && (
        <>
          {/* Hero card */}
          <div className="mobile-profil-hero">
            <div className="mobile-profil-hero-avatar">{detail.nama_lengkap?.charAt(0)}</div>
            <h2 className="mobile-profil-hero-name">{detail.nama_lengkap}</h2>
            <p className="mobile-profil-hero-meta">{detail.kategori_disabilitas}</p>
            <p className="mobile-profil-hero-meta">{detail.kelas} • {detail.nama_sekolah}</p>
            <div className="mobile-profil-badges">
              <span className="mobile-badge-green">{detail.status}</span>
              {detail.tahun_masuk && <span className="mobile-badge-blue">Masuk {detail.tahun_masuk}</span>}
            </div>
          </div>

          {/* Stats row */}
          <div className="mobile-stats-row">
            <div className="mobile-stat-box">
              <div className="mobile-stat-val">{detail.kompetensi_tervalidasi?.length ?? 0}</div>
              <div className="mobile-stat-lbl">Kompetensi</div>
            </div>
            <div className="mobile-stat-box">
              <div className="mobile-stat-val">{detail.pipeline?.length ?? 0}</div>
              <div className="mobile-stat-lbl">Pipeline</div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mobile-tab-row">
            <button className={`mobile-tab ${tab==='kompetensi'?'active':''}`} onClick={()=>setTab('kompetensi')}>Kompetensi</button>
            <button className={`mobile-tab ${tab==='pipeline'?'active':''}`} onClick={()=>setTab('pipeline')}>Status Kerja</button>
          </div>

          {tab === 'kompetensi' && (
            <div>
              {!detail.kompetensi_tervalidasi?.length ? (
                <div className="mobile-empty-state"><i className="ri-shield-line"></i><p>Belum ada kompetensi tervalidasi</p></div>
              ) : (
                detail.kompetensi_tervalidasi.map(v => (
                  <div key={v.id_validasi} className="mobile-kompetensi-card">
                    <div className="mobile-kompetensi-top">
                      <span className="mobile-kompetensi-nama">{v.nama_keterampilan}</span>
                      <span className="mobile-level-badge" style={{background: LEVEL_COLOR[v.level_tercapai]}}>
                        {LEVEL_LABEL[v.level_tercapai]}
                      </span>
                    </div>
                    <div className="mobile-kompetensi-validator">
                      <i className="ri-shield-check-fill" style={{color:'var(--success)'}}></i>
                      Divalidasi oleh {v.nama_validator} • {v.tanggal_validasi?.split(' ')[0]}
                    </div>
                    {v.catatan_validasi && (
                      <div className="mobile-kompetensi-catatan">{v.catatan_validasi}</div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'pipeline' && (
            <div>
              {!detail.pipeline?.length ? (
                <div className="mobile-empty-state"><i className="ri-briefcase-line"></i><p>Belum ada pengajuan ke mitra</p></div>
              ) : (
                detail.pipeline.map((p, i) => (
                  <div key={i} className="mobile-pipeline-card">
                    <div className="mobile-pipeline-top">
                      <div>
                        <div className="mobile-pipeline-nama">{p.nama_perusahaan || 'Menunggu pencocokan'}</div>
                        {p.judul_posisi && <div className="mobile-pipeline-posisi">{p.judul_posisi}</div>}
                      </div>
                      <span className="mobile-level-badge" style={{background: TAHAP_COLOR[p.status_tahap]}}>
                        {p.status_tahap}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
