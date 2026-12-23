import { useEffect, useState } from 'react'
import api from '../../services/api'

const LEVEL_ORDER = { belum: 0, dasar: 1, mahir: 2, ahli: 3 }
const LEVEL_COLOR = { belum: '#e2e8f0', dasar: '#93c5fd', mahir: '#fbbf24', ahli: '#34d399' }
const LEVEL_LABEL = { belum: 'Belum', dasar: 'Dasar', mahir: 'Mahir', ahli: 'Ahli' }

export default function JalurKemandirian() {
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
    api.get(`/api/orangtua/jalur?id_siswa=${id}`)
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

      {/* Legend */}
      <div className="mobile-legend-row">
        {Object.entries(LEVEL_LABEL).map(([k, v]) => (
          <div key={k} className="mobile-legend-item">
            <div className="mobile-legend-dot" style={{background: LEVEL_COLOR[k]}}></div>
            <span>{v}</span>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="mobile-loading"><div className="mobile-spinner"></div></div>
      ) : !data?.jalur?.length ? (
        <div className="mobile-empty-state">
          <i className="ri-route-line"></i>
          <p>Belum ada data jalur kemandirian</p>
        </div>
      ) : (
        <div>
          {/* Info anak */}
          {data.siswa && (
            <div className="mobile-jalur-hero">
              <div className="mobile-jalur-avatar">{data.siswa.nama_lengkap?.charAt(0)}</div>
              <div>
                <div className="mobile-jalur-name">{data.siswa.nama_lengkap}</div>
                <div className="mobile-jalur-meta">{data.siswa.kategori_disabilitas} • {data.siswa.kelas}</div>
              </div>
            </div>
          )}

          {/* Skill cards */}
          {data.jalur.map(j => {
            const pct = Math.round((LEVEL_ORDER[j.level_max] / 3) * 100)
            return (
              <div key={j.id_keterampilan} className="mobile-jalur-card">
                <div className="mobile-jalur-card-top">
                  <div>
                    <div className="mobile-jalur-skill">{j.nama_keterampilan}</div>
                    <div className="mobile-jalur-kategori">{j.kategori} • {j.jumlah_sesi} sesi</div>
                  </div>
                  <span className="mobile-level-badge" style={
                    {background: LEVEL_COLOR[j.level_max], color: j.level_max === 'belum' ? '#64748b' : 'white'}
                  }>
                    {LEVEL_LABEL[j.level_max]}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="mobile-jalur-bar">
                  <div className="mobile-jalur-bar-fill"
                    style={{width:`${pct}%`, background: LEVEL_COLOR[j.level_max]}} />
                </div>
                {/* Level steps */}
                <div className="mobile-jalur-steps">
                  {['belum','dasar','mahir','ahli'].map(l => (
                    <div key={l} className={`mobile-jalur-step ${LEVEL_ORDER[j.level_max] >= LEVEL_ORDER[l] ? 'done' : ''}`}
                      style={LEVEL_ORDER[j.level_max] >= LEVEL_ORDER[l] ? {background: LEVEL_COLOR[l]} : {}}>
                      {l === j.level_max && <i className="ri-check-line"></i>}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
