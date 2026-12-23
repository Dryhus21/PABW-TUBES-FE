import { useEffect, useState } from 'react'
import api from '../../services/api'

const DIFF_COLOR = { dasar: '#3b82f6', menengah: '#f59e0b', lanjut: '#ef4444' }
const DIFF_BG    = { dasar: '#dbeafe', menengah: '#fef3c7', lanjut: '#fee2e2' }

export default function PanduanLatihan() {
  const [modul, setModul]       = useState([])
  const [selected, setSelected] = useState(null)
  const [anak, setAnak]         = useState([])
  const [selectedAnak, setSelectedAnak] = useState('')
  const [saving, setSaving]     = useState(null) // id_langkah yang sedang disimpan
  const [done, setDone]         = useState({})
  const [loading, setLoading]   = useState(true)
  const [view, setView]         = useState('list') // 'list' | 'detail'

  useEffect(() => {
    Promise.all([
      api.get('/api/orangtua/modul'),
      api.get('/api/orangtua/anak'),
    ]).then(([m, a]) => {
      setModul(m.data.data || [])
      const list = a.data.data || []
      setAnak(list)
      if (list.length > 0) setSelectedAnak(list[0].id_siswa)
    }).finally(() => setLoading(false))
  }, [])

  const openModul = async (m) => {
    const res = await api.get(`/api/orangtua/modul/${m.id_modul}`)
    setSelected(res.data.data)
    setView('detail')
  }

  const tandaiSelesai = async (id_langkah) => {
    if (!selectedAnak) return
    setSaving(id_langkah)
    try {
      await api.post('/api/orangtua/latihan', { id_siswa: selectedAnak, id_langkah })
      setDone(d => ({ ...d, [id_langkah]: true }))
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan')
    } finally {
      setSaving(null)
    }
  }

  if (loading) return <div className="mobile-loading"><div className="mobile-spinner"></div></div>

  if (view === 'detail' && selected) return (
    <div className="mobile-page">
      <button className="mobile-back-btn" onClick={() => setView('list')}>
        <i className="ri-arrow-left-line"></i> Kembali
      </button>

      <div className="mobile-modul-hero">
        <div className="mobile-modul-hero-tag" style={{background: DIFF_BG[selected.tingkat_kesulitan], color: DIFF_COLOR[selected.tingkat_kesulitan]}}>
          {selected.tingkat_kesulitan}
        </div>
        <h2 className="mobile-modul-hero-title">{selected.judul_modul}</h2>
        <p className="mobile-modul-hero-skill">{selected.nama_keterampilan}</p>
        {selected.deskripsi && <p className="mobile-modul-hero-desc">{selected.deskripsi}</p>}
        {selected.relevansi_industri && (
          <div className="mobile-modul-industri">
            <i className="ri-building-line"></i> {selected.relevansi_industri}
          </div>
        )}
      </div>

      {/* Pilih anak */}
      {anak.length > 1 && (
        <div className="mobile-section">
          <label className="mobile-label">Pilih Anak</label>
          <select className="mobile-select" value={selectedAnak}
            onChange={e => setSelectedAnak(e.target.value)}>
            {anak.map(a => <option key={a.id_siswa} value={a.id_siswa}>{a.nama_lengkap}</option>)}
          </select>
        </div>
      )}

      <h3 className="mobile-section-title">Langkah-langkah</h3>
      <div className="mobile-langkah-list">
        {selected.langkah?.sort((a,b) => a.urutan - b.urutan).map(l => (
          <div key={l.id_langkah} className={`mobile-langkah-card ${done[l.id_langkah] ? 'done' : ''}`}>
            <div className="mobile-langkah-num">
              {done[l.id_langkah] ? <i className="ri-check-line"></i> : l.urutan}
            </div>
            <div className="mobile-langkah-body">
              <div className="mobile-langkah-title">{l.judul_langkah}</div>
              {l.deskripsi && <p className="mobile-langkah-desc">{l.deskripsi}</p>}
              {l.video_url && (
                <a href={l.video_url} target="_blank" rel="noreferrer" className="mobile-video-btn">
                  <i className="ri-play-circle-fill"></i> Tonton Video
                </a>
              )}
              <button
                className={`mobile-selesai-btn ${done[l.id_langkah] ? 'done' : ''}`}
                onClick={() => tandaiSelesai(l.id_langkah)}
                disabled={saving === l.id_langkah || done[l.id_langkah]}>
                {done[l.id_langkah] ? '✓ Selesai' : saving === l.id_langkah ? 'Menyimpan...' : 'Tandai Selesai'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="mobile-page">
      <p className="mobile-page-sub">Pilih modul untuk mulai latihan bersama anak</p>

      {modul.length === 0 ? (
        <div className="mobile-empty-state">
          <i className="ri-book-2-line"></i>
          <p>Belum ada modul tersedia</p>
        </div>
      ) : (
        <div className="mobile-modul-list">
          {modul.map(m => (
            <div key={m.id_modul} className="mobile-modul-card" onClick={() => openModul(m)}>
              <div className="mobile-modul-card-left">
                <div className="mobile-modul-icon" style={{background: DIFF_BG[m.tingkat_kesulitan]}}>
                  <i className="ri-book-2-fill" style={{color: DIFF_COLOR[m.tingkat_kesulitan]}}></i>
                </div>
                <div>
                  <div className="mobile-modul-title">{m.judul_modul}</div>
                  <div className="mobile-modul-meta">{m.nama_keterampilan}</div>
                </div>
              </div>
              <div style={{display:'flex', alignItems:'center', gap:'0.5rem'}}>
                <span className="mobile-diff-tag" style={{background: DIFF_BG[m.tingkat_kesulitan], color: DIFF_COLOR[m.tingkat_kesulitan]}}>
                  {m.tingkat_kesulitan}
                </span>
                <i className="ri-arrow-right-s-line" style={{color:'var(--text-light)'}}></i>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
