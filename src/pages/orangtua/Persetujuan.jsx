import { useEffect, useState } from 'react'
import api from '../../services/api'

const STATUS_META = {
  menunggu:  { label: 'Menunggu Keputusan', color: '#b45309', bg: 'rgba(245,158,11,.16)' },
  disetujui: { label: 'Disetujui',          color: '#047857', bg: 'rgba(16,185,129,.16)' },
  ditolak:   { label: 'Ditolak',            color: '#b91c1c', bg: 'rgba(239,68,68,.14)' },
}

export default function Persetujuan() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [keputusan, setKeputusan] = useState('disetujui')
  const [catatan, setCatatan] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/orangtua/persetujuan')
      setList(res.data.data || [])
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openModal = (item, k) => {
    setSelected(item)
    setKeputusan(k)
    setCatatan('')
    setMsg('')
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!selected) return
    setSaving(true)
    setMsg('')
    try {
      await api.post(`/api/orangtua/persetujuan/${selected.id_persetujuan}`, { keputusan, catatan })
      setSelected(null)
      setMsg('Keputusan persetujuan berhasil disimpan')
      await load()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Gagal menyimpan keputusan')
    } finally { setSaving(false) }
  }

  if (loading) return <div className="mobile-loading"><div className="mobile-spinner"></div><span>Memuat...</span></div>

  return (
    <div className="mobile-page">
      <h1 className="mobile-greeting-name" style={{fontSize:'1.35rem', marginBottom:'0.25rem'}}>Persetujuan Data</h1>
      <p className="mobile-page-sub">Setujui atau tolak permintaan penyaluran data anak Anda ke mitra industri.</p>

      {msg && <div className="alert alert-success" style={{marginBottom:'1rem'}}>{msg}</div>}

      {list.length === 0 ? (
        <div className="mobile-empty-state">
          <i className="ri-shield-user-line"></i>
          <p>Belum ada permintaan persetujuan data</p>
        </div>
      ) : (
        <div className="mobile-feed-list">
          {list.map(item => {
            const meta = STATUS_META[item.status] || STATUS_META.menunggu
            return (
              <div key={item.id_persetujuan} className="mobile-feed-card">
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'0.5rem'}}>
                  <div style={{display:'flex', gap:'0.7rem', alignItems:'center'}}>
                    <div className="mobile-feed-avatar">{item.nama_siswa?.charAt(0)}</div>
                    <div>
                      <div className="mobile-feed-nama">{item.nama_siswa}</div>
                      <div className="mobile-feed-tanggal">{item.nama_sekolah} • {item.kelas}</div>
                    </div>
                  </div>
                  <span className="badge" style={{background: meta.bg, color: meta.color, whiteSpace:'nowrap'}}>{meta.label}</span>
                </div>

                <div className="mobile-feed-catatan" style={{marginTop:'0.75rem', fontStyle:'normal'}}>
                  <div style={{fontSize:'0.8rem', marginBottom:'0.25rem'}}>
                    <i className="ri-building-line"></i> Mitra: <strong>{item.nama_perusahaan}</strong>
                  </div>
                  {item.judul_posisi && (
                    <div style={{fontSize:'0.8rem', marginBottom:'0.25rem'}}>
                      <i className="ri-briefcase-line"></i> Posisi: {item.judul_posisi}
                    </div>
                  )}
                  <div style={{fontSize:'0.78rem'}}>Diajukan oleh {item.nama_pengaju}</div>
                  {item.catatan && <div style={{fontSize:'0.78rem', marginTop:'0.35rem'}}>Catatan: {item.catatan}</div>}
                </div>

                {item.status === 'menunggu' && (
                  <div style={{display:'flex', gap:'0.6rem', marginTop:'0.85rem'}}>
                    <button className="btn btn-outline btn-sm" style={{flex:1}} onClick={() => openModal(item, 'ditolak')}>
                      <i className="ri-close-circle-line"></i> Tolak
                    </button>
                    <button className="btn btn-primary btn-sm" style={{flex:1}} onClick={() => openModal(item, 'disetujui')}>
                      <i className="ri-checkbox-circle-line"></i> Setujui
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {selected && (
        <div className="mobile-modal-overlay" onClick={() => setSelected(null)}>
          <div className="mobile-modal" onClick={e => e.stopPropagation()}>
            <button className="mobile-modal-close" onClick={() => setSelected(null)}><i className="ri-close-line"></i></button>
            <h3 style={{fontSize:'1.05rem', fontWeight:700, marginBottom:'0.35rem'}}>
              {keputusan === 'disetujui' ? 'Setujui Penyaluran Data' : 'Tolak Penyaluran Data'}
            </h3>
            <p style={{fontSize:'0.85rem', color:'var(--text-light)', marginBottom:'1rem'}}>
              {selected.nama_siswa} → {selected.nama_perusahaan}
            </p>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Catatan (opsional)</label>
                <textarea className="form-control" rows={3} value={catatan}
                  onChange={e => setCatatan(e.target.value)}
                  placeholder="Tambahkan catatan untuk dinas..." />
              </div>
              <div style={{display:'flex', gap:'0.6rem'}}>
                <button type="button" className="btn btn-outline" style={{flex:1}} onClick={() => setSelected(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{flex:2}} disabled={saving}>
                  {saving ? 'Menyimpan...' : (keputusan === 'disetujui' ? 'Ya, Setujui' : 'Ya, Tolak')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
