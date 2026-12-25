import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'

const LEVEL_COLOR = { belum: '#94a3b8', dasar: '#3b82f6', mahir: '#f59e0b', ahli: '#10b981' }
const LEVEL_LABEL = { belum: 'Belum', dasar: 'Dasar', mahir: 'Mahir', ahli: 'Ahli' }

const emptyLogForm = () => ({
  id_modul: '',
  level_tercapai: 'dasar',
  kesiapan_kerja: 'belum_siap',
  catatan_guru: '',
  tanggal_sesi: new Date().toISOString().split('T')[0],
})

export default function ProfilSiswa() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData]   = useState(null)
  const [tab, setTab]     = useState('log')
  const [showForm, setShowForm] = useState(false)
  const [keterampilan, setKeterampilan] = useState([])
  const [logForm, setLogForm] = useState(emptyLogForm())
  const [logError, setLogError] = useState('')
  const [editLog, setEditLog] = useState(null)
  const [editForm, setEditForm] = useState({ level_tercapai: 'dasar', kesiapan_kerja: 'belum_siap', tanggal_sesi: '', catatan_guru: '' })
  const [editError, setEditError] = useState('')
  const [editSaving, setEditSaving] = useState(false)
  const [mediaFiles, setMediaFiles] = useState([])
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = () => {
    Promise.all([
      api.get(`/api/guru/siswa/${id}`),
      api.get('/api/guru/modul'),
    ]).then(([s, k]) => {
      setData(s.data.data)
      setKeterampilan(k.data.data || [])
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  const usedSkillIds = new Set((data?.log_aktivitas || []).map(l => Number(l.id_keterampilan)))
  const availableKeterampilan = keterampilan.filter(k => !usedSkillIds.has(Number(k.id_keterampilan)))

  const openInput = () => {
    setLogForm(emptyLogForm())
    setMediaFiles([])
    setLogError('')
    setShowForm(true)
  }

  const openEdit = (l) => {
    setEditLog(l)
    setEditForm({
      level_tercapai: l.level_tercapai || 'dasar',
      kesiapan_kerja: l.kesiapan_kerja || 'belum_siap',
      tanggal_sesi: l.tanggal_sesi || new Date().toISOString().split('T')[0],
      catatan_guru: l.catatan_guru || '',
    })
    setEditError('')
  }

  const handleMediaAdd = (e) => {
    const files = Array.from(e.target.files)
    const newMedia = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      caption: '',
      tipe: file.type.startsWith('video') ? 'video' : 'foto'
    }))
    setMediaFiles(prev => [...prev, ...newMedia])
    e.target.value = ''
  }

  const removeMedia = (idx) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== idx))
  }

  const submitLog = async e => {
    e.preventDefault()
    setSaving(true)
    setLogError('')
    try {
      const res = await api.post('/api/guru/log', { ...logForm, id_siswa: parseInt(id) })
      const id_log = res.data.data?.id_log

      if (id_log && mediaFiles.length > 0) {
        for (const m of mediaFiles) {
          const base64 = await fileToBase64(m.file)
          await api.post('/api/guru/media', {
            id_log,
            tipe_file: m.tipe,
            caption: m.caption,
            path_file: base64
          }).catch(() => {})
        }
      }

      setShowForm(false)
      setLogForm(emptyLogForm())
      setMediaFiles([])
      load()
    } catch (err) {
      setLogError(err.response?.data?.message || 'Gagal menyimpan log')
    } finally {
      setSaving(false)
    }
  }

  const submitEdit = async e => {
    e.preventDefault()
    if (!editLog) return
    setEditSaving(true)
    setEditError('')
    try {
      await api.put(`/api/guru/log/${editLog.id_log}`, editForm)
      setEditLog(null)
      load()
    } catch (err) {
      setEditError(err.response?.data?.message || 'Gagal memperbarui log')
    } finally {
      setEditSaving(false)
    }
  }

  const fileToBase64 = (file) => new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.readAsDataURL(file)
  })

  if (loading) return <div className="loading">Memuat...</div>
  if (!data)   return <div className="empty-state">Siswa tidak ditemukan</div>

  return (
    <div>
      <button className="btn btn-outline btn-sm" onClick={() => navigate(-1)} style={{marginBottom:'1rem'}}>
        <i className="ri-arrow-left-line"></i> Kembali
      </button>

      <div className="profil-header card">
        <div className="profil-avatar">{data.nama_lengkap?.charAt(0)}</div>
        <div className="profil-info">
          <h2>{data.nama_lengkap}</h2>
          <p>{data.kategori_disabilitas} &bull; {data.kelas} &bull; {data.nama_sekolah}</p>
          <div style={{display:'flex', gap:'0.5rem', marginTop:'0.5rem'}}>
            <span className={`badge badge-${data.status === 'aktif' ? 'success' : 'warning'}`}>{data.status}</span>
            {data.pipeline?.length > 0 && (
              <span className="badge badge-info">Pipeline: {data.pipeline[0].status_tahap}</span>
            )}
          </div>
        </div>
        <button className="btn btn-primary" onClick={openInput}>
          <i className="ri-add-line"></i> Input Log Aktivitas
        </button>
      </div>

      {/* ===== MODAL INPUT LOG ===== */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" style={{maxWidth:560}} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Input Log Aktivitas — {data.nama_lengkap}</h3>
              <button onClick={() => setShowForm(false)}><i className="ri-close-line"></i></button>
            </div>
            {logError && <div className="alert alert-error">{logError}</div>}
            <form onSubmit={submitLog}>
              <div className="form-group">
                <label>Keterampilan</label>
                <select className="form-control" value={logForm.id_modul}
                  onChange={e => setLogForm(f => ({...f, id_modul: e.target.value}))} required>
                  <option value="">-- Pilih Keterampilan (dari Modul Ajar) --</option>
                  {availableKeterampilan.map(k => (
                    <option key={k.id_modul} value={k.id_modul}>
                      {k.judul_modul} — {k.nama_keterampilan}
                    </option>
                  ))}
                </select>
                {availableKeterampilan.length === 0 ? (
                  <div className="info-banner" style={{marginTop:8}}>
                    Semua keterampilan dari modul ajar sudah memiliki log untuk siswa ini. Gunakan tombol <strong>Edit</strong> pada log yang ada untuk memperbarui level.
                  </div>
                ) : (
                  <small style={{color:'var(--text-light)', fontSize:'0.78rem', display:'block', marginTop:4}}>
                    Keterampilan diambil dari Modul Ajar. Satu keterampilan hanya dapat memiliki satu log; untuk menaikkan level, edit log yang sudah dibuat.
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>Level Tercapai</label>
                <div className="level-selector">
                  {['belum','dasar','mahir','ahli'].map(l => (
                    <label key={l} className={`level-option ${logForm.level_tercapai === l ? 'active' : ''}`}
                      style={logForm.level_tercapai === l ? {background: LEVEL_COLOR[l], color:'white', borderColor: LEVEL_COLOR[l]} : {}}>
                      <input type="radio" value={l} checked={logForm.level_tercapai === l}
                        onChange={e => setLogForm(f => ({...f, level_tercapai: e.target.value}))}
                        style={{display:'none'}} />
                      {LEVEL_LABEL[l]}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Kesiapan Kerja</label>
                <select className="form-control" value={logForm.kesiapan_kerja}
                  onChange={e => setLogForm(f => ({...f, kesiapan_kerja: e.target.value}))}>
                  <option value="belum_siap">Belum Siap</option>
                  <option value="cukup_siap">Cukup Siap</option>
                  <option value="siap">Siap Kerja</option>
                </select>
              </div>

              <div className="form-group">
                <label>Tanggal Sesi</label>
                <input type="date" className="form-control" value={logForm.tanggal_sesi}
                  onChange={e => setLogForm(f => ({...f, tanggal_sesi: e.target.value}))} required />
              </div>

              <div className="form-group">
                <label>Catatan Observasi</label>
                <textarea className="form-control" rows={3} placeholder="Deskripsikan aktivitas yang dilakukan siswa..."
                  value={logForm.catatan_guru}
                  onChange={e => setLogForm(f => ({...f, catatan_guru: e.target.value}))} />
              </div>

              <div className="form-group">
                <label>Foto / Video Bukti Aktivitas</label>
                <div className="media-upload-area">
                  <label className="media-upload-btn" htmlFor="media-upload">
                    <i className="ri-image-add-line"></i>
                    <span>Tambah Foto/Video</span>
                    <small>JPG, PNG, MP4 (maks. 10MB)</small>
                  </label>
                  <input
                    id="media-upload"
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    style={{display:'none'}}
                    onChange={handleMediaAdd}
                  />
                </div>

                {mediaFiles.length > 0 && (
                  <div className="media-preview-grid">
                    {mediaFiles.map((m, idx) => (
                      <div key={idx} className="media-preview-item">
                        {m.tipe === 'foto' ? (
                          <img src={m.preview} alt="preview" className="media-preview-img" />
                        ) : (
                          <div className="media-preview-video">
                            <i className="ri-video-line"></i>
                            <span>{m.file.name}</span>
                          </div>
                        )}
                        <div className="media-preview-actions">
                          <input
                            className="form-control"
                            style={{fontSize:'0.8rem', padding:'4px 8px'}}
                            placeholder="Caption (opsional)"
                            value={m.caption}
                            onChange={e => {
                              const updated = [...mediaFiles]
                              updated[idx].caption = e.target.value
                              setMediaFiles(updated)
                            }}
                          />
                          <button type="button" className="media-remove-btn" onClick={() => removeMedia(idx)}>
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving || availableKeterampilan.length === 0}>
                  {saving ? 'Menyimpan...' : 'Simpan Log'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL EDIT LOG ===== */}
      {editLog && (
        <div className="modal-overlay" onClick={() => setEditLog(null)}>
          <div className="modal-card" style={{maxWidth:520}} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Log Aktivitas — {editLog.judul_modul || editLog.nama_keterampilan}</h3>
              <button onClick={() => setEditLog(null)}><i className="ri-close-line"></i></button>
            </div>
            {editError && <div className="alert alert-error">{editError}</div>}
            <form onSubmit={submitEdit}>
              <div className="info-banner" style={{marginBottom:'1rem'}}>
                Siswa: <strong>{data.nama_lengkap}</strong> • Keterampilan: <strong>{editLog.judul_modul || editLog.nama_keterampilan}</strong>
              </div>
              <div className="form-group">
                <label>Level Tercapai</label>
                <div className="level-selector">
                  {['belum','dasar','mahir','ahli'].map(l => (
                    <label key={l} className={`level-option ${editForm.level_tercapai === l ? 'active' : ''}`}
                      style={editForm.level_tercapai === l ? {background: LEVEL_COLOR[l], color:'white', borderColor: LEVEL_COLOR[l]} : {}}>
                      <input type="radio" value={l} checked={editForm.level_tercapai === l}
                        onChange={e => setEditForm(f => ({...f, level_tercapai: e.target.value}))}
                        style={{display:'none'}} />
                      {LEVEL_LABEL[l]}
                    </label>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Kesiapan Kerja</label>
                <select className="form-control" value={editForm.kesiapan_kerja}
                  onChange={e => setEditForm(f => ({...f, kesiapan_kerja: e.target.value}))}>
                  <option value="belum_siap">Belum Siap</option>
                  <option value="cukup_siap">Cukup Siap</option>
                  <option value="siap">Siap Kerja</option>
                </select>
              </div>
              <div className="form-group">
                <label>Tanggal Sesi</label>
                <input type="date" className="form-control" value={editForm.tanggal_sesi}
                  onChange={e => setEditForm(f => ({...f, tanggal_sesi: e.target.value}))} required />
              </div>
              <div className="form-group">
                <label>Catatan Observasi</label>
                <textarea className="form-control" rows={3} value={editForm.catatan_guru}
                  onChange={e => setEditForm(f => ({...f, catatan_guru: e.target.value}))} />
              </div>
              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" onClick={() => setEditLog(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={editSaving}>
                  {editSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== TABS ===== */}
      <div className="tabs">
        {[
          {key:'log',label:'Log Aktivitas'},
          {key:'kompetensi',label:'Kompetensi Tervalidasi'},
          {key:'pipeline',label:'Status Pengajuan'}
        ].map(t => (
          <button key={t.key} className={`tab-btn ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'log' && (
        <div className="card">
          {!data.log_aktivitas?.length ? (
            <p className="empty-state">Belum ada log aktivitas</p>
          ) : (
            <div className="log-list">
              {data.log_aktivitas.map(l => (
                <div key={l.id_log} className="log-item">
                  <div className="log-date">{l.tanggal_sesi}</div>
                  <div className="log-content">
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'0.75rem'}}>
                      <div>
                        <div className="log-skill">{l.judul_modul || l.nama_keterampilan}</div>
                        {l.judul_modul && l.nama_keterampilan && (
                          <div style={{fontSize:'0.78rem', color:'var(--text-light)'}}>{l.nama_keterampilan}</div>
                        )}
                      </div>
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(l)}>
                        <i className="ri-edit-line"></i> Edit
                      </button>
                    </div>
                    <div style={{display:'flex', gap:'0.4rem', flexWrap:'wrap', marginTop:'0.25rem'}}>
                      <span className="badge" style={{background: LEVEL_COLOR[l.level_tercapai], color:'white'}}>
                        {LEVEL_LABEL[l.level_tercapai]}
                      </span>
                      <span className={`badge badge-${l.status_validasi === 'tervalidasi' ? 'success' : l.status_validasi === 'perlu_revisi' ? 'danger' : 'warning'}`}>
                        {l.status_validasi}
                      </span>
                      {l.kesiapan_kerja && (
                        <span className="badge badge-info">
                          Kesiapan: {l.kesiapan_kerja.replace('_', ' ')}
                        </span>
                      )}
                    </div>
                    {l.catatan_guru && <p className="log-catatan">{l.catatan_guru}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'kompetensi' && (
        <div className="card">
          {!data.kompetensi_validated?.length ? (
            <p className="empty-state">Belum ada kompetensi yang tervalidasi</p>
          ) : (
            <div className="grid grid-2">
              {data.kompetensi_validated.map(v => (
                <div key={v.id_validasi} className="kompetensi-card">
                  <div className="kompetensi-skill">{v.nama_keterampilan}</div>
                  <span className="badge" style={{background: LEVEL_COLOR[v.level_tercapai], color:'white'}}>
                    {LEVEL_LABEL[v.level_tercapai]}
                  </span>
                  <div className="kompetensi-date">Divalidasi: {v.tanggal_validasi?.split(' ')[0]}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'pipeline' && (
        <div className="card">
          {!data.pipeline?.length ? (
            <p className="empty-state">Belum ada pengajuan ke dinas</p>
          ) : (
            data.pipeline.map((p, i) => (
              <div key={i} className="pipeline-item">
                <div>
                  {p.nama_perusahaan && <strong>{p.nama_perusahaan}</strong>}
                  {p.judul_posisi && <span> &mdash; {p.judul_posisi}</span>}
                </div>
                <span className={`badge badge-pipeline`}>{p.status_tahap}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
