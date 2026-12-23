import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

const EMPTY = { id_mitra:'', id_keterampilan:'', judul_posisi:'', jumlah_posisi:1, deskripsi:'', deadline:'', status:'buka' }

export default function DinasLowongan() {
  const [list, setList] = useState([])
  const [mitra, setMitra] = useState([])
  const [keterampilan, setKeterampilan] = useState([])
  const [filterStatus, setFilterStatus] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const q = filterStatus ? `?status=${filterStatus}` : ''
      const [l, m, k] = await Promise.all([
        api.get(`/api/dinas/lowongan${q}`),
        api.get('/api/dinas/mitra'),
        api.get('/api/dinas/keterampilan'),
      ])
      setList(l.data.data || [])
      setMitra(m.data.data || [])
      setKeterampilan(k.data.data || [])
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [filterStatus])

  const openAdd = () => { setEditId(null); setForm(EMPTY); setMsg(''); setShowForm(true) }

  const openEdit = (l) => {
    setEditId(l.id_lowongan)
    setForm({
      id_mitra: l.id_mitra || '', id_keterampilan: l.id_keterampilan || '',
      judul_posisi: l.judul_posisi || '', jumlah_posisi: l.jumlah_posisi || 1,
      deskripsi: l.deskripsi || '', deadline: l.deadline || '', status: l.status || 'buka',
    })
    setMsg(''); setShowForm(true)
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true); setMsg('')
    try {
      const payload = {
        ...form,
        id_mitra: Number(form.id_mitra),
        id_keterampilan: form.id_keterampilan ? Number(form.id_keterampilan) : null,
        jumlah_posisi: Number(form.jumlah_posisi),
        deadline: form.deadline || null,
      }
      if (editId) await api.put(`/api/dinas/lowongan/${editId}`, payload)
      else await api.post('/api/dinas/lowongan', payload)
      setShowForm(false)
      setMsg(editId ? 'Lowongan berhasil diperbarui' : 'Lowongan berhasil dipublikasikan')
      await load()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Gagal menyimpan lowongan')
    } finally { setSaving(false) }
  }

  const ubahStatus = async (l, status) => {
    try {
      await api.put(`/api/dinas/lowongan/${l.id_lowongan}`, { status })
      await load()
    } catch (err) { alert(err.response?.data?.message || 'Gagal mengubah status') }
  }

  if (loading) return <div className="loading">Memuat lowongan...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Lowongan Kerja</h1>
          <p className="page-subtitle">Kelola publikasi lowongan mitra dan notifikasi rekomendasi ke orang tua</p>
        </div>
        <div style={{display:'flex', gap:'0.6rem', flexWrap:'wrap'}}>
          <Link to="/dinas/mitra" className="btn btn-outline"><i className="ri-building-line"></i> Mitra Industri</Link>
          <button className="btn btn-primary" onClick={openAdd}><i className="ri-add-line"></i> Buat Lowongan</button>
        </div>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="filter-bar">
        {[{v:'',l:'Semua'},{v:'buka',l:'Buka'},{v:'tutup',l:'Tutup'},{v:'selesai',l:'Selesai'}].map(f => (
          <button key={f.v} className={`filter-btn ${filterStatus === f.v ? 'active' : ''}`} onClick={() => setFilterStatus(f.v)}>{f.l}</button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="empty-state">
          <i className="ri-briefcase-line" style={{fontSize:'2.5rem'}}></i>
          <p>Belum ada lowongan</p>
        </div>
      ) : (
        <div className="grid grid-2">
          {list.map(l => (
            <div key={l.id_lowongan} className="card">
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'0.5rem'}}>
                <div>
                  <h3 style={{fontSize:'1.05rem', color:'var(--primary-color)'}}>{l.judul_posisi}</h3>
                  <p style={{fontSize:'0.85rem', fontWeight:500}}>{l.nama_perusahaan}</p>
                </div>
                <span className={`badge badge-${l.status === 'buka' ? 'success' : l.status === 'tutup' ? 'warning' : 'info'}`}>{l.status}</span>
              </div>
              <div className="pill-row" style={{margin:'0.6rem 0'}}>
                <span className="badge badge-info">{l.nama_keterampilan || 'Umum'}</span>
                <span className="badge badge-active">{l.jumlah_posisi} posisi</span>
                {l.deadline && <span className="badge badge-warning">Deadline {l.deadline}</span>}
              </div>
              {l.deskripsi && <p style={{fontSize:'0.86rem', color:'var(--text-light)', marginBottom:'0.75rem'}}>{l.deskripsi}</p>}
              <div style={{display:'flex', gap:'0.5rem', flexWrap:'wrap'}}>
                <button className="btn btn-sm btn-outline" onClick={() => openEdit(l)}><i className="ri-edit-line"></i> Edit</button>
                {l.status === 'buka'
                  ? <button className="btn btn-sm" style={{background:'rgba(245,158,11,.16)', color:'#92400e'}} onClick={() => ubahStatus(l, 'tutup')}>Tutup</button>
                  : <button className="btn btn-sm btn-success" onClick={() => ubahStatus(l, 'buka')}>Buka Kembali</button>}
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" style={{maxWidth:560}} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editId ? 'Edit Lowongan' : 'Publikasikan Lowongan'}</h3>
              <button onClick={() => setShowForm(false)}><i className="ri-close-line"></i></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Mitra Industri <span style={{color:'var(--danger)'}}>*</span></label>
                <select className="form-control" required value={form.id_mitra}
                  onChange={e => setForm(f => ({...f, id_mitra: e.target.value}))}>
                  <option value="">-- Pilih Mitra --</option>
                  {mitra.map(m => <option key={m.id_mitra} value={m.id_mitra}>{m.nama_perusahaan}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Judul Posisi <span style={{color:'var(--danger)'}}>*</span></label>
                <input className="form-control" required value={form.judul_posisi}
                  onChange={e => setForm(f => ({...f, judul_posisi: e.target.value}))} />
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Keterampilan</label>
                  <select className="form-control" value={form.id_keterampilan}
                    onChange={e => setForm(f => ({...f, id_keterampilan: e.target.value}))}>
                    <option value="">-- Umum --</option>
                    {keterampilan.map(k => <option key={k.id_keterampilan} value={k.id_keterampilan}>{k.nama_keterampilan}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Jumlah Posisi</label>
                  <input type="number" min={1} className="form-control" value={form.jumlah_posisi}
                    onChange={e => setForm(f => ({...f, jumlah_posisi: e.target.value}))} />
                </div>
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Deadline</label>
                  <input type="date" className="form-control" value={form.deadline}
                    onChange={e => setForm(f => ({...f, deadline: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select className="form-control" value={form.status}
                    onChange={e => setForm(f => ({...f, status: e.target.value}))}>
                    <option value="buka">Buka</option><option value="tutup">Tutup</option><option value="selesai">Selesai</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Deskripsi</label>
                <textarea className="form-control" rows={3} value={form.deskripsi}
                  onChange={e => setForm(f => ({...f, deskripsi: e.target.value}))} />
              </div>
              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" style={{flex:1}} onClick={() => setShowForm(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{flex:2}} disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Lowongan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
