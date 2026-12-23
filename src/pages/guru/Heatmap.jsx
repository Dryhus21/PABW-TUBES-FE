import { useEffect, useState } from 'react'
import api from '../../services/api'

const LEVEL_ORDER = { belum: 0, dasar: 1, mahir: 2, ahli: 3 }
const LEVEL_COLORS = ['#e2e8f0', '#93c5fd', '#fbbf24', '#34d399']

export default function Heatmap() {
  const [data, setData]     = useState([])
  const [siswaList, setSiswaList] = useState([])
  const [skillList, setSkillList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/guru/heatmap').then(r => {
      const rows = r.data.data || []
      setData(rows)
      setSiswaList([...new Map(rows.map(r => [r.id_siswa, { id: r.id_siswa, nama: r.nama_siswa }])).values()])
      setSkillList([...new Map(rows.map(r => [r.id_keterampilan, r.nama_keterampilan])).values()])
    }).finally(() => setLoading(false))
  }, [])

  const getLevel = (id_siswa, nama_skill) => {
    const row = data.find(d => d.id_siswa == id_siswa && d.nama_keterampilan === nama_skill)
    return row?.level_max || 'belum'
  }

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Skill Heatmap Kelas</h1>
          <p className="page-subtitle">Visualisasi progress keterampilan seluruh siswa</p>
        </div>
      </div>

      <div className="card" style={{overflowX:'auto'}}>
        <div style={{display:'flex', gap:'1rem', marginBottom:'1rem', flexWrap:'wrap'}}>
          {[{l:'Belum',c:LEVEL_COLORS[0]},{l:'Dasar',c:LEVEL_COLORS[1]},{l:'Mahir',c:LEVEL_COLORS[2]},{l:'Ahli',c:LEVEL_COLORS[3]}].map(lg => (
            <div key={lg.l} style={{display:'flex', alignItems:'center', gap:'0.4rem'}}>
              <div style={{width:16, height:16, borderRadius:4, background:lg.c}}></div>
              <span style={{fontSize:'0.85rem'}}>{lg.l}</span>
            </div>
          ))}
        </div>

        {siswaList.length === 0 ? (
          <p className="empty-state">Belum ada data aktivitas</p>
        ) : (
          <table className="heatmap-table">
            <thead>
              <tr>
                <th style={{minWidth:150}}>Siswa</th>
                {skillList.map(s => (
                  <th key={s} style={{minWidth:120, textAlign:'center', fontSize:'0.8rem'}}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {siswaList.map(siswa => (
                <tr key={siswa.id}>
                  <td>
                    <div style={{display:'flex', alignItems:'center', gap:'0.5rem'}}>
                      <div className="avatar-sm">{siswa.nama?.charAt(0)}</div>
                      <span>{siswa.nama}</span>
                    </div>
                  </td>
                  {skillList.map(skill => {
                    const level = getLevel(siswa.id, skill)
                    const color = LEVEL_COLORS[LEVEL_ORDER[level] || 0]
                    return (
                      <td key={skill} style={{textAlign:'center'}}>
                        <div className="heatmap-cell" style={{background: color}} title={`${siswa.nama} - ${skill}: ${level}`}>
                          {level !== 'belum' && <span style={{fontSize:'0.7rem', fontWeight:600}}>{level[0].toUpperCase()}</span>}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
