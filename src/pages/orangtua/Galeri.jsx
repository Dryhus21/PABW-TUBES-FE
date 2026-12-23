import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function Galeri() {
  const [media, setMedia]   = useState([])
  const [anak, setAnak]     = useState([])
  const [selected, setSelected] = useState('')
  const [preview, setPreview]   = useState(null)
  const [filter, setFilter]     = useState('semua')
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    api.get('/api/orangtua/anak').then(r => {
      const list = r.data.data || []
      setAnak(list)
      if (list.length > 0) loadGaleri(list[0].id_siswa)
    })
  }, [])

  const loadGaleri = (id) => {
    setSelected(id)
    setLoading(true)
    api.get(`/api/orangtua/galeri?id_siswa=${id}`)
      .then(r => setMedia(r.data.data || []))
      .finally(() => setLoading(false))
  }

  const filtered = filter === 'semua' ? media
    : filter === 'foto' ? media.filter(m => m.tipe_file === 'foto')
    : media.filter(m => m.tipe_file === 'video')

  return (
    <div className="mobile-page">
      {/* Selector anak */}
      {anak.length > 1 && (
        <div className="mobile-chip-row">
          {anak.map(a => (
            <button key={a.id_siswa}
              className={`mobile-chip ${selected == a.id_siswa ? 'active' : ''}`}
              onClick={() => loadGaleri(a.id_siswa)}>
              {a.nama_lengkap.split(' ')[0]}
            </button>
          ))}
        </div>
      )}

      {/* Filter tipe */}
      <div className="mobile-tab-row">
        {[{k:'semua',l:'Semua'},{k:'foto',l:'Foto'},{k:'video',l:'Video'}].map(f => (
          <button key={f.k} className={`mobile-tab ${filter===f.k?'active':''}`}
            onClick={() => setFilter(f.k)}>{f.l}</button>
        ))}
      </div>

      {loading ? (
        <div className="mobile-loading"><div className="mobile-spinner"></div></div>
      ) : filtered.length === 0 ? (
        <div className="mobile-empty-state">
          <i className="ri-image-line"></i>
          <p>Belum ada media</p>
        </div>
      ) : (
        <div className="mobile-galeri-grid">
          {filtered.map(m => (
            <div key={m.id_media} className="mobile-galeri-item" onClick={() => setPreview(m)}>
              {m.tipe_file === 'foto' ? (
                <img src={m.path_file} alt={m.nama_keterampilan}
                  className="mobile-galeri-img" />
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

      {/* Preview Modal */}
      {preview && (
        <div className="mobile-modal-overlay" onClick={() => setPreview(null)}>
          <div className="mobile-modal" onClick={e => e.stopPropagation()}>
            <button className="mobile-modal-close" onClick={() => setPreview(null)}>
              <i className="ri-close-line"></i>
            </button>
            {preview.tipe_file === 'foto' ? (
              <img src={preview.path_file} alt="" style={{width:'100%', borderRadius:12}} />
            ) : (
              <video src={preview.path_file} controls style={{width:'100%', borderRadius:12}} />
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
