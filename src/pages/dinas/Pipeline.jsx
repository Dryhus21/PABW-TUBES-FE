import { useEffect, useState } from 'react'
import api from '../../services/api'

const TAHAP_ORDER = ['direkomendasikan', 'wawancara', 'penawaran', 'diterima', 'ditolak']
const TAHAP_COLOR = { direkomendasikan:'#3b82f6', wawancara:'#f59e0b', penawaran:'#8b5cf6', diterima:'#10b981', ditolak:'#ef4444' }
const TAHAP_LABEL = { direkomendasikan:'Direkomendasikan', wawancara:'Wawancara', penawaran:'Penawaran', diterima:'Diterima', ditolak:'Ditolak' }
const TAHAP_PROGRESS = { direkomendasikan: 25, wawancara: 50, penawaran: 75, diterima: 100, ditolak: 0 }

export default function Pipeline() {
  const [pipeline, setPipeline]   = useState([])
  const [pengajuan, setPengajuan] = useState([])
  const [lowongan, setLowongan]   = useState([])
  const [showForm, setShowForm]   = useState(false)
  const [form, setForm]           = useState({ id_pengajuan: '', id_siswa: '', id_lowongan: '' })
  const [formError, setFormError] = useState('')
  const [selected, setSelected]   = useState(null)
  const [updateForm, setUpdateForm] = useState({ status_tahap: '', catatan: '' })
  const [saving, setSaving]       = useState(false)
  const [loading, setLoading]     = useState(true)

  const load = () => {
    Promise.all([
      api.get('/api/dinas/pipeline'),
      api.get('/api/dinas/pengajuan?status=diterima'),
      api.get('/api/dinas/lowongan?status=buka'),
    ]).then(([p, pj, lw]) => {
      setPipeline(p.data.data || [])
      // Deduplicate: satu entry per siswa (ambil pengajuan terbaru)
      const raw = pj.data.data || []
      const seen = new Set()
      const unique = raw.filter(item => {
        if (seen.has(item.id_siswa)) return false
        seen.add(item.id_siswa)
        return true
      })
      setPengajuan(unique)
      setLowongan(lw.data.data || [])
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handlePengajuanChange = e => {
    const id = e.target.value
    const pj = pengajuan.find(p => String(p.id_pengajuan) === id)
    setForm(f => ({ ...f, id_pengajuan: id, id_siswa: pj ? String(pj.id_siswa) : '' }))
  }

  const submitPipeline = async e => {
    e.preventDefault()
    setFormError('')
    if (!form.id_pengajuan) { setFormError('Pilih pengajuan terlebih dahulu'); return }
    if (!form.id_lowongan)  { setFormError('Pilih lowongan terlebih dahulu'); return }
    setSaving(true)
    try {
      await api.post('/api/dinas/pipeline', {
        id_pengajuan: parseInt(form.id_pengajuan),
        id_siswa:     parseInt(form.id_siswa),
        id_lowongan:  parseInt(form.id_lowongan),
      })
      setShowForm(false)
      setForm({ id_pengajuan: '', id_siswa: '', id_lowongan: '' })
      setFormError('')
      load()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menambah pipeline')
    } finally { setSaving(false) }
  }

  const updateTahap = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post(`/api/dinas/pipeline/${selected.id_pipeline}/update`, updateForm)
      setSelected(null)
      load()
    } catch (err) { alert(err.response?.data?.message || 'Gagal') } finally { setSaving(false) }
  }

  if (loading) return <div className="loading">Memuat...</div>

  // Group by status
  const byTahap = TAHAP_ORDER.reduce((acc, t) => ({ ...acc, [t]: pipeline.filter(p => p.status_tahap === t) }), {})

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Matching & Pipeline</h1>
          <p className="page-subtitle">{pipeline.length} siswa dalam pipeline penyaluran</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <i className="ri-add-line"></i> Tambah ke Pipeline
        </button>
      </div>

      {/* Kanban board */}
      <div className="kanban-board">
        {TAHAP_ORDER.map(tahap => (
          <div key={tahap} className="kanban-col">
            <div className="kanban-col-header" style={{borderTop: `3px solid ${TAHAP_COLOR[tahap]}`}}>
              <span style={{fontWeight:600}}>{TAHAP_LABEL[tahap]}</span>
              <span className="kanban-count">{byTahap[tahap]?.length || 0}</span>
            </div>
            {byTahap[tahap]?.map(p => (
              <div key={p.id_pipeline} className="kanban-card"
                onClick={() => { setSelected(p); setUpdateForm({ status_tahap: p.status_tahap, catatan: '' }) }}>
                <div style={{fontWeight:600, marginBottom:'0.25rem'}}>{p.nama_siswa}</div>
                <div style={{fontSize:'0.8rem', color:'var(--text-light)'}}>{p.kategori_disabilitas}</div>
                {p.nama_perusahaan && (
                  <div style={{fontSize:'0.8rem', marginTop:'0.5rem'}}>
                    <i className="ri-building-line"></i> {p.nama_perusahaan}
                  </div>
                )}
                {p.persentase_match != null && (
                  <div style={{marginTop:'0.5rem'}}>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.75rem',color:'var(--text-light)',marginBottom:3}}>
                      <span>Progress</span>
                      <span style={{fontWeight:600,color: TAHAP_COLOR[p.status_tahap]}}>{TAHAP_PROGRESS[p.status_tahap]}%</span>
                    </div>
                    <div style={{background:'var(--extra-light)',borderRadius:99,height:6,overflow:'hidden'}}>
                      <div style={{
                        width: `${TAHAP_PROGRESS[p.status_tahap]}%`,
                        background: TAHAP_COLOR[p.status_tahap],
                        height:'100%',
                        borderRadius:99,
                        transition:'width 0.4s ease'
                      }} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Modal tambah pipeline */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Tambah ke Pipeline</h3>
              <button onClick={() => setShowForm(false)}><i className="ri-close-line"></i></button>
            </div>
            <form onSubmit={submitPipeline}>
              {formError && (
                <div className="alert alert-error" style={{marginBottom:'1rem'}}>
                  <i className="ri-error-warning-line"></i> {formError}
                </div>
              )}
              <div className="form-group">
                <label>Pengajuan (sudah diterima dinas)</label>
                <select className="form-control" value={form.id_pengajuan}
                  onChange={handlePengajuanChange} required>
                  <option value="">-- Pilih Pengajuan --</option>
                  {pengajuan.map(p => (
                    <option key={p.id_pengajuan} value={p.id_pengajuan}>
                      {p.nama_siswa} — {p.nama_sekolah}
                    </option>
                  ))}
                </select>
                {pengajuan.length === 0 && (
                  <small style={{color:'var(--text-light)'}}>Belum ada pengajuan yang diterima. Guru harus mengajukan siswa dan dinas harus menerimanya terlebih dahulu.</small>
                )}
              </div>
              <div className="form-group">
                <label>Lowongan Mitra</label>
                <select className="form-control" value={form.id_lowongan}
                  onChange={e => setForm(f => ({...f, id_lowongan: e.target.value}))} required>
                  <option value="">-- Pilih Lowongan --</option>
                  {lowongan.map(l => (
                    <option key={l.id_lowongan} value={l.id_lowongan}>
                      {l.judul_posisi} — {l.nama_perusahaan}
                    </option>
                  ))}
                </select>
                {lowongan.length === 0 && (
                  <small style={{color:'var(--text-light)'}}>Belum ada lowongan yang buka. Tambahkan dulu di menu Kelola Mitra.</small>
                )}
              </div>
              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" onClick={() => { setShowForm(false); setFormError('') }}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Tambahkan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal update tahap */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Update Status: {selected.nama_siswa}</h3>
              <button onClick={() => setSelected(null)}><i className="ri-close-line"></i></button>
            </div>
            <form onSubmit={updateTahap}>
              <div className="form-group">
                <label>Status Tahap</label>
                <select className="form-control" value={updateForm.status_tahap}
                  onChange={e => setUpdateForm(f => ({...f, status_tahap: e.target.value}))} required>
                  {TAHAP_ORDER.map(t => <option key={t} value={t}>{TAHAP_LABEL[t]}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Catatan</label>
                <textarea className="form-control" rows={3} value={updateForm.catatan}
                  onChange={e => setUpdateForm(f => ({...f, catatan: e.target.value}))} />
              </div>
              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" onClick={() => setSelected(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
