import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

const EMPTY = { nama_perusahaan:'', bidang_usaha:'', alamat:'', kota_kabupaten:'', kontak_pic:'', nomor_telepon:'', email:'' }

export default function KelolaMitra() {
  const [mitra, setMitra] = useState([])
  const [selected, setSelected] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/dinas/mitra')
      setMitra(res.data.data || [])
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const selectMitra = async (m) => {
    try {
      const res = await api.get(`/api/dinas/mitra/${m.id_mitra}`)
      setSelected(res.data.data)
    } catch { setSelected(m) }
  }

  const openAdd = () => {
    setEditId(null); setForm(EMPTY); setMsg(''); setShowForm(true)
  }

  const openEdit = (m) => {
    setEditId(m.id_mitra)
    setForm({
      nama_perusahaan: m.nama_perusahaan || '', bidang_usaha: m.bidang_usaha || '',
      alamat: m.alamat || '', kota_kabupaten: m.kota_kabupaten || '',
      kontak_pic: m.kontak_pic || '', nomor_telepon: m.nomor_telepon || '', email: m.email || '',
    })
    setMsg(''); setShowForm(true)
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true); setMsg('')
    try {
      if (editId) await api.put(`/api/dinas/mitra/${editId}`, form)
      else await api.post('/api/dinas/mitra', form)
      setShowForm(false)
      await load()
      if (selected) selectMitra({ id_mitra: selected.id_mitra })
    } catch (err) {
      setMsg(err.response?.data?.message || 'Gagal menyimpan mitra')
    } finally { setSaving(false) }
  }

  const nonaktifkan = async (id) => {
    if (!window.confirm('Nonaktifkan mitra ini?')) return
    try {
      await api.delete(`/api/dinas/mitra/${id}`)
      setSelected(null)
      await load()
    } catch (err) { alert(err.response?.data?.message || 'Gagal menonaktifkan mitra') }
  }

  if (loading) return <div className="loading">Memuat mitra...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mitra Industri</h1>
          <p className="page-subtitle">{mitra.length} mitra aktif terdaftar</p>
        </div>
        <div style={{display:'flex', gap:'0.6rem', flexWrap:'wrap'}}>
          <Link to="/dinas/lowongan" className="btn btn-outline"><i className="ri-briefcase-line"></i> Kelola Lowongan</Link>
          <button className="btn btn-primary" onClick={openAdd}><i className="ri-add-line"></i> Tambah Mitra</button>
        </div>
      </div>

      {msg && <div className="alert alert-error">{msg}</div>}

      <div className="split-grid">
        <div className="stack">
          {mitra.length === 0 && (
            <div className="empty-state">
              <i className="ri-building-line" style={{fontSize:'2.5rem'}}></i>
              <p>Belum ada mitra industri</p>
            </div>
          )}
          {mitra.map(m => (
            <div key={m.id_mitra} className={`list-card ${selected?.id_mitra === m.id_mitra ? 'active' : ''}`} onClick={() => selectMitra(m)}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'0.5rem'}}>
                <div>
                  <div style={{fontWeight:600}}>{m.nama_perusahaan}</div>
                  <div style={{fontSize:'0.82rem', color:'var(--text-light)'}}>{m.bidang_usaha || '-'} • {m.kota_kabupaten || '-'}</div>
                </div>
                <span className={`badge badge-${m.status === 'aktif' ? 'success' : 'warning'}`}>{m.status}</span>
              </div>
              {m.kontak_pic && (
                <div style={{fontSize:'0.78rem', marginTop:'0.4rem', color:'var(--text-light)'}}>
                  <i className="ri-user-line"></i> {m.kontak_pic} {m.nomor_telepon ? `• ${m.nomor_telepon}` : ''}
                </div>
              )}
            </div>
          ))}
        </div>

        <div>
          {!selected ? (
            <div className="glass-panel empty-state">
              <i className="ri-building-line" style={{fontSize:'3rem', color:'var(--extra-light)'}}></i>
              <p>Pilih mitra untuk melihat detail</p>
            </div>
          ) : (
            <div className="glass-panel">
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'0.75rem', flexWrap:'wrap', marginBottom:'1rem'}}>
                <div>
                  <h2 style={{fontSize:'1.2rem', fontWeight:700}}>{selected.nama_perusahaan}</h2>
                  <p style={{color:'var(--text-light)', fontSize:'0.88rem'}}>{selected.bidang_usaha} • {selected.kota_kabupaten}</p>
                </div>
                <div style={{display:'flex', gap:'0.5rem'}}>
                  <button className="btn btn-sm btn-outline" onClick={() => openEdit(selected)}><i className="ri-edit-line"></i> Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => nonaktifkan(selected.id_mitra)}><i className="ri-pause-circle-line"></i> Nonaktifkan</button>
                </div>
              </div>

              <div className="grid grid-2" style={{gap:'0.75rem', marginBottom:'1rem'}}>
                {[
                  ['Alamat', selected.alamat],
                  ['Kontak PIC', selected.kontak_pic],
                  ['Nomor Telepon', selected.nomor_telepon],
                  ['Email', selected.email],
                  ['Pengelola', selected.nama_pengelola],
                  ['Jumlah Lowongan', selected.jumlah_lowongan],
                ].map(([label, val]) => (
                  <div key={label} style={{padding:'0.7rem 0.85rem', borderRadius:12, background:'rgba(255,255,255,.45)', border:'1px solid rgba(255,255,255,.7)'}}>
                    <div style={{fontSize:'0.72rem', color:'var(--text-light)', textTransform:'uppercase', letterSpacing:'.4px'}}>{label}</div>
                    <div style={{fontSize:'0.9rem', fontWeight:500, marginTop:2}}>{val || '-'}</div>
                  </div>
                ))}
              </div>

              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.6rem'}}>
                <h3 style={{fontSize:'0.95rem', fontWeight:600}}>Lowongan Mitra</h3>
                <Link to="/dinas/lowongan" className="card-link">Kelola di menu Lowongan →</Link>
              </div>
              {!selected.lowongan?.length ? (
                <p className="empty-state">Belum ada lowongan</p>
              ) : (
                <div className="stack">
                  {selected.lowongan.map(l => (
                    <div key={l.id_lowongan} style={{padding:'0.75rem 0.9rem', borderRadius:12, background:'rgba(255,255,255,.5)', border:'1px solid rgba(255,255,255,.75)'}}>
                      <div style={{display:'flex', justifyContent:'space-between', gap:'0.5rem'}}>
                        <strong>{l.judul_posisi}</strong>
                        <span className={`badge badge-${l.status === 'buka' ? 'success' : 'warning'}`}>{l.status}</span>
                      </div>
                      <div style={{fontSize:'0.8rem', color:'var(--text-light)', marginTop:'0.2rem'}}>
                        {l.nama_keterampilan || 'Umum'} • {l.jumlah_posisi} posisi {l.deadline ? `• Deadline ${l.deadline}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" style={{maxWidth:560}} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editId ? 'Edit Mitra Industri' : 'Tambah Mitra Industri'}</h3>
              <button onClick={() => setShowForm(false)}><i className="ri-close-line"></i></button>
            </div>
            <form onSubmit={submit}>
              {[
                ['nama_perusahaan','Nama Perusahaan',true],
                ['bidang_usaha','Bidang Usaha',false],
                ['alamat','Alamat',false],
                ['kota_kabupaten','Kota/Kabupaten',false],
                ['kontak_pic','Kontak PIC',false],
                ['nomor_telepon','Nomor Telepon',false],
                ['email','Email',false],
              ].map(([name, label, req]) => (
                <div className="form-group" key={name}>
                  <label>{label} {req && <span style={{color:'var(--danger)'}}>*</span>}</label>
                  <input className="form-control" type={name === 'email' ? 'email' : 'text'} value={form[name] || ''}
                    required={req} onChange={e => setForm(f => ({...f, [name]: e.target.value}))} />
                </div>
              ))}
              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" style={{flex:1}} onClick={() => setShowForm(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{flex:2}} disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Mitra'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
