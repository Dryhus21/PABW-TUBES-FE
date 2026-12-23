import { useEffect, useState } from 'react'
import api from '../../services/api'

const STATUS_COLOR = { diajukan: '#f59e0b', diterima: '#10b981', dikembalikan: '#ef4444' }

export default function LaporanPengajuan() {
  const [pengajuan, setPengajuan] = useState([])
  const [siswa, setSiswa]         = useState([])
  const [showForm, setShowForm]   = useState(false)
  const [form, setForm]           = useState({ id_siswa: '', keterangan: '' })
  const [saving, setSaving]       = useState(false)
  const [loading, setLoading]     = useState(true)

  const load = () => {
    Promise.all([
      api.get('/api/guru/pengajuan'),
      api.get('/api/guru/siswa'),
    ]).then(([p, s]) => {
      setPengajuan(p.data.data || [])
      setSiswa(s.data.data || [])
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const submit = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/api/guru/pengajuan', form)
      setShowForm(false)
      setForm({ id_siswa: '', keterangan: '' })
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengajukan')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Laporan & Pengajuan ke Dinas</h1>
          <p className="page-subtitle">{pengajuan.length} total pengajuan</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <i className="ri-add-line"></i> Ajukan Siswa
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-3" style={{marginBottom:'2rem'}}>
        {[{status:'diajukan',label:'Menunggu Review'},{status:'diterima',label:'Diterima'},{status:'dikembalikan',label:'Dikembalikan'}].map(s => (
          <div key={s.status} className="stat-card">
            <div className="stat-value" style={{color: STATUS_COLOR[s.status]}}>
              {pengajuan.filter(p => p.status === s.status).length}
            </div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        {pengajuan.length === 0 ? (
          <div className="empty-state">
            <i className="ri-send-plane-line" style={{fontSize:'3rem', color:'var(--extra-light)'}}></i>
            <p>Belum ada pengajuan</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Siswa</th>
                  <th>Sekolah</th>
                  <th>Tanggal Pengajuan</th>
                  <th>Status</th>
                  <th>Catatan Dinas</th>
                </tr>
              </thead>
              <tbody>
                {pengajuan.map(p => (
                  <tr key={p.id_pengajuan}>
                    <td>
                      <div style={{display:'flex', alignItems:'center', gap:'0.5rem'}}>
                        <div className="avatar-sm">{p.nama_siswa?.charAt(0)}</div>
                        {p.nama_siswa}
                      </div>
                    </td>
                    <td>{p.nama_sekolah}</td>
                    <td>{p.tanggal_pengajuan?.split(' ')[0]}</td>
                    <td>
                      <span className="badge" style={{background: STATUS_COLOR[p.status], color:'white'}}>
                        {p.status}
                      </span>
                    </td>
                    <td>{p.catatan_dinas || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Ajukan Siswa ke Dinas</h3>
              <button onClick={() => setShowForm(false)}><i className="ri-close-line"></i></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Pilih Siswa</label>
                <select className="form-control" value={form.id_siswa}
                  onChange={e => setForm(f => ({...f, id_siswa: e.target.value}))} required>
                  <option value="">-- Pilih Siswa --</option>
                  {siswa.map(s => (
                    <option key={s.id_siswa} value={s.id_siswa}>
                      {s.nama_lengkap} ({s.kategori_disabilitas || 'ABK'})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Keterangan Pengajuan</label>
                <textarea className="form-control" rows={4}
                  placeholder="Jelaskan kemampuan dan kesiapan siswa untuk disalurkan ke mitra industri..."
                  value={form.keterangan}
                  onChange={e => setForm(f => ({...f, keterangan: e.target.value}))} />
              </div>
              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Mengajukan...' : 'Kirim Pengajuan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
