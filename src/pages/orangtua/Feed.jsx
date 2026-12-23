import { useEffect, useState } from 'react'
import api from '../../services/api'

const LEVEL_COLOR = { belum: '#94a3b8', dasar: '#3b82f6', mahir: '#f59e0b', ahli: '#10b981' }
const LEVEL_LABEL = { belum: 'Belum', dasar: 'Dasar', mahir: 'Mahir', ahli: 'Ahli' }

export default function FeedAktivitas() {
  const [feed, setFeed]   = useState([])
  const [anak, setAnak]   = useState([])
  const [selected, setSelected] = useState('')
  const [loading, setLoading]   = useState(true)
  const [activeTab, setActiveTab] = useState('semua')

  const load = (id_siswa = '') => {
    setLoading(true)
    api.get(`/api/orangtua/feed${id_siswa ? `?id_siswa=${id_siswa}` : ''}`)
      .then(r => setFeed(r.data.data || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    api.get('/api/orangtua/anak').then(r => setAnak(r.data.data || []))
    load()
  }, [])

  const filtered = activeTab === 'semua' ? feed
    : activeTab === 'tervalidasi' ? feed.filter(f => f.status_validasi === 'tervalidasi')
    : feed.filter(f => f.status_validasi === 'menunggu')

  return (
    <div className="mobile-page">
      {/* Filter anak */}
      {anak.length > 1 && (
        <div className="mobile-chip-row">
          <button className={`mobile-chip ${selected === '' ? 'active' : ''}`} onClick={() => { setSelected(''); load('') }}>
            Semua
          </button>
          {anak.map(a => (
            <button key={a.id_siswa}
              className={`mobile-chip ${selected == a.id_siswa ? 'active' : ''}`}
              onClick={() => { setSelected(a.id_siswa); load(a.id_siswa) }}>
              {a.nama_lengkap.split(' ')[0]}
            </button>
          ))}
        </div>
      )}

      {/* Tab filter status */}
      <div className="mobile-tab-row">
        {[{k:'semua',l:'Semua'},{k:'tervalidasi',l:'Tervalidasi'},{k:'menunggu',l:'Menunggu'}].map(t => (
          <button key={t.k} className={`mobile-tab ${activeTab === t.k ? 'active' : ''}`}
            onClick={() => setActiveTab(t.k)}>{t.l}</button>
        ))}
      </div>

      {loading ? (
        <div className="mobile-loading"><div className="mobile-spinner"></div></div>
      ) : filtered.length === 0 ? (
        <div className="mobile-empty-state">
          <i className="ri-calendar-line"></i>
          <p>Belum ada aktivitas</p>
        </div>
      ) : (
        <div className="mobile-feed-list">
          {filtered.map(item => (
            <div key={item.id_log} className="mobile-feed-card">
              {/* Header */}
              <div className="mobile-feed-header">
                <div className="mobile-feed-avatar">{item.nama_siswa?.charAt(0)}</div>
                <div className="mobile-feed-meta">
                  <div className="mobile-feed-nama">{item.nama_siswa}</div>
                  <div className="mobile-feed-tanggal">{item.tanggal_sesi} • {item.nama_guru}</div>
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
                <span className="mobile-level-badge" style={{background: LEVEL_COLOR[item.level_tercapai]}}>
                  {LEVEL_LABEL[item.level_tercapai]}
                </span>
              </div>

              {/* Catatan */}
              {item.catatan_guru && (
                <div className="mobile-feed-catatan">
                  <i className="ri-double-quotes-l"></i> {item.catatan_guru}
                </div>
              )}

              {/* Media */}
              {item.media?.length > 0 && (
                <div className="mobile-feed-media">
                  {item.media.slice(0,3).map(m => (
                    m.tipe_file === 'foto'
                      ? <img key={m.id_media} src={m.path_file} alt="bukti" className="mobile-media-thumb" />
                      : <div key={m.id_media} className="mobile-media-video"><i className="ri-play-circle-fill"></i></div>
                  ))}
                  {item.media.length > 3 && <div className="mobile-media-more">+{item.media.length - 3}</div>}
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
    </div>
  )
}
