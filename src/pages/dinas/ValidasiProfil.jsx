import { useEffect, useState } from 'react'
import api from '../../services/api'

const STATUS_META = {
  menunggu:     { label: 'Menunggu Validasi', color: '#f59e0b', bg: 'rgba(245,158,11,.14)' },
  tervalidasi:  { label: 'Tervalidasi',       color: '#059669', bg: 'rgba(16,185,129,.14)' },
  perlu_revisi: { label: 'Perlu Revisi',      color: '#dc2626', bg: 'rgba(239,68,68,.12)' },
}
const KESIAPAN_LABEL = { belum_siap: 'Belum Siap', cukup_siap: 'Cukup Siap', siap: 'Siap Kerja' }

export default function ValidasiProfil() {
  const [list, setList] = useState([])
  const [filter, setFilter] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [form, setForm] = useState({ status: 'tervalidasi', catatan: '' })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const q = filter ? `?status=${filter}` : ''
      const res = await api.get(`/api/dinas/validasi-profil${q}`)
      setList(res.data.data || [])
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [filter])

  const openDetail = async (id) => {
    setSelectedId(id)
    setDetail(null)
    setDetailLoading(true)
    setMsg('')
    try {
      const res = await api.get(`/api/dinas/validasi-profil/${id}`)
      setDetail(res.data.data)
      setForm({
        status: res.data.data?.profil?.status_verifikasi_kompetensi === 'perlu_revisi' ? 'perlu_revisi' : 'tervalidasi',
        catatan: res.data.data?.profil?.catatan_verifikasi_kompetensi || '',
      })
    } finally { setDetailLoading(false) }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!selectedId) return
    setSaving(true)
    setMsg('')
    try {
      await api.post(`/api/dinas/validasi-profil/${selectedId}`, form)
      setMsg('Status validasi profil berhasil disimpan')
      await load()
      await openDetail(selectedId)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Gagal menyimpan validasi')
    } finally { setSaving(false) }
  }

  const counts = list.reduce((acc, s) => {
    acc[s.status_verifikasi_kompetensi] = (acc[s.status_verifikasi_kompetensi] || 0) + 1
    return acc
  }, {})

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Validasi Profil Kompetensi ABK</h1>
          <p className="page-subtitle">Periksa bukti kompetensi lalu tetapkan status Tervalidasi atau Perlu Revisi</p>
        </div>
      </div>

      <div className="grid grid-3" style={{marginBottom:'1.25rem'}}>
        {[
          { k:'', label:'Semua Profil', value:list.length },
          { k:'menunggu', label:'Menunggu', value:counts.menunggu || 0 },
          { k:'tervalidasi', label:'Tervalidasi', value:counts.tervalidasi || 0 },
          { k:'perlu_revisi', label:'Perlu Revisi', value:counts.perlu_revisi || 0 },
        ].map(c => (
          <button key={c.k} type="button" onClick={() => setFilter(c.k)} className="stat-card"
            style={{textAlign:'left', border: filter === c.k ? '1px solid rgba(91,87,199,.55)' : undefined, cursor:'pointer'}}>
            <div className="stat-label">{c.label}</div>
            <div className="stat-value">{c.value}</div>
          </button>
        ))}
      </div>

      {loading ? <div className="loading">Memuat profil...</div> : (
        <div className="split-grid">
          <div className="stack">
            {list.length === 0 && (
              <div className="empty-state">
                <i className="ri-shield-check-line" style={{fontSize:'2.5rem'}}></i>
                <p>Tidak ada profil pada filter ini</p>
              </div>
            )}
            {list.map(s => {
              const meta = STATUS_META[s.status_verifikasi_kompetensi] || STATUS_META.menunggu
              return (
                <div key={s.id_siswa} className={`list-card ${selectedId === s.id_siswa ? 'active' : ''}`} onClick={() => openDetail(s.id_siswa)}>
                  <div style={{display:'flex', justifyContent:'space-between', gap:'0.5rem', alignItems:'flex-start'}}>
                    <div style={{display:'flex', gap:'0.65rem', alignItems:'center'}}>
                      <div className="avatar-sm">{s.nama_lengkap?.charAt(0)}</div>
                      <div>
                        <div style={{fontWeight:600}}>{s.nama_lengkap}</div>
                        <div style={{fontSize:'0.78rem', color:'var(--text-light)'}}>{s.kelas} • {s.nama_sekolah}</div>
                      </div>
                    </div>
                    <span className="badge" style={{background: meta.bg, color: meta.color, whiteSpace:'nowrap'}}>{meta.label}</span>
                  </div>
                  <div className="pill-row" style={{marginTop:'0.6rem', fontSize:'0.78rem', color:'var(--text-light)'}}>
                    <span>{s.jumlah_log} log</span>
                    <span>• {s.jumlah_bukti} bukti</span>
                    <span>• {s.jumlah_kompetensi} kompetensi</span>
                  </div>
                </div>
              )
            })}
          </div>

          <div>
            {!selectedId && (
              <div className="glass-panel empty-state">
                <i className="ri-file-search-line" style={{fontSize:'3rem', color:'var(--extra-light)'}}></i>
                <p>Pilih profil untuk memeriksa bukti kompetensi</p>
              </div>
            )}
            {selectedId && detailLoading && <div className="glass-panel loading">Memuat detail bukti...</div>}
            {selectedId && detail && !detailLoading && (
              <div className="stack">
                {msg && <div className={`alert ${msg.includes('berhasil') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}
                <div className="glass-panel">
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'1rem', flexWrap:'wrap'}}>
                    <div style={{display:'flex', gap:'0.9rem', alignItems:'center'}}>
                      <div className="avatar-lg">{detail.profil.nama_lengkap?.charAt(0)}</div>
                      <div>
                        <h2 style={{fontSize:'1.25rem', fontWeight:700}}>{detail.profil.nama_lengkap}</h2>
                        <p style={{color:'var(--text-light)', fontSize:'0.85rem'}}>
                          {detail.profil.kategori_disabilitas} • {detail.profil.kelas} • {detail.profil.nama_sekolah}
                        </p>
                        <p style={{color:'var(--text-light)', fontSize:'0.8rem'}}>{detail.profil.kota_kabupaten}</p>
                      </div>
                    </div>
                    <span className="badge" style={{
                      background: (STATUS_META[detail.profil.status_verifikasi_kompetensi] || STATUS_META.menunggu).bg,
                      color: (STATUS_META[detail.profil.status_verifikasi_kompetensi] || STATUS_META.menunggu).color,
                    }}>
                      {(STATUS_META[detail.profil.status_verifikasi_kompetensi] || STATUS_META.menunggu).label}
                    </span>
                  </div>
                </div>

                <div className="glass-panel">
                  <h3 style={{fontSize:'0.95rem', fontWeight:600, marginBottom:'0.75rem'}}>Bukti Kompetensi</h3>
                  {!detail.bukti?.length ? (
                    <p className="empty-state">Belum ada bukti foto/video</p>
                  ) : (
                    <div className="media-grid">
                      {detail.bukti.map(b => (
                        <div key={b.id_media} className="media-card">
                          {b.tipe_file === 'foto'
                            ? <img src={b.path_file} alt={b.nama_keterampilan || 'bukti'} />
                            : <video src={b.path_file} controls />}
                          <div className="media-caption">
                            <strong>{b.nama_keterampilan}</strong><br />{b.tanggal_sesi}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="glass-panel">
                  <h3 style={{fontSize:'0.95rem', fontWeight:600, marginBottom:'0.75rem'}}>Riwayat Log Aktivitas</h3>
                  {!detail.log_aktivitas?.length ? (
                    <p className="empty-state">Belum ada log aktivitas</p>
                  ) : (
                    <div className="log-list">
                      {detail.log_aktivitas.map(l => (
                        <div key={l.id_log} className="log-item">
                          <div className="log-date">{l.tanggal_sesi}</div>
                          <div className="log-content">
                            <div style={{display:'flex', gap:'0.4rem', flexWrap:'wrap', alignItems:'center'}}>
                              <span style={{fontWeight:600}}>{l.nama_keterampilan}</span>
                              <span className="badge badge-info">{l.level_tercapai}</span>
                              <span className="badge badge-warning">{KESIAPAN_LABEL[l.kesiapan_kerja] || l.kesiapan_kerja || '-'}</span>
                              <span className={`badge badge-${l.status_validasi === 'tervalidasi' ? 'success' : l.status_validasi === 'perlu_revisi' ? 'danger' : 'warning'}`}>{l.status_validasi}</span>
                            </div>
                            {l.catatan_guru && <p className="log-catatan">{l.catatan_guru}</p>}
                            <div style={{fontSize:'0.76rem', color:'var(--text-light)'}}>Guru: {l.nama_guru}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <form className="glass-panel" onSubmit={submit}>
                  <h3 style={{fontSize:'0.95rem', fontWeight:600, marginBottom:'0.75rem'}}>Keputusan Verifikasi</h3>
                  <div className="form-group">
                    <label>Status Profil</label>
                    <div style={{display:'flex', gap:'0.75rem', flexWrap:'wrap'}}>
                      {[
                        { v:'tervalidasi', l:'Tervalidasi', c:'#059669' },
                        { v:'perlu_revisi', l:'Perlu Revisi', c:'#dc2626' },
                      ].map(opt => (
                        <label key={opt.v} className="role-option" style={{
                          borderColor: form.status === opt.v ? opt.c : undefined,
                          background: form.status === opt.v ? opt.c : undefined,
                          color: form.status === opt.v ? '#fff' : undefined,
                        }}>
                          <input type="radio" name="status" value={opt.v} checked={form.status === opt.v}
                            onChange={e => setForm(f => ({...f, status: e.target.value}))}
                            style={{display:'none'}} />
                          {opt.l}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Catatan untuk Guru &amp; Orang Tua</label>
                    <textarea className="form-control" rows={3} value={form.catatan}
                      placeholder="Tuliskan catatan hasil verifikasi..."
                      onChange={e => setForm(f => ({...f, catatan: e.target.value}))} />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={saving}>
                    <i className="ri-shield-check-line"></i> {saving ? 'Menyimpan...' : 'Simpan Verifikasi'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
