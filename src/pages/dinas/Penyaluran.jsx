import { useEffect, useState } from 'react'
import api from '../../services/api'

const STATUS_META = {
  menunggu:  { label: 'Diproses',         color: '#b45309', bg: 'rgba(245,158,11,.16)' },
  disetujui: { label: 'Diterapkan',       color: '#047857', bg: 'rgba(16,185,129,.16)' },
  ditolak:   { label: 'Ditolak',          color: '#b91c1c', bg: 'rgba(239,68,68,.14)' },
}

export default function Penyaluran() {
  const [list, setList] = useState([])
  const [siswa, setSiswa] = useState([])
  const [mitra, setMitra] = useState([])
  const [lowongan, setLowongan] = useState([])
  const [pengajuan, setPengajuan] = useState([])
  const [selectedMitra, setSelectedMitra] = useState('')
  const [kandidat, setKandidat] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [detail, setDetail] = useState(null)
  const [form, setForm] = useState({ id_siswa:'', id_mitra:'', id_lowongan:'', id_pengajuan:'', catatan:'' })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const [p, s, m, l, pj] = await Promise.all([
        api.get('/api/dinas/penyaluran'),
        api.get('/api/dinas/siswa?status=aktif'),
        api.get('/api/dinas/mitra'),
        api.get('/api/dinas/lowongan?status=buka'),
        api.get('/api/dinas/pengajuan?status=diterima'),
      ])
      setList(p.data.data || [])
      setSiswa(s.data.data || [])
      setMitra(m.data.data || [])
      setLowongan(l.data.data || [])
      setPengajuan(pj.data.data || [])
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const loadKandidat = async (idMitra) => {
    setSelectedMitra(String(idMitra))
    if (!idMitra) { setKandidat([]); return }
    try {
      const res = await api.get(`/api/dinas/mitra/${idMitra}/kandidat`)
      setKandidat(res.data.data || [])
    } catch { setKandidat([]) }
  }

  const openForm = () => {
    setForm({ id_siswa:'', id_mitra:'', id_lowongan:'', id_pengajuan:'', catatan:'' })
    setMsg('')
    setShowForm(true)
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMsg('')
    try {
      const payload = {
        id_siswa: Number(form.id_siswa),
        id_mitra: Number(form.id_mitra),
        catatan: form.catatan || null,
      }
      if (form.id_lowongan) payload.id_lowongan = Number(form.id_lowongan)
      if (form.id_pengajuan) payload.id_pengajuan = Number(form.id_pengajuan)
      await api.post('/api/dinas/penyaluran', payload)
      setShowForm(false)
      setMsg('Penyaluran berhasil diajukan, diterapkan ke lowongan, dan notifikasi dikirim ke orang tua')
      await load()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Gagal mengajukan penyaluran')
    } finally { setSaving(false) }
  }

  const openDetail = async (id) => {
    try {
      const res = await api.get(`/api/dinas/penyaluran/${id}`)
      setDetail(res.data.data)
    } catch (err) { alert(err.response?.data?.message || 'Gagal memuat detail') }
  }

  if (loading) return <div className="loading">Memuat data penyaluran...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Penyaluran Kerja ABK</h1>
          <p className="page-subtitle">Ajukan penyaluran ke mitra/lowongan — sistem langsung menerapkan dan mengirim notifikasi ke orang tua</p>
        </div>
        <button className="btn btn-primary" onClick={openForm}>
          <i className="ri-send-plane-line"></i> Ajukan Penyaluran
        </button>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="glass-panel" style={{marginBottom:'1.25rem'}}>
        <div className="card-header">
          <h3>Daftar Pengajuan Penyaluran</h3>
        </div>
        {list.length === 0 ? (
          <div className="empty-state">
            <i className="ri-hand-heart-line" style={{fontSize:'2.5rem'}}></i>
            <p>Belum ada pengajuan penyaluran</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Siswa</th><th>Mitra</th><th>Lowongan</th><th>Diajukan</th><th>Status Penyaluran</th><th>Aksi</th></tr>
              </thead>
              <tbody>
                {list.map(item => {
                  const meta = STATUS_META[item.status] || STATUS_META.menunggu
                  return (
                    <tr key={item.id_persetujuan}>
                      <td>
                        <strong>{item.nama_siswa}</strong>
                        <div style={{fontSize:'0.78rem', color:'var(--text-light)'}}>{item.nama_sekolah}</div>
                      </td>
                      <td>{item.nama_perusahaan}</td>
                      <td>{item.judul_posisi || '-'}</td>
                      <td>{String(item.tanggal_pengajuan || '').split(' ')[0]}</td>
                      <td><span className="badge" style={{background: meta.bg, color: meta.color}}>{meta.label}</span></td>
                      <td>
                        <button className="btn btn-sm btn-outline" onClick={() => openDetail(item.id_persetujuan)}>
                          <i className="ri-eye-line"></i> Detail
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="glass-panel">
        <div className="card-header">
          <h3>Kandidat Tervalidasi per Mitra</h3>
        </div>
        <div className="form-group" style={{maxWidth:360}}>
          <label>Pilih Mitra Industri</label>
          <select className="form-control" value={selectedMitra} onChange={e => loadKandidat(e.target.value)}>
            <option value="">-- Pilih Mitra --</option>
            {mitra.map(m => <option key={m.id_mitra} value={m.id_mitra}>{m.nama_perusahaan}</option>)}
          </select>
        </div>
        {selectedMitra && (
          kandidat.length === 0 ? (
            <div className="empty-state">Belum ada kandidat yang diterapkan untuk mitra ini</div>
          ) : (
            <div className="grid grid-2">
              {kandidat.map(k => (
                <div key={k.id_persetujuan} className="glass-panel" style={{padding:'1rem'}}>
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'0.5rem'}}>
                    <div style={{display:'flex', gap:'0.7rem', alignItems:'center'}}>
                      <div className="avatar-sm">{k.nama_siswa?.charAt(0)}</div>
                      <div>
                        <div style={{fontWeight:600}}>{k.nama_siswa}</div>
                        <div style={{fontSize:'0.78rem', color:'var(--text-light)'}}>{k.nama_sekolah} • {k.kelas}</div>
                      </div>
                    </div>
                    <span className="badge badge-success">Disetujui</span>
                  </div>
                  <div className="pill-row" style={{marginTop:'0.65rem'}}>
                    {(k.kompetensi_tervalidasi || []).slice(0, 6).map(v => (
                      <span key={v.id_validasi} className="badge badge-info">{v.nama_keterampilan} • {v.level_tercapai}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" style={{maxWidth:560}} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Ajukan Penyaluran Kerja</h3>
              <button onClick={() => setShowForm(false)}><i className="ri-close-line"></i></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Siswa ABK <span style={{color:'var(--danger)'}}>*</span></label>
                <select className="form-control" required value={form.id_siswa}
                  onChange={e => setForm(f => ({...f, id_siswa: e.target.value}))}>
                  <option value="">-- Pilih Siswa --</option>
                  {siswa.map(s => <option key={s.id_siswa} value={s.id_siswa}>{s.nama_lengkap} — {s.nama_sekolah}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Mitra Industri <span style={{color:'var(--danger)'}}>*</span></label>
                <select className="form-control" required value={form.id_mitra}
                  onChange={e => setForm(f => ({...f, id_mitra: e.target.value}))}>
                  <option value="">-- Pilih Mitra --</option>
                  {mitra.map(m => <option key={m.id_mitra} value={m.id_mitra}>{m.nama_perusahaan}</option>)}
                </select>
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Lowongan (opsional)</label>
                  <select className="form-control" value={form.id_lowongan}
                    onChange={e => setForm(f => ({...f, id_lowongan: e.target.value}))}>
                    <option value="">-- Tanpa lowongan --</option>
                    {lowongan.map(l => <option key={l.id_lowongan} value={l.id_lowongan}>{l.judul_posisi} — {l.nama_perusahaan}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Pengajuan Guru (opsional)</label>
                  <select className="form-control" value={form.id_pengajuan}
                    onChange={e => setForm(f => ({...f, id_pengajuan: e.target.value}))}>
                    <option value="">-- Tanpa pengajuan --</option>
                    {pengajuan.map(p => <option key={p.id_pengajuan} value={p.id_pengajuan}>{p.nama_siswa} — {p.nama_sekolah}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Catatan untuk Orang Tua</label>
                <textarea className="form-control" rows={3} value={form.catatan}
                  placeholder="Jelaskan rencana penyaluran..."
                  onChange={e => setForm(f => ({...f, catatan: e.target.value}))} />
              </div>
              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" style={{flex:1}} onClick={() => setShowForm(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{flex:2}} disabled={saving}>
                  {saving ? 'Mengirim...' : 'Ajukan Penyaluran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detail && (
        <div className="modal-overlay" onClick={() => setDetail(null)}>
          <div className="modal-card" style={{maxWidth:560}} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Detail Penyaluran</h3>
              <button onClick={() => setDetail(null)}><i className="ri-close-line"></i></button>
            </div>
            <div className="stack">
              <div>
                <strong>{detail.nama_siswa}</strong>
                <div style={{fontSize:'0.85rem', color:'var(--text-light)'}}>{detail.nama_sekolah} • {detail.kelas}</div>
              </div>
              <div style={{fontSize:'0.88rem'}}>
                Mitra: <strong>{detail.nama_perusahaan}</strong><br />
                {detail.judul_posisi && <>Posisi: {detail.judul_posisi}<br /></>}
                Status: <strong>{STATUS_META[detail.status]?.label || detail.status}</strong>
              </div>
              {detail.catatan && <div className="info-banner">{detail.catatan}</div>}
              <div>
                <div style={{fontWeight:600, marginBottom:'0.4rem'}}>Kompetensi Tervalidasi</div>
                <div className="pill-row">
                  {(detail.kompetensi_tervalidasi || []).map(v => (
                    <span key={v.id_validasi} className="badge badge-info">{v.nama_keterampilan} • {v.level_tercapai}</span>
                  ))}
                  {(!detail.kompetensi_tervalidasi || detail.kompetensi_tervalidasi.length === 0) && <span style={{color:'var(--text-light)', fontSize:'0.85rem'}}>Belum ada kompetensi tervalidasi</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
