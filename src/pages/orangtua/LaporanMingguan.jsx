import { useEffect, useState } from 'react'
import api from '../../services/api'

const LEVEL_COLOR = { belum: '#94a3b8', dasar: '#3b82f6', mahir: '#f59e0b', ahli: '#10b981' }
const LEVEL_LABEL = { belum: 'Belum', dasar: 'Dasar', mahir: 'Mahir', ahli: 'Ahli' }

export default function LaporanMingguan() {
  const [anak, setAnak]     = useState([])
  const [data, setData]     = useState(null)
  const [selected, setSelected] = useState('')
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    api.get('/api/orangtua/anak').then(r => {
      const list = r.data.data || []
      setAnak(list)
      if (list.length > 0) load(list[0].id_siswa)
    })
  }, [])

  const load = (id) => {
    setSelected(id)
    setLoading(true)
    api.get(`/api/orangtua/laporan?id_siswa=${id}`)
      .then(r => setData(r.data.data))
      .finally(() => setLoading(false))
  }

  return (
    <div className="mobile-page">
      {/* Selector anak */}
      {anak.length > 1 && (
        <div className="mobile-chip-row">
          {anak.map(a => (
            <button key={a.id_siswa}
              className={`mobile-chip ${selected == a.id_siswa ? 'active' : ''}`}
              onClick={() => load(a.id_siswa)}>
              {a.nama_lengkap.split(' ')[0]}
            </button>
          ))}
        </div>
      )}

      <div className="mobile-laporan-week">
        <i className="ri-calendar-week-line"></i> Laporan 7 Hari Terakhir
      </div>

      {loading ? (
        <div className="mobile-loading"><div className="mobile-spinner"></div></div>
      ) : data && (
        <>
          {/* Summary cards */}
          <div className="mobile-stats-row">
            <div className="mobile-stat-box">
              <div className="mobile-stat-val">{data.total_sesi}</div>
              <div className="mobile-stat-lbl">Sesi Latihan</div>
            </div>
            <div className="mobile-stat-box">
              <div className="mobile-stat-val" style={{color:'var(--success)'}}>{data.tervalidasi}</div>
              <div className="mobile-stat-lbl">Divalidasi</div>
            </div>
            <div className="mobile-stat-box">
              <div className="mobile-stat-val" style={{color:'var(--primary-color)'}}>
                {data.skill_summary?.length ?? 0}
              </div>
              <div className="mobile-stat-lbl">Keterampilan</div>
            </div>
          </div>

          {/* Skill summary */}
          {data.skill_summary?.length > 0 && (
            <div>
              <h3 className="mobile-section-title">Ringkasan Keterampilan</h3>
              {data.skill_summary.map(s => (
                <div key={s.nama} className="mobile-skill-summary-card">
                  <div className="mobile-skill-summary-top">
                    <span className="mobile-skill-nama">{s.nama}</span>
                    <span className="mobile-level-badge" style={{background: LEVEL_COLOR[s.level_max]}}>
                      {LEVEL_LABEL[s.level_max]}
                    </span>
                  </div>
                  <div className="mobile-skill-sesi">{s.sesi} sesi latihan minggu ini</div>
                  <div className="mobile-skill-bar">
                    <div className="mobile-skill-bar-fill"
                      style={{width:`${([0,1,2,3][['belum','dasar','mahir','ahli'].indexOf(s.level_max)] / 3) * 100}%`,
                        background: LEVEL_COLOR[s.level_max]}} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Log detail */}
          <h3 className="mobile-section-title">Detail Aktivitas</h3>
          {data.log_detail?.length === 0 ? (
            <div className="mobile-empty-state">
              <i className="ri-calendar-line"></i>
              <p>Tidak ada aktivitas minggu ini</p>
            </div>
          ) : (
            <div className="mobile-feed-list">
              {data.log_detail.map(l => (
                <div key={l.id_log} className="mobile-log-item">
                  <div className="mobile-log-date">{l.tanggal_sesi}</div>
                  <div className="mobile-log-content">
                    <div className="mobile-log-skill">{l.nama_keterampilan}</div>
                    <div style={{display:'flex', gap:'0.4rem', flexWrap:'wrap', marginTop:'0.25rem'}}>
                      <span className="mobile-level-badge" style={{background: LEVEL_COLOR[l.level_tercapai]}}>
                        {LEVEL_LABEL[l.level_tercapai]}
                      </span>
                      <span className={`mobile-status-badge ${l.status_validasi === 'tervalidasi' ? 'validated' : 'pending'}`}>
                        {l.status_validasi === 'tervalidasi' ? '✓ Tervalidasi' : 'Menunggu'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
