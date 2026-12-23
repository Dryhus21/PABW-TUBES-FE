import { useEffect, useState } from 'react'
import api from '../../services/api'

const DIFF_COLOR = { dasar: '#3b82f6', menengah: '#f59e0b', lanjut: '#ef4444' }

export default function ModulAjar() {
  const [modul, setModul]   = useState([])
  const [selected, setSelected] = useState(null)
  const [keterampilan, setKeterampilan] = useState([])
  const [filterSkill, setFilterSkill] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/api/guru/modul'),
      api.get('/api/guru/keterampilan'),
    ]).then(([m, k]) => {
      setModul(m.data.data || [])
      setKeterampilan(k.data.data || [])
    }).finally(() => setLoading(false))
  }, [])

  const selectModul = async (m) => {
    const res = await api.get(`/api/guru/modul/${m.id_modul}`)
    setSelected(res.data.data)
  }

  const filtered = filterSkill ? modul.filter(m => m.id_keterampilan == filterSkill) : modul

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Modul Ajar</h1>
          <p className="page-subtitle">Panduan pengajaran keterampilan vokasional</p>
        </div>
      </div>

      <div className="grid grid-2" style={{gap:'1.5rem'}}>
        <div>
          <div className="card" style={{marginBottom:'1rem'}}>
            <select className="form-control" value={filterSkill} onChange={e => setFilterSkill(e.target.value)}>
              <option value="">Semua Keterampilan</option>
              {keterampilan.map(k => (
                <option key={k.id_keterampilan} value={k.id_keterampilan}>{k.nama_keterampilan}</option>
              ))}
            </select>
          </div>

          <div style={{display:'flex', flexDirection:'column', gap:'0.75rem'}}>
            {filtered.length === 0 ? (
              <p className="empty-state">Tidak ada modul</p>
            ) : (
              filtered.map(m => (
                <div key={m.id_modul}
                  className={`modul-item card ${selected?.id_modul === m.id_modul ? 'selected' : ''}`}
                  onClick={() => selectModul(m)}
                  style={{cursor:'pointer', border: selected?.id_modul === m.id_modul ? '2px solid var(--primary-color)' : '2px solid transparent'}}
                >
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
                    <div>
                      <div style={{fontWeight:600}}>{m.judul_modul}</div>
                      <div style={{fontSize:'0.85rem', color:'var(--text-light)'}}>{m.nama_keterampilan}</div>
                    </div>
                    <span className="badge" style={{background: DIFF_COLOR[m.tingkat_kesulitan], color:'white'}}>
                      {m.tingkat_kesulitan}
                    </span>
                  </div>
                  {m.relevansi_industri && (
                    <div style={{marginTop:'0.5rem', fontSize:'0.8rem', color:'var(--text-light)'}}>
                      <i className="ri-building-line"></i> {m.relevansi_industri}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          {selected ? (
            <div className="card">
              <h3 style={{marginBottom:'0.5rem'}}>{selected.judul_modul}</h3>
              <div style={{display:'flex', gap:'0.5rem', marginBottom:'1rem'}}>
                <span className="badge badge-info">{selected.nama_keterampilan}</span>
                <span className="badge" style={{background: DIFF_COLOR[selected.tingkat_kesulitan], color:'white'}}>
                  {selected.tingkat_kesulitan}
                </span>
              </div>
              {selected.deskripsi && <p style={{color:'var(--text-light)', marginBottom:'1rem'}}>{selected.deskripsi}</p>}
              {selected.relevansi_industri && (
                <p style={{fontSize:'0.85rem', marginBottom:'1.5rem'}}>
                  <i className="ri-building-line"></i> Relevan untuk: {selected.relevansi_industri}
                </p>
              )}

              <h4 style={{marginBottom:'0.75rem'}}>Langkah-langkah Pengajaran</h4>
              {!selected.langkah?.length ? (
                <p className="empty-state">Belum ada langkah</p>
              ) : (
                <div className="langkah-list">
                  {selected.langkah.sort((a,b) => a.urutan - b.urutan).map(l => (
                    <div key={l.id_langkah} className="langkah-item">
                      <div className="langkah-num">{l.urutan}</div>
                      <div className="langkah-content">
                        <div className="langkah-title">{l.judul_langkah}</div>
                        {l.deskripsi && <p className="langkah-desc">{l.deskripsi}</p>}
                        {l.tip_guru && (
                          <div className="tip-guru">
                            <i className="ri-lightbulb-line"></i> <strong>Tip Guru:</strong> {l.tip_guru}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="card">
              <div className="empty-state">
                <i className="ri-book-open-line" style={{fontSize:'3rem', color:'var(--extra-light)'}}></i>
                <p>Pilih modul untuk melihat detail</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
