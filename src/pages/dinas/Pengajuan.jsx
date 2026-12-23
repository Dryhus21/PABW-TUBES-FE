import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

const STATUS_COLOR = { diajukan: '#f59e0b', diterima: '#10b981', dikembalikan: '#ef4444' }

export default function Pengajuan() {
  const [list, setList]     = useState([])
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [reviewForm, setReviewForm] = useState({ status: 'diterima', catatan: '' })
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = () => {
    const q = filter ? `?status=${filter}` : ''
    api.get(`/api/dinas/pengajuan${q}`).then(r => setList(r.data.data || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filter])

  const submitReview = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post(`/api/dinas/pengajuan/${selected.id_pengajuan}/review`, reviewForm)
      setSelected(null)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mereview')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Pengajuan Masuk</h1>
          <p className="page-subtitle">{list.length} pengajuan {filter || 'total'}</p>
        </div>
      </div>

      <div className="filter-bar" style={{marginBottom:'1.5rem'}}>
        {[{v:'',l:'Semua'},{v:'diajukan',l:'Menunggu'},{v:'diterima',l:'Diterima'},{v:'dikembalikan',l:'Dikembalikan'}].map(f => (
          <button key={f.v} className={`filter-btn ${filter === f.v ? 'active' : ''}`} onClick={() => setFilter(f.v)}>{f.l}</button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr><th>Siswa</th><th>Sekolah</th><th>Guru</th><th>Tanggal</th><th>Status</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr><td colSpan={6} style={{textAlign:'center', padding:'2rem', color:'var(--text-light)'}}>Tidak ada pengajuan</td></tr>
              ) : list.map(p => (
                <tr key={p.id_pengajuan}>
                  <td>
                    <Link to={`/dinas/siswa/${p.id_siswa}`} style={{color:'var(--primary-color)', fontWeight:500}}>
                      {p.nama_siswa}
                    </Link>
                    <div style={{fontSize:'0.8rem', color:'var(--text-light)'}}>{p.kategori_disabilitas}</div>
                  </td>
                  <td>{p.nama_sekolah}</td>
                  <td>{p.nama_guru}</td>
                  <td>{p.tanggal_pengajuan?.split(' ')[0]}</td>
                  <td>
                    <span className="badge" style={{background: STATUS_COLOR[p.status], color:'white'}}>{p.status}</span>
                  </td>
                  <td>
                    {p.status === 'diajukan' && (
                      <button className="btn btn-sm btn-primary"
                        onClick={() => { setSelected(p); setReviewForm({ status: 'diterima', catatan: '' }) }}>
                        Review
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Review Pengajuan: {selected.nama_siswa}</h3>
              <button onClick={() => setSelected(null)}><i className="ri-close-line"></i></button>
            </div>
            <div style={{padding:'0.75rem', background:'var(--bg-soft)', borderRadius:8, marginBottom:'1rem'}}>
              <strong>{selected.nama_siswa}</strong> &bull; {selected.kategori_disabilitas}<br/>
              <small style={{color:'var(--text-light)'}}>Diajukan oleh {selected.nama_guru} dari {selected.nama_sekolah}</small>
              {selected.keterangan && <p style={{marginTop:'0.5rem'}}>{selected.keterangan}</p>}
            </div>
            <form onSubmit={submitReview}>
              <div className="form-group">
                <label>Keputusan</label>
                <div style={{display:'flex', gap:'1rem'}}>
                  {[{v:'diterima',l:'Terima'},{v:'dikembalikan',l:'Kembalikan'}].map(opt => (
                    <label key={opt.v} style={{display:'flex', alignItems:'center', gap:'0.5rem', cursor:'pointer'}}>
                      <input type="radio" value={opt.v} checked={reviewForm.status === opt.v}
                        onChange={e => setReviewForm(f => ({...f, status: e.target.value}))} />
                      {opt.l}
                    </label>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Catatan</label>
                <textarea className="form-control" rows={3} value={reviewForm.catatan}
                  onChange={e => setReviewForm(f => ({...f, catatan: e.target.value}))}
                  placeholder="Catatan untuk guru..." />
              </div>
              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" onClick={() => setSelected(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Keputusan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
