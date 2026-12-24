import { useEffect, useState } from 'react'
import api from '../../services/api'

const DIFF_COLOR = { dasar: '#3b82f6', menengah: '#f59e0b', lanjut: '#ef4444' }
const emptyLangkah = () => ({ judul_langkah: '', deskripsi: '', video_url: '', tip_guru: '' })
const emptyModulForm = () => ({
  id_keterampilan: '',
  judul_modul: '',
  tingkat_kesulitan: 'dasar',
  deskripsi: '',
  relevansi_industri: '',
  status: 'aktif',
  langkah: [emptyLangkah()],
})
const emptyOrtuForm = (idSiswa = '') => ({
  id_siswa: idSiswa,
  id_modul: '',
  judul: '',
  deskripsi: '',
  tugas: '',
  deadline: '',
  status: 'aktif',
})

export default function ModulAjar() {
  const [tab, setTab] = useState('modul')
  const [modul, setModul]   = useState([])
  const [selected, setSelected] = useState(null)
  const [keterampilan, setKeterampilan] = useState([])
  const [filterSkill, setFilterSkill] = useState('')
  const [loading, setLoading] = useState(true)

  // CRUD Modul Ajar
  const [showModal, setShowModal] = useState(false)
  const [editModul, setEditModul] = useState(null)
  const [form, setForm] = useState(emptyModulForm())
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  // Modul Ajar Orang Tua
  const [siswa, setSiswa] = useState([])
  const [selectedAnak, setSelectedAnak] = useState('')
  const [modulOrtu, setModulOrtu] = useState([])
  const [loadingOrtu, setLoadingOrtu] = useState(false)
  const [showOrtuModal, setShowOrtuModal] = useState(false)
  const [editOrtu, setEditOrtu] = useState(null)
  const [ortuForm, setOrtuForm] = useState(emptyOrtuForm())
  const [ortuSaving, setOrtuSaving] = useState(false)
  const [ortuError, setOrtuError] = useState('')

  const loadModul = async () => {
    const res = await api.get('/api/guru/modul')
    setModul(res.data.data || [])
  }

  useEffect(() => {
    Promise.all([
      api.get('/api/guru/modul'),
      api.get('/api/guru/keterampilan'),
      api.get('/api/guru/siswa'),
    ]).then(([m, k, s]) => {
      setModul(m.data.data || [])
      setKeterampilan(k.data.data || [])
      setSiswa(s.data.data || [])
    }).finally(() => setLoading(false))
  }, [])

  const loadModulOrtu = async (idSiswa) => {
    if (!idSiswa) { setModulOrtu([]); return }
    setLoadingOrtu(true)
    try {
      const res = await api.get(`/api/guru/modul-ortu?id_siswa=${idSiswa}`)
      setModulOrtu(res.data.data || [])
    } finally { setLoadingOrtu(false) }
  }

  useEffect(() => {
    if (tab === 'ortu') loadModulOrtu(selectedAnak)
  }, [tab, selectedAnak])

  const selectModul = async (m) => {
    const res = await api.get(`/api/guru/modul/${m.id_modul}`)
    setSelected(res.data.data)
    setTimeout(() => {
      document.getElementById('modul-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
  }

  const openCreateModul = () => {
    setEditModul(null)
    setForm(emptyModulForm())
    setFormError('')
    setShowModal(true)
  }

  const openEditModul = async (m) => {
    try {
      const res = await api.get(`/api/guru/modul/${m.id_modul}`)
      const d = res.data.data
      setEditModul(d)
      setForm({
        id_keterampilan: d.id_keterampilan || '',
        judul_modul: d.judul_modul || '',
        tingkat_kesulitan: d.tingkat_kesulitan || 'dasar',
        deskripsi: d.deskripsi || '',
        relevansi_industri: d.relevansi_industri || '',
        status: d.status || 'aktif',
        langkah: (d.langkah || []).map(l => ({
          judul_langkah: l.judul_langkah || '',
          deskripsi: l.deskripsi || '',
          video_url: l.video_url || '',
          tip_guru: l.tip_guru || '',
        })),
      })
      if (!d.langkah?.length) setForm(f => ({ ...f, langkah: [emptyLangkah()] }))
      setFormError('')
      setShowModal(true)
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memuat modul')
    }
  }

  const updateLangkah = (idx, field, value) => {
    setForm(f => {
      const langkah = [...f.langkah]
      langkah[idx] = { ...langkah[idx], [field]: value }
      return { ...f, langkah }
    })
  }

  const addLangkah = () => setForm(f => ({ ...f, langkah: [...f.langkah, emptyLangkah()] }))
  const removeLangkah = (idx) => setForm(f => ({ ...f, langkah: f.langkah.filter((_, i) => i !== idx) }))

  const submitModul = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const payload = {
        ...form,
        langkah: (form.langkah || []).filter(l => (l.judul_langkah || '').trim() !== ''),
      }
      if (editModul) await api.put(`/api/guru/modul/${editModul.id_modul}`, payload)
      else await api.post('/api/guru/modul', payload)
      setShowModal(false)
      await loadModul()
      if (selected) {
        if (editModul && selected.id_modul === editModul.id_modul) await selectModul({ id_modul: selected.id_modul })
        else if (!editModul) setSelected(null)
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan modul')
    } finally { setSaving(false) }
  }

  const deleteModul = async (m) => {
    if (!window.confirm(`Hapus modul "${m.judul_modul}"? Langkah dan riwayat latihan modul ini akan ikut terhapus.`)) return
    try {
      await api.delete(`/api/guru/modul/${m.id_modul}`)
      if (selected?.id_modul === m.id_modul) setSelected(null)
      await loadModul()
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus modul')
    }
  }

  const openCreateOrtu = () => {
    if (!selectedAnak) { alert('Pilih anak terlebih dahulu'); return }
    setEditOrtu(null)
    setOrtuForm(emptyOrtuForm(selectedAnak))
    setOrtuError('')
    setShowOrtuModal(true)
  }

  const openEditOrtu = (mo) => {
    setEditOrtu(mo)
    setOrtuForm({
      id_siswa: mo.id_siswa || selectedAnak,
      id_modul: mo.id_modul || '',
      judul: mo.judul || '',
      deskripsi: mo.deskripsi || '',
      tugas: mo.tugas || '',
      deadline: mo.deadline || '',
      status: mo.status || 'aktif',
    })
    setOrtuError('')
    setShowOrtuModal(true)
  }

  const submitOrtu = async (e) => {
    e.preventDefault()
    setOrtuSaving(true)
    setOrtuError('')
    try {
      const payload = {
        ...ortuForm,
        id_siswa: Number(ortuForm.id_siswa),
        id_modul: ortuForm.id_modul ? Number(ortuForm.id_modul) : null,
        deadline: ortuForm.deadline || null,
      }
      if (editOrtu) await api.put(`/api/guru/modul-ortu/${editOrtu.id_modul_ortu}`, payload)
      else await api.post('/api/guru/modul-ortu', payload)
      setShowOrtuModal(false)
      await loadModulOrtu(selectedAnak)
    } catch (err) {
      setOrtuError(err.response?.data?.message || 'Gagal menyimpan modul ajar orang tua')
    } finally { setOrtuSaving(false) }
  }

  const deleteOrtu = async (mo) => {
    if (!window.confirm(`Hapus modul ajar orang tua "${mo.judul}"?`)) return
    try {
      await api.delete(`/api/guru/modul-ortu/${mo.id_modul_ortu}`)
      await loadModulOrtu(selectedAnak)
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus modul ajar orang tua')
    }
  }

  const filtered = filterSkill ? modul.filter(m => String(m.id_keterampilan) === String(filterSkill)) : modul

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Modul Ajar</h1>
          <p className="page-subtitle">Panduan pengajaran keterampilan vokasional & tugas latihan untuk orang tua</p>
        </div>
        {tab === 'modul'
          ? <button className="btn btn-primary" onClick={openCreateModul}><i className="ri-add-line"></i> Tambah Modul</button>
          : <button className="btn btn-primary" onClick={openCreateOrtu} disabled={!selectedAnak}><i className="ri-add-line"></i> Buat Modul Orang Tua</button>}
      </div>

      <div className="tabs" style={{marginBottom:'1.25rem'}}>
        <button className={`tab-btn ${tab === 'modul' ? 'active' : ''}`} onClick={() => setTab('modul')}>
          <i className="ri-book-open-line"></i> Modul Ajar
        </button>
        <button className={`tab-btn ${tab === 'ortu' ? 'active' : ''}`} onClick={() => setTab('ortu')}>
          <i className="ri-parent-line"></i> Modul Ajar Orang Tua
        </button>
      </div>

      {tab === 'modul' && (
        <>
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
                  style={{cursor:'pointer', border: selected?.id_modul === m.id_modul ? '2px solid var(--primary-color)' : undefined}}
                >
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'0.75rem'}}>
                    <div>
                      <div style={{fontWeight:600}}>{m.judul_modul}</div>
                      <div style={{fontSize:'0.85rem', color:'var(--text-light)'}}>{m.nama_keterampilan}</div>
                      {m.relevansi_industri && (
                        <div style={{marginTop:'0.35rem', fontSize:'0.8rem', color:'var(--text-light)'}}>
                          <i className="ri-building-line"></i> {m.relevansi_industri}
                        </div>
                      )}
                    </div>
                    <div style={{display:'flex', alignItems:'center', gap:'0.5rem'}}>
                      <span className="badge" style={{background: DIFF_COLOR[m.tingkat_kesulitan], color:'white'}}>
                        {m.tingkat_kesulitan}
                      </span>
                      <button className="btn btn-sm btn-outline" onClick={e => { e.stopPropagation(); openEditModul(m) }}>
                        <i className="ri-edit-line"></i>
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={e => { e.stopPropagation(); deleteModul(m) }}>
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {selected && (
            <div id="modul-detail" className="card" style={{marginTop:'1.5rem', scrollMarginTop:'80px'}}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'1rem', flexWrap:'wrap', marginBottom:'0.75rem'}}>
                <div>
                  <h3 style={{marginBottom:'0.35rem'}}>{selected.judul_modul}</h3>
                  <div style={{display:'flex', gap:'0.5rem', flexWrap:'wrap'}}>
                    <span className="badge badge-info">{selected.nama_keterampilan}</span>
                    <span className="badge" style={{background: DIFF_COLOR[selected.tingkat_kesulitan], color:'white'}}>
                      {selected.tingkat_kesulitan}
                    </span>
                    <span className={`badge badge-${selected.status === 'aktif' ? 'success' : 'warning'}`}>{selected.status}</span>
                  </div>
                </div>
                <div style={{display:'flex', gap:'0.5rem'}}>
                  <button className="btn btn-sm btn-outline" onClick={() => openEditModul(selected)}><i className="ri-edit-line"></i> Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => deleteModul(selected)}><i className="ri-delete-bin-line"></i> Hapus</button>
                  <button className="btn btn-sm btn-outline" onClick={() => setSelected(null)}><i className="ri-close-line"></i> Tutup</button>
                </div>
              </div>
              {selected.deskripsi && <p style={{color:'var(--text-light)', marginBottom:'1rem'}}>{selected.deskripsi}</p>}
              {selected.relevansi_industri && (
                <p style={{fontSize:'0.85rem', marginBottom:'1.25rem'}}>
                  <i className="ri-building-line"></i> Relevan untuk: {selected.relevansi_industri}
                </p>
              )}

              <h4 style={{marginBottom:'0.75rem'}}>Langkah-langkah Pengajaran</h4>
              {!selected.langkah?.length ? (
                <p className="empty-state">Belum ada langkah</p>
              ) : (
                <div className="langkah-list">
                  {[...selected.langkah].sort((a,b) => a.urutan - b.urutan).map(l => (
                    <div key={l.id_langkah} className="langkah-item">
                      <div className="langkah-num">{l.urutan}</div>
                      <div className="langkah-content">
                        <div className="langkah-title">{l.judul_langkah}</div>
                        {l.deskripsi && <p className="langkah-desc">{l.deskripsi}</p>}
                        {l.video_url && (
                          <a href={l.video_url} target="_blank" rel="noreferrer" className="card-link" style={{display:'inline-block', marginTop:4}}>
                            <i className="ri-play-circle-line"></i> Video langkah
                          </a>
                        )}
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
          )}
        </>
      )}

      {tab === 'ortu' && (
        <div>
          <div className="card" style={{marginBottom:'1rem'}}>
            <div className="form-group" style={{marginBottom:0}}>
              <label>Pilih Anak Terlebih Dahulu</label>
              <select className="form-control" value={selectedAnak}
                onChange={e => setSelectedAnak(e.target.value)}>
                <option value="">-- Pilih Anak --</option>
                {siswa.map(s => (
                  <option key={s.id_siswa} value={s.id_siswa}>{s.nama_lengkap} — {s.nama_sekolah}</option>
                ))}
              </select>
              <small style={{color:'var(--text-light)', fontSize:'0.78rem', display:'block', marginTop:4}}>
                Modul ajar orang tua hanya akan terlihat oleh orang tua/wali dari anak yang dipilih.
              </small>
            </div>
          </div>

          {!selectedAnak ? (
            <div className="empty-state">
              <i className="ri-parent-line" style={{fontSize:'2.5rem'}}></i>
              <p>Pilih anak terlebih dahulu untuk melihat atau membuat modul ajar orang tua</p>
            </div>
          ) : loadingOrtu ? (
            <div className="loading">Memuat modul ajar orang tua...</div>
          ) : modulOrtu.length === 0 ? (
            <div className="empty-state">
              <i className="ri-file-list-3-line" style={{fontSize:'2.5rem'}}></i>
              <p>Belum ada modul ajar orang tua untuk anak ini</p>
            </div>
          ) : (
            <div className="stack">
              {modulOrtu.map(mo => (
                <div key={mo.id_modul_ortu} className="card">
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'0.75rem', flexWrap:'wrap'}}>
                    <div>
                      <h3 style={{fontSize:'1.05rem', marginBottom:'0.25rem'}}>{mo.judul}</h3>
                      <div style={{fontSize:'0.82rem', color:'var(--text-light)'}}>
                        Untuk: <strong>{mo.nama_siswa}</strong>
                        {mo.modul_referensi ? ` • Referensi: ${mo.modul_referensi}` : ''}
                      </div>
                    </div>
                    <div style={{display:'flex', gap:'0.5rem', alignItems:'center'}}>
                      <span className={`badge badge-${mo.status === 'aktif' ? 'success' : mo.status === 'selesai' ? 'info' : 'danger'}`}>{mo.status}</span>
                      <button className="btn btn-sm btn-outline" onClick={() => openEditOrtu(mo)}><i className="ri-edit-line"></i></button>
                      <button className="btn btn-sm btn-danger" onClick={() => deleteOrtu(mo)}><i className="ri-delete-bin-line"></i></button>
                    </div>
                  </div>
                  {mo.deskripsi && <p style={{fontSize:'0.88rem', color:'var(--text-light)', marginTop:'0.5rem'}}>{mo.deskripsi}</p>}
                  {mo.tugas && (
                    <div className="info-banner" style={{marginTop:'0.75rem'}}>
                      <strong>Tugas untuk Orang Tua:</strong><br />{mo.tugas}
                    </div>
                  )}
                  {mo.deadline && (
                    <div style={{fontSize:'0.8rem', color:'var(--text-light)', marginTop:'0.5rem'}}>
                      <i className="ri-calendar-line"></i> Deadline: {mo.deadline}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== MODAL MODUL AJAR ===== */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" style={{maxWidth:680}} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editModul ? 'Edit Modul Ajar' : 'Tambah Modul Ajar'}</h3>
              <button onClick={() => setShowModal(false)}><i className="ri-close-line"></i></button>
            </div>
            {formError && <div className="alert alert-error">{formError}</div>}
            <form onSubmit={submitModul}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Keterampilan <span style={{color:'var(--danger)'}}>*</span></label>
                  <select className="form-control" required value={form.id_keterampilan}
                    onChange={e => setForm(f => ({...f, id_keterampilan: e.target.value}))}>
                    <option value="">-- Pilih Keterampilan --</option>
                    {keterampilan.map(k => <option key={k.id_keterampilan} value={k.id_keterampilan}>{k.nama_keterampilan}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Tingkat Kesulitan <span style={{color:'var(--danger)'}}>*</span></label>
                  <select className="form-control" value={form.tingkat_kesulitan}
                    onChange={e => setForm(f => ({...f, tingkat_kesulitan: e.target.value}))}>
                    <option value="dasar">Dasar</option>
                    <option value="menengah">Menengah</option>
                    <option value="lanjut">Lanjut</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Judul Modul <span style={{color:'var(--danger)'}}>*</span></label>
                <input className="form-control" required value={form.judul_modul}
                  onChange={e => setForm(f => ({...f, judul_modul: e.target.value}))} />
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Relevansi Industri</label>
                  <input className="form-control" placeholder="contoh: Konveksi, Fashion" value={form.relevansi_industri}
                    onChange={e => setForm(f => ({...f, relevansi_industri: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select className="form-control" value={form.status}
                    onChange={e => setForm(f => ({...f, status: e.target.value}))}>
                    <option value="aktif">Aktif</option>
                    <option value="nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Deskripsi</label>
                <textarea className="form-control" rows={2} value={form.deskripsi}
                  onChange={e => setForm(f => ({...f, deskripsi: e.target.value}))} />
              </div>

              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.5rem'}}>
                <label style={{fontWeight:600, fontSize:'0.9rem'}}>Langkah-langkah</label>
                <button type="button" className="btn btn-sm btn-outline" onClick={addLangkah}>
                  <i className="ri-add-line"></i> Tambah Langkah
                </button>
              </div>
              {form.langkah.map((l, idx) => (
                <div key={idx} style={{padding:'0.85rem', borderRadius:12, background:'rgba(255,255,255,.5)', border:'1px solid rgba(255,255,255,.75)', marginBottom:'0.75rem'}}>
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.5rem'}}>
                    <strong style={{fontSize:'0.85rem'}}>Langkah {idx + 1}</strong>
                    {form.langkah.length > 1 && (
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => removeLangkah(idx)}>
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    )}
                  </div>
                  <div className="form-group" style={{marginBottom:'0.5rem'}}>
                    <input className="form-control" placeholder="Judul langkah" value={l.judul_langkah}
                      onChange={e => updateLangkah(idx, 'judul_langkah', e.target.value)} />
                  </div>
                  <div className="form-group" style={{marginBottom:'0.5rem'}}>
                    <textarea className="form-control" rows={2} placeholder="Deskripsi langkah" value={l.deskripsi}
                      onChange={e => updateLangkah(idx, 'deskripsi', e.target.value)} />
                  </div>
                  <div className="grid grid-2" style={{gap:'0.5rem'}}>
                    <input className="form-control" placeholder="URL video (opsional)" value={l.video_url}
                      onChange={e => updateLangkah(idx, 'video_url', e.target.value)} />
                    <input className="form-control" placeholder="Tip guru (opsional)" value={l.tip_guru}
                      onChange={e => updateLangkah(idx, 'tip_guru', e.target.value)} />
                  </div>
                </div>
              ))}

              <div style={{display:'flex', gap:'0.75rem', marginTop:'1rem'}}>
                <button type="button" className="btn btn-outline" style={{flex:1}} onClick={() => setShowModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{flex:2}} disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Modul'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL MODUL ORANG TUA ===== */}
      {showOrtuModal && (
        <div className="modal-overlay" onClick={() => setShowOrtuModal(false)}>
          <div className="modal-card" style={{maxWidth:560}} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editOrtu ? 'Edit Modul Ajar Orang Tua' : 'Buat Modul Ajar Orang Tua'}</h3>
              <button onClick={() => setShowOrtuModal(false)}><i className="ri-close-line"></i></button>
            </div>
            {ortuError && <div className="alert alert-error">{ortuError}</div>}
            <form onSubmit={submitOrtu}>
              <div className="form-group">
                <label>Anak <span style={{color:'var(--danger)'}}>*</span></label>
                <select className="form-control" required value={ortuForm.id_siswa}
                  onChange={e => setOrtuForm(f => ({...f, id_siswa: e.target.value}))}>
                  <option value="">-- Pilih Anak --</option>
                  {siswa.map(s => <option key={s.id_siswa} value={s.id_siswa}>{s.nama_lengkap} — {s.nama_sekolah}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Judul Modul <span style={{color:'var(--danger)'}}>*</span></label>
                <input className="form-control" required value={ortuForm.judul}
                  onChange={e => setOrtuForm(f => ({...f, judul: e.target.value}))} />
              </div>
              <div className="form-group">
                <label>Referensi Modul Ajar (opsional)</label>
                <select className="form-control" value={ortuForm.id_modul}
                  onChange={e => setOrtuForm(f => ({...f, id_modul: e.target.value}))}>
                  <option value="">-- Tanpa modul referensi --</option>
                  {modul.map(m => <option key={m.id_modul} value={m.id_modul}>{m.judul_modul}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Deskripsi</label>
                <textarea className="form-control" rows={2} value={ortuForm.deskripsi}
                  onChange={e => setOrtuForm(f => ({...f, deskripsi: e.target.value}))} />
              </div>
              <div className="form-group">
                <label>Tugas untuk Orang Tua</label>
                <textarea className="form-control" rows={3} placeholder="Jelaskan tugas/latihan yang harus dilakukan orang tua bersama anak..." value={ortuForm.tugas}
                  onChange={e => setOrtuForm(f => ({...f, tugas: e.target.value}))} />
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Deadline</label>
                  <input type="date" className="form-control" value={ortuForm.deadline}
                    onChange={e => setOrtuForm(f => ({...f, deadline: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select className="form-control" value={ortuForm.status}
                    onChange={e => setOrtuForm(f => ({...f, status: e.target.value}))}>
                    <option value="aktif">Aktif</option>
                    <option value="selesai">Selesai</option>
                    <option value="dibatalkan">Dibatalkan</option>
                  </select>
                </div>
              </div>
              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" style={{flex:1}} onClick={() => setShowOrtuModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{flex:2}} disabled={ortuSaving}>
                  {ortuSaving ? 'Menyimpan...' : 'Simpan Modul'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
