import { useEffect, useState } from 'react'
import api from '../../services/api'

const LEVEL_COLOR = { belum: '#94a3b8', dasar: '#3b82f6', mahir: '#f59e0b', ahli: '#10b981' }

export default function ValidasiKompetensi() {
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState({ keputusan: 'disetujui', catatan_validasi: '' })
  const [saving, setSaving] = useState(false)

  const load = () => {
    api.get('/api/guru/validasi').then(r => setPending(r.data.data || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const submit = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/api/guru/validasi', { id_log: selected.id_log, ...form })
      setSelected(null)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan validasi')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Validasi Kompetensi</h1>
          <p className="page-subtitle">{pending.length} log menunggu validasi</p>
        </div>
      </div>

      {pending.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <i className="ri-checkbox-circle-line" style={{fontSize:'3rem', color:'var(--success)'}}></i>
            <p>Semua log sudah tervalidasi</p>
          </div>
        </div>
      ) : (
        <div className="validasi-grid">
          {pending.map(log => (
            <div key={log.id_log} className="validasi-card card">
              <div className="validasi-card-header">
                <div className="avatar-sm">{log.nama_siswa?.charAt(0)}</div>
                <div>
                  <div className="validasi-siswa">{log.nama_siswa}</div>
                  <div className="validasi-tanggal">{log.tanggal_sesi}</div>
                </div>
              </div>
              <div className="validasi-skill">
                <span>{log.nama_keterampilan}</span>
                <span className="badge" style={{background: LEVEL_COLOR[log.level_tercapai], color:'white'}}>
                  {log.level_tercapai}
                </span>
              </div>
              {log.catatan_guru && <p className="validasi-catatan">{log.catatan_guru}</p>}
              <button className="btn btn-primary btn-sm" style={{width:'100%', marginTop:'0.75rem'}}
                onClick={() => { setSelected(log); setForm({ keputusan: 'disetujui', catatan_validasi: '' }) }}>
                <i className="ri-shield-check-line"></i> Validasi
              </button>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Validasi: {selected.nama_siswa}</h3>
              <button onClick={() => setSelected(null)}><i className="ri-close-line"></i></button>
            </div>
            <div style={{marginBottom:'1rem', padding:'0.75rem', background:'var(--bg-soft)', borderRadius:8}}>
              <strong>{selected.nama_keterampilan}</strong> &bull;
              <span className="badge" style={{background: LEVEL_COLOR[selected.level_tercapai], color:'white', margin:'0 0.5rem'}}>
                {selected.level_tercapai}
              </span>
              <br /><small>{selected.tanggal_sesi}</small>
              {selected.catatan_guru && <p style={{marginTop:'0.5rem', color:'var(--text-light)'}}>{selected.catatan_guru}</p>}
            </div>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Keputusan</label>
                <div style={{display:'flex', gap:'1rem'}}>
                  {[{v:'disetujui',l:'Setujui',c:'var(--success)'},{v:'perlu_revisi',l:'Perlu Revisi',c:'var(--danger)'}].map(opt => (
                    <label key={opt.v} style={{display:'flex', alignItems:'center', gap:'0.5rem', cursor:'pointer'}}>
                      <input type="radio" value={opt.v} checked={form.keputusan === opt.v}
                        onChange={e => setForm(f => ({...f, keputusan: e.target.value}))} />
                      <span style={{color: form.keputusan === opt.v ? opt.c : 'inherit', fontWeight: form.keputusan === opt.v ? 600 : 400}}>
                        {opt.l}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Catatan Validasi</label>
                <textarea className="form-control" rows={3} placeholder="Catatan untuk siswa dan orang tua..."
                  value={form.catatan_validasi}
                  onChange={e => setForm(f => ({...f, catatan_validasi: e.target.value}))} />
              </div>
              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" onClick={() => setSelected(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Validasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
