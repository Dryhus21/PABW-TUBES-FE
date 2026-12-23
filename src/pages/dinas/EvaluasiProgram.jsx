import { useEffect, useState } from 'react'
import api from '../../services/api'

const STATUS_COLOR = {
  aktif:      { bg: '#d1fae5', color: '#065f46' },
  selesai:    { bg: '#dbeafe', color: '#1e40af' },
  dibatalkan: { bg: '#fee2e2', color: '#991b1b' },
}
const STATUS_LABEL = { aktif: 'Aktif', selesai: 'Selesai', dibatalkan: 'Dibatalkan' }

export default function EvaluasiProgram() {
  const [program, setProgram]     = useState([])
  const [selected, setSelected]   = useState(null)
  const [evalData, setEvalData]   = useState(null)
  const [evalLoading, setEvalLoading] = useState(false)
  const [showForm, setShowForm]   = useState(false)
  const [keterampilan, setKeterampilan] = useState([])
  const [form, setForm] = useState({
    nama_program: '', id_keterampilan: '', deskripsi: '',
    target_peserta: '', tanggal_mulai: '', tanggal_selesai: ''
  })
  const [saving, setSaving]   = useState(false)
  const [loading, setLoading] = useState(true)

  const load = () => {
    Promise.all([
      api.get('/api/dinas/program'),
      api.get('/api/dinas/keterampilan'),
    ]).then(([p, k]) => {
      setProgram(p.data.data || [])
      setKeterampilan(k.data.data || [])
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const selectProgram = async (p) => {
    setSelected(p)
    setEvalData(null)
    setEvalLoading(true)
    try {
      const res = await api.get(`/api/dinas/program/${p.id_program}/evaluasi`)
      setEvalData(res.data.data)
    } finally { setEvalLoading(false) }
  }

  const submitProgram = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/api/dinas/program', form)
      setShowForm(false)
      setForm({ nama_program:'', id_keterampilan:'', deskripsi:'', target_peserta:'', tanggal_mulai:'', tanggal_selesai:'' })
      load()
    } catch (err) { alert(err.response?.data?.message || 'Gagal') } finally { setSaving(false) }
  }

  if (loading) return <div className="loading">Memuat...</div>

  const persen = evalData?.persen_keberhasilan ?? 0

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Evaluasi Program Pelatihan</h1>
          <p className="page-subtitle">{program.length} program terdaftar</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <i className="ri-add-line"></i> Buat Program
        </button>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'340px 1fr', gap:'1.5rem', alignItems:'start'}}>
        {/* Kolom kiri — daftar program */}
        <div style={{display:'flex', flexDirection:'column', gap:'0.75rem'}}>
          {program.length === 0 && (
            <div className="card">
              <div className="empty-state">
                <i className="ri-book-2-line" style={{fontSize:'2.5rem', color:'var(--extra-light)'}}></i>
                <p>Belum ada program</p>
              </div>
            </div>
          )}
          {program.map(p => {
            const sc = STATUS_COLOR[p.status] || STATUS_COLOR.aktif
            const isActive = selected?.id_program === p.id_program
            return (
              <div key={p.id_program}
                onClick={() => selectProgram(p)}
                style={{
                  background: 'rgba(255,255,255,.62)',
                  backdropFilter: 'blur(14px)',
                  border: isActive ? '2px solid var(--primary-color)' : '1px solid rgba(255,255,255,.8)',
                  borderRadius: 16,
                  padding: '1rem 1.25rem',
                  boxShadow: 'var(--shadow)',
                  cursor: 'pointer',
                  transition: '0.2s',
                }}
              >
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.4rem'}}>
                  <div style={{fontWeight:600, fontSize:'0.95rem', color:'var(--text-dark)', flex:1, marginRight:'0.5rem'}}>
                    {p.nama_program}
                  </div>
                  <span style={{
                    background: sc.bg, color: sc.color,
                    padding: '2px 10px', borderRadius: 999,
                    fontSize: '0.72rem', fontWeight: 600, whiteSpace:'nowrap'
                  }}>
                    {STATUS_LABEL[p.status] || p.status}
                  </span>
                </div>
                {p.nama_keterampilan && (
                  <div style={{fontSize:'0.8rem', color:'var(--primary-color)', fontWeight:500, marginBottom:'0.3rem'}}>
                    <i className="ri-tools-line" style={{marginRight:4}}></i>{p.nama_keterampilan}
                  </div>
                )}
                <div style={{fontSize:'0.78rem', color:'var(--text-light)'}}>
                  <i className="ri-calendar-line" style={{marginRight:4}}></i>
                  {p.tanggal_mulai || '-'} s/d {p.tanggal_selesai || '-'}
                </div>
                <div style={{fontSize:'0.78rem', color:'var(--text-light)', marginTop:2}}>
                  <i className="ri-group-line" style={{marginRight:4}}></i>
                  Target: {p.target_peserta || '-'} peserta
                </div>
              </div>
            )
          })}
        </div>

        {/* Kolom kanan — detail evaluasi */}
        <div>
          {!selected && (
            <div className="card" style={{textAlign:'center', padding:'4rem 2rem'}}>
              <i className="ri-bar-chart-2-line" style={{fontSize:'3.5rem', color:'var(--extra-light)'}}></i>
              <p style={{color:'var(--text-light)', marginTop:'1rem'}}>Pilih program untuk melihat evaluasi</p>
            </div>
          )}

          {selected && evalLoading && (
            <div className="card" style={{textAlign:'center', padding:'4rem'}}>
              <div className="loading">Memuat evaluasi...</div>
            </div>
          )}

          {selected && evalData && !evalLoading && (
            <div style={{display:'flex', flexDirection:'column', gap:'1.25rem'}}>
              {/* Header program */}
              <div className="card">
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.75rem'}}>
                  <div>
                    <h2 style={{fontSize:'1.25rem', fontWeight:700, color:'var(--text-dark)', marginBottom:'0.25rem'}}>
                      {evalData.nama_program}
                    </h2>
                    <span style={{
                      background: STATUS_COLOR[evalData.status]?.bg || '#e5e5e5',
                      color: STATUS_COLOR[evalData.status]?.color || '#737373',
                      padding: '3px 12px', borderRadius: 999, fontSize:'0.78rem', fontWeight:600
                    }}>
                      {STATUS_LABEL[evalData.status] || evalData.status}
                    </span>
                  </div>
                </div>
                {evalData.deskripsi && (
                  <p style={{color:'var(--text-light)', fontSize:'0.9rem', lineHeight:1.6}}>{evalData.deskripsi}</p>
                )}
                <div style={{display:'flex', gap:'1.5rem', marginTop:'0.75rem', flexWrap:'wrap'}}>
                  <div style={{fontSize:'0.82rem', color:'var(--text-light)'}}>
                    <i className="ri-calendar-line" style={{marginRight:4}}></i>
                    {evalData.tanggal_mulai || '-'} s/d {evalData.tanggal_selesai || '-'}
                  </div>
                  {evalData.nama_keterampilan && (
                    <div style={{fontSize:'0.82rem', color:'var(--primary-color)', fontWeight:500}}>
                      <i className="ri-tools-line" style={{marginRight:4}}></i>{evalData.nama_keterampilan}
                    </div>
                  )}
                </div>
              </div>

              {/* Stat cards */}
              <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1rem'}}>
                <div className="card" style={{textAlign:'center', padding:'1.25rem 0.75rem'}}>
                  <div style={{width:44,height:44,borderRadius:12,background:'#ede9fe',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 0.5rem',fontSize:'1.3rem'}}>
                    <i className="ri-group-line" style={{color:'#7c3aed'}}></i>
                  </div>
                  <div style={{fontSize:'1.8rem', fontWeight:700, color:'var(--text-dark)', lineHeight:1}}>
                    {evalData.target_peserta || 0}
                  </div>
                  <div style={{fontSize:'0.78rem', color:'var(--text-light)', marginTop:4}}>Target Peserta</div>
                </div>
                <div className="card" style={{textAlign:'center', padding:'1.25rem 0.75rem'}}>
                  <div style={{width:44,height:44,borderRadius:12,background:'#dbeafe',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 0.5rem',fontSize:'1.3rem'}}>
                    <i className="ri-user-follow-line" style={{color:'#1d4ed8'}}></i>
                  </div>
                  <div style={{fontSize:'1.8rem', fontWeight:700, color:'var(--text-dark)', lineHeight:1}}>
                    {evalData.peserta_aktual}
                  </div>
                  <div style={{fontSize:'0.78rem', color:'var(--text-light)', marginTop:4}}>Peserta Aktual</div>
                </div>
                <div className="card" style={{textAlign:'center', padding:'1.25rem 0.75rem'}}>
                  <div style={{width:44,height:44,borderRadius:12,background:'#d1fae5',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 0.5rem',fontSize:'1.3rem'}}>
                    <i className="ri-medal-line" style={{color:'#059669'}}></i>
                  </div>
                  <div style={{fontSize:'1.8rem', fontWeight:700, color:'var(--success)', lineHeight:1}}>
                    {evalData.peserta_lulus}
                  </div>
                  <div style={{fontSize:'0.78rem', color:'var(--text-light)', marginTop:4}}>Peserta Lulus</div>
                </div>
                <div className="card" style={{textAlign:'center', padding:'1.25rem 0.75rem'}}>
                  <div style={{width:44,height:44,borderRadius:12,background:'#fef3c7',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 0.5rem',fontSize:'1.3rem'}}>
                    <i className="ri-percent-line" style={{color:'#d97706'}}></i>
                  </div>
                  <div style={{fontSize:'1.8rem', fontWeight:700, color:'var(--primary-color)', lineHeight:1}}>
                    {persen}%
                  </div>
                  <div style={{fontSize:'0.78rem', color:'var(--text-light)', marginTop:4}}>Keberhasilan</div>
                </div>
              </div>

              {/* Progress keberhasilan */}
              <div className="card">
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.75rem'}}>
                  <span style={{fontWeight:600, fontSize:'0.95rem'}}>Tingkat Keberhasilan Program</span>
                  <span style={{color:'var(--primary-color)', fontWeight:700, fontSize:'1.1rem'}}>{persen}%</span>
                </div>
                <div style={{background:'var(--extra-light)', borderRadius:8, height:14, overflow:'hidden'}}>
                  <div style={{
                    width: `${persen}%`,
                    background: persen >= 75
                      ? 'linear-gradient(90deg, #10b981, #059669)'
                      : persen >= 50
                        ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                        : 'linear-gradient(90deg, #ef4444, #dc2626)',
                    borderRadius: 8,
                    height: '100%',
                    transition: 'width 0.6s ease',
                  }} />
                </div>
                <div style={{display:'flex', justifyContent:'space-between', marginTop:'0.5rem', fontSize:'0.75rem', color:'var(--text-light)'}}>
                  <span>0%</span>
                  <span style={{color: persen >= 75 ? 'var(--success)' : persen >= 50 ? '#d97706' : 'var(--danger)', fontWeight:500}}>
                    {persen >= 75 ? 'Sangat Baik' : persen >= 50 ? 'Cukup' : 'Perlu Perhatian'}
                  </span>
                  <span>100%</span>
                </div>
              </div>

              {/* Perbandingan target vs aktual */}
              <div className="card">
                <h4 style={{fontWeight:600, marginBottom:'1rem', fontSize:'0.95rem'}}>Perbandingan Peserta</h4>
                <div style={{display:'flex', flexDirection:'column', gap:'0.875rem'}}>
                  <div>
                    <div style={{display:'flex', justifyContent:'space-between', fontSize:'0.85rem', marginBottom:'0.35rem'}}>
                      <span style={{color:'var(--text-light)'}}>Target</span>
                      <span style={{fontWeight:600}}>{evalData.target_peserta || 0} peserta</span>
                    </div>
                    <div style={{background:'var(--extra-light)', borderRadius:6, height:10, overflow:'hidden'}}>
                      <div style={{width:'100%', background:'#e0e7ff', borderRadius:6, height:'100%'}} />
                    </div>
                  </div>
                  <div>
                    <div style={{display:'flex', justifyContent:'space-between', fontSize:'0.85rem', marginBottom:'0.35rem'}}>
                      <span style={{color:'var(--text-light)'}}>Aktual</span>
                      <span style={{fontWeight:600}}>{evalData.peserta_aktual} peserta</span>
                    </div>
                    <div style={{background:'var(--extra-light)', borderRadius:6, height:10, overflow:'hidden'}}>
                      <div style={{
                        width: evalData.target_peserta ? `${Math.min(100, (evalData.peserta_aktual / evalData.target_peserta) * 100)}%` : '0%',
                        background: 'var(--primary-color)', borderRadius:6, height:'100%'
                      }} />
                    </div>
                  </div>
                  <div>
                    <div style={{display:'flex', justifyContent:'space-between', fontSize:'0.85rem', marginBottom:'0.35rem'}}>
                      <span style={{color:'var(--text-light)'}}>Lulus</span>
                      <span style={{fontWeight:600, color:'var(--success)'}}>{evalData.peserta_lulus} peserta</span>
                    </div>
                    <div style={{background:'var(--extra-light)', borderRadius:6, height:10, overflow:'hidden'}}>
                      <div style={{
                        width: evalData.target_peserta ? `${Math.min(100, (evalData.peserta_lulus / evalData.target_peserta) * 100)}%` : '0%',
                        background: 'var(--success)', borderRadius:6, height:'100%'
                      }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal buat program */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Buat Program Pelatihan</h3>
              <button onClick={() => setShowForm(false)}><i className="ri-close-line"></i></button>
            </div>
            <form onSubmit={submitProgram}>
              <div className="form-group">
                <label>Nama Program</label>
                <input className="form-control" placeholder="Contoh: Pelatihan Menjahit Dasar" value={form.nama_program} required
                  onChange={e => setForm(f => ({...f, nama_program: e.target.value}))} />
              </div>
              <div className="form-group">
                <label>Keterampilan</label>
                <select className="form-control" value={form.id_keterampilan}
                  onChange={e => setForm(f => ({...f, id_keterampilan: e.target.value}))}>
                  <option value="">-- Pilih Keterampilan --</option>
                  {keterampilan.map(k => (
                    <option key={k.id_keterampilan} value={k.id_keterampilan}>{k.nama_keterampilan}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Target Peserta</label>
                <input type="number" className="form-control" placeholder="0" value={form.target_peserta}
                  onChange={e => setForm(f => ({...f, target_peserta: e.target.value}))} />
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Tanggal Mulai</label>
                  <input type="date" className="form-control" value={form.tanggal_mulai}
                    onChange={e => setForm(f => ({...f, tanggal_mulai: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label>Tanggal Selesai</label>
                  <input type="date" className="form-control" value={form.tanggal_selesai}
                    onChange={e => setForm(f => ({...f, tanggal_selesai: e.target.value}))} />
                </div>
              </div>
              <div className="form-group">
                <label>Deskripsi</label>
                <textarea className="form-control" rows={3} placeholder="Deskripsi program..." value={form.deskripsi}
                  onChange={e => setForm(f => ({...f, deskripsi: e.target.value}))} />
              </div>
              <div style={{display:'flex', gap:'0.75rem', justifyContent:'flex-end'}}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Buat Program'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
