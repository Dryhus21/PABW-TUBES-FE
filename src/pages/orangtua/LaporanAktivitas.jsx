import { useEffect, useState } from 'react'
import api from '../../services/api'

const LEVEL_COLOR = { belum: '#94a3b8', dasar: '#3b82f6', mahir: '#f59e0b', ahli: '#10b981' }
const LEVEL_LABEL = { belum: 'Belum', dasar: 'Dasar', mahir: 'Mahir', ahli: 'Ahli' }

export default function LaporanAktivitas() {
  const [feed, setFeed]       = useState([])
  const [media, setMedia]     = useState([])
  const [anak, setAnak]       = useState([])
  const [selected, setSelected]   = useState('')
  const [loading, setLoading]     = useState(true)
  const [activeTab, setActiveTab] = useState('feed')
  const [filterStatus, setFilterStatus] = useState('semua')
  const [filterTipe, setFilterTipe]     = useState('semua')
  const [preview, setPreview]           = useState(null)

  const loadFeed = (id_siswa = '') => {
    setLoading(true)
    api.get(`/api/orangtua/feed${id_siswa ? `?id_siswa=${id_siswa}` : ''}`)
      .then(r => setFeed(r.data.data || []))
      .finally(() => setLoading(false))
  }

  const loadGaleri = (id_siswa) => {
    if (!id_siswa) return
    setLoading(true)
    api.get(`/api/orangtua/galeri?id_siswa=${id_siswa}`)
      .then(r => setMedia(r.data.data || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    api.get('/api/orangtua/anak').then(r => {
      const list = r.data.data || []
      setAnak(list)
      if (list.length > 0) {
        setSelected(list[0].id_siswa)
        loadFeed(list[0].id_siswa)
        loadGaleri(list[0].id_siswa)
      } else {
        loadFeed()
        setLoading(false)
      }
    })
  }, [])

  const handleAnakChange = (id) => {
    setSelected(id)
    if (activeTab === 'feed') loadFeed(id)
    else loadGaleri(id)
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    if (tab === 'feed') loadFeed(selected)
    else loadGaleri(selected)
  }

  const filteredFeed = filterStatus === 'semua' ? feed
    : filterStatus === 'tervalidasi' ? feed.filter(f => f.status_validasi === 'tervalidasi')
    : feed.filter(f => f.status_validasi === 'menunggu')

  const filteredMedia = filterTipe === 'semua' ? media
    : media.filter(m => m.tipe_file === filterTipe)

  return (
    <div className="mobile-page">
      {/* Selector Anak */}
      {anak.length > 1 && (
        <div className="mobile-chip-row">
          {anak.map(a => (
            <button
              key={a.id_siswa}
              className={`mobile-chip ${selected == a.id_siswa ? 'active' : ''}`}
              onClick={() => handleAnakChange(a.id_siswa)}>
              {a.nama_lengkap.split(' ')[0]}
            </button>
          ))}
        </div>
      )}

      {/* Tab utama: Feed | Galeri */}
      <div className="mobile-tab-row" style={{marginBottom: '1rem'}}>
        <button
          className={`mobile-tab ${activeTab === 'feed' ? 'active' : ''}`}
          onClick={() => handleTabChange('feed')}>
          <i className="ri-notification-3-line" style={{marginRight: 4}}></i> Feed Aktivitas
        </button>
        <button
          className={`mobile-tab ${activeTab === 'galeri' ? 'active' : ''}`}
          onClick={() => handleTabChange('galeri')}>
          <i className="ri-image-line" style={{marginRight: 4}}></i> Galeri Bukti
        </button>
      </div>

      {/* ─────────── TAB FEED ─────────── */}
      {activeTab === 'feed' && (
        <>
          {/* Filter status */}
          <div className="mobile-tab-row" style={{marginBottom: '1rem'}}>
            {[{k:'semua',l:'Semua'},{k:'tervalidasi',l:'Tervalidasi'},{k:'menunggu',l:'Menunggu'}].map(t => (
              <button key={t.k}
                className={`mobile-tab ${filterStatus === t.k ? 'active' : ''}`}
                onClick={() => setFilterStatus(t.k)}>{t.l}</button>
            ))}
          </div>

          {loading ? (
            <div className="mobile-loading"><div className="mobile-spinner"></div></div>
          ) : filteredFeed.length === 0 ? (
            <div className="mobile-empty-state">
              <i className="ri-calendar-line"></i>
              <p>Belum ada aktivitas</p>
            </div>
          ) : (
            <div className="mobile-feed-list">
              {filteredFeed.map(item => (
                <div key={item.id_log} className="mobile-feed-card">
                  {/* Header */}
                  <div className="mobile-feed-header">
                    <div className="mobile-feed-avatar">{item.nama_siswa?.charAt(0)}</div>
                    <div className="mobile-feed-meta">
                      <div className="mobile-feed-nama">{item.nama_siswa}</div>
                      <div className="mobile-feed-tanggal">{item.tanggal_sesi} &bull; {item.nama_guru}</div>
                    </div>
                    <span className={`mobile-status-badge ${item.status_validasi === 'tervalidasi' ? 'validated' : 'pending'}`}>
                      {item.status_validasi === 'tervalidasi' ? '✓' : '⧖'}
                    </span>
                  </div>

                  {/* Skill + Level */}
                  <div className="mobile-feed-skill-row">
                    <div className="mobile-feed-skill-tag">
                      <i className="ri-tools-line"></i> {item.nama_keterampilan}
                    </div>
                    <span className="mobile-level-badge" style={{background: LEVEL_COLOR[item.level_tercapai], color: '#fff'}}>
                      {LEVEL_LABEL[item.level_tercapai]}
                    </span>
                  </div>

                  {/* Catatan Guru */}
                  {item.catatan_guru && (
                    <div className="mobile-feed-catatan">
                      <i className="ri-double-quotes-l"></i> {item.catatan_guru}
                    </div>
                  )}

                  {/* Media Bukti */}
                  {item.media?.length > 0 && (
                    <div className="mobile-feed-media">
                      {item.media.slice(0, 3).map(m => (
                        m.tipe_file === 'foto'
                          ? <img key={m.id_media} src={m.path_file} alt="bukti" className="mobile-media-thumb" />
                          : <div key={m.id_media} className="mobile-media-video"><i className="ri-play-circle-fill"></i></div>
                      ))}
                      {item.media.length > 3 && (
                        <div className="mobile-media-more">+{item.media.length - 3}</div>
                      )}
                    </div>
                  )}

                  {/* Validated by */}
                  {item.status_validasi === 'tervalidasi' && (
                    <div className="mobile-validated-by">
                      <i className="ri-shield-check-fill"></i> Divalidasi oleh {item.nama_guru}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ─────────── TAB GALERI ─────────── */}
      {activeTab === 'galeri' && (
        <>
          {/* Filter tipe media */}
          <div className="mobile-tab-row" style={{marginBottom: '1rem'}}>
            {[{k:'semua',l:'Semua'},{k:'foto',l:'Foto'},{k:'video',l:'Video'}].map(f => (
              <button key={f.k}
                className={`mobile-tab ${filterTipe === f.k ? 'active' : ''}`}
                onClick={() => setFilterTipe(f.k)}>{f.l}</button>
            ))}
          </div>

          {loading ? (
            <div className="mobile-loading"><div className="mobile-spinner"></div></div>
          ) : filteredMedia.length === 0 ? (
            <div className="mobile-empty-state">
              <i className="ri-image-line"></i>
              <p>Belum ada media</p>
            </div>
          ) : (
            <div className="mobile-galeri-grid">
              {filteredMedia.map(m => (
                <div key={m.id_media} className="mobile-galeri-item" onClick={() => setPreview(m)}>
                  {m.tipe_file === 'foto' ? (
                    <img src={m.path_file} alt={m.nama_keterampilan} className="mobile-galeri-img" />
                  ) : (
                    <div className="mobile-galeri-video">
                      <i className="ri-play-circle-fill"></i>
                    </div>
                  )}
                  <div className="mobile-galeri-label">
                    <div className="mobile-galeri-skill">{m.nama_keterampilan}</div>
                    <div className="mobile-galeri-date">{m.tanggal_sesi}</div>
                  </div>
                  {m.keputusan === 'disetujui' && (
                    <div className="mobile-galeri-validated">
                      <i className="ri-shield-check-fill"></i>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Preview Modal Galeri */}
      {preview && (
        <div className="mobile-modal-overlay" onClick={() => setPreview(null)}>
          <div className="mobile-modal" onClick={e => e.stopPropagation()}>
            <button className="mobile-modal-close" onClick={() => setPreview(null)}>
              <i className="ri-close-line"></i>
            </button>
            {preview.tipe_file === 'foto' ? (
              <img src={preview.path_file} alt="" style={{width: '100%', borderRadius: 12}} />
            ) : (
              <video src={preview.path_file} controls style={{width: '100%', borderRadius: 12}} />
            )}
            <div className="mobile-modal-info">
              <div className="mobile-modal-skill">{preview.nama_keterampilan}</div>
              <div className="mobile-modal-date">{preview.tanggal_sesi}</div>
              {preview.keputusan === 'disetujui' && (
                <div className="mobile-modal-validated">
                  <i className="ri-shield-check-fill"></i> Divalidasi oleh {preview.nama_validator}
                </div>
              )}
              {preview.caption && <p className="mobile-modal-caption">{preview.caption}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
