import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

const EMPTY_FORM = {
  nama_lengkap: '',
  tanggal_lahir: '',
  jenis_kelamin: 'L',
  kategori_disabilitas: '',
  kelas: '',
  nama_orangtua: '',
  kontak_orangtua: '',
  status: 'aktif',
}

const DISABILITAS_OPTIONS = [
  'Tunarungu',
  'Tunagrahita',
  'Tunadaksa',
  'Tunanetra',
  'Autisme',
  'Down Syndrome',
  'Lainnya',
]

export default function DaftarSiswa() {
  const [siswa, setSiswa]     = useState([])
  const [search, setSearch]   = useState('')
  const [loading, setLoading] = useState(true)

  // modal state
  const [modal, setModal]     = useState(null) // null | 'tambah' | 'edit' | 'hapus'
  const [selected, setSelected] = useState(null)
  const [form, setForm]       = useState(EMPTY_FORM)
  const [saving, setSaving]   = useState(false)
  const [msg, setMsg]         = useState('')

  const load = () => {
    setLoading(true)
    api.get('/api/guru/siswa')
      .then(r => setSiswa(r.data.data || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = siswa.filter(s =>
    (s.nama_lengkap || '').toLowerCase().includes(search.toLowerCase()) ||
    (s.kategori_disabilitas || '').toLowerCase().includes(search.toLowerCase())
  )

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const openTambah = () => {
    setForm(EMPTY_FORM)
    setMsg('')
    setModal('tambah')
  }

  const openEdit = (s) => {
    setSelected(s)
    setForm({
      nama_lengkap:          s.nama_lengkap || '',
      tanggal_lahir:         s.tanggal_lahir || '',
      jenis_kelamin:         s.jenis_kelamin || 'L',
      kategori_disabilitas:  s.kategori_disabilitas || '',
      kelas:                 s.kelas || '',
      nama_orangtua:         s.nama_orangtua || '',
      kontak_orangtua:       s.kontak_orangtua || '',
      status:                s.status || 'aktif',
    })
    setMsg('')
    setModal('edit')
  }

  const openHapus = (s) => {
    setSelected(s)
    setMsg('')
    setModal('hapus')
  }

  const closeModal = () => { setModal(null); setSelected(null); setMsg('') }

  const submitTambah = async e => {
    e.preventDefault()
    setSaving(true)
    setMsg('')
    try {
      await api.post('/api/guru/siswa', form)
      load()
      closeModal()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Gagal menambah siswa')
    } finally {
      setSaving(false)
    }
  }

  const submitEdit = async e => {
    e.preventDefault()
    setSaving(true)
    setMsg('')
    try {
      await api.put(`/api/guru/siswa/${selected.id_siswa}`, form)
      load()
      closeModal()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Gagal memperbarui siswa')
    } finally {
      setSaving(false)
    }
  }

  const submitHapus = async () => {
    setSaving(true)
    setMsg('')
    try {
      await api.delete(`/api/guru/siswa/${selected.id_siswa}`)
      load()
      closeModal()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Gagal menghapus siswa')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daftar Siswa</h1>
          <p className="page-subtitle">{siswa.length} siswa terdaftar di kelas Anda</p>
        </div>
        <button className="btn btn-primary" onClick={openTambah}>
          <i className="ri-user-add-line"></i> Tambah Siswa
        </button>
      </div>

      <div className="card">
        <div className="card-toolbar">
          <div className="search-box">
            <i className="ri-search-line"></i>
            <input
              type="text" placeholder="Cari nama atau disabilitas..."
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <i className="ri-group-line" style={{fontSize:'3rem', color:'var(--extra-light)'}}></i>
            <p>Belum ada siswa</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama Siswa</th>
                  <th>Kelas</th>
                  <th>Disabilitas</th>
                  <th>Sekolah</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id_siswa}>
                    <td>
                      <div className="student-name">
                        <div className="avatar-sm">{(s.nama_lengkap || '?').charAt(0)}</div>
                        <span>{s.nama_lengkap}</span>
                      </div>
                    </td>
                    <td>{s.kelas || '-'}</td>
                    <td>
                      <span className="badge badge-info">{s.kategori_disabilitas || '-'}</span>
                    </td>
                    <td>{s.nama_sekolah || '-'}</td>
                    <td>
                      <span className={`badge badge-${s.status === 'aktif' ? 'success' : 'warning'}`}>
                        {s.status}
                      </span>
                    </td>
                    <td>
                      <div style={{display:'flex', gap:'0.5rem', flexWrap:'wrap'}}>
                        <Link to={`/guru/siswa/${s.id_siswa}`} className="btn btn-sm btn-outline">
                          <i className="ri-eye-line"></i> Detail
                        </Link>
                        <button className="btn btn-sm" style={{background:'#eff6ff',color:'#1d4ed8'}} onClick={() => openEdit(s)}>
                          <i className="ri-edit-line"></i> Edit
                        </button>
                        <button className="btn btn-sm" style={{background:'#fef2f2',color:'#dc2626'}} onClick={() => openHapus(s)}>
                          <i className="ri-delete-bin-line"></i> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Modal Tambah / Edit ── */}
      {(modal === 'tambah' || modal === 'edit') && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) closeModal() }}>
          <div className="modal-card" style={{maxWidth: 540}}>
            <div className="modal-header">
              <h3>{modal === 'tambah' ? 'Tambah Siswa Baru' : 'Edit Data Siswa'}</h3>
              <button onClick={closeModal} aria-label="Tutup"><i className="ri-close-line"></i></button>
            </div>

            {msg && <div className="alert alert-danger" style={{marginBottom:'1rem'}}>{msg}</div>}

            <form onSubmit={modal === 'tambah' ? submitTambah : submitEdit}>
              <div className="form-group">
                <label>Nama Lengkap <span style={{color:'var(--danger)'}}>*</span></label>
                <input name="nama_lengkap" className="form-control"
                  placeholder="Nama lengkap siswa"
                  value={form.nama_lengkap} onChange={handle} required />
              </div>

              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 1rem'}}>
                <div className="form-group">
                  <label>Tanggal Lahir</label>
                  <input name="tanggal_lahir" type="date" className="form-control"
                    value={form.tanggal_lahir} onChange={handle} />
                </div>
                <div className="form-group">
                  <label>Jenis Kelamin</label>
                  <select name="jenis_kelamin" className="form-control" value={form.jenis_kelamin} onChange={handle}>
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
              </div>

              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 1rem'}}>
                <div className="form-group">
                  <label>Kategori Disabilitas <span style={{color:'var(--danger)'}}>*</span></label>
                  <select name="kategori_disabilitas" className="form-control"
                    value={form.kategori_disabilitas} onChange={handle} required>
                    <option value="">-- Pilih --</option>
                    {DISABILITAS_OPTIONS.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Kelas</label>
                  <input name="kelas" className="form-control" placeholder="Contoh: X-A"
                    value={form.kelas} onChange={handle} />
                </div>
              </div>

              <div className="form-group">
                <label>Nama Orang Tua / Wali</label>
                <input name="nama_orangtua" className="form-control" placeholder="Nama orang tua/wali"
                  value={form.nama_orangtua} onChange={handle} />
              </div>

              <div className="form-group">
                <label>Kontak Orang Tua</label>
                <input name="kontak_orangtua" className="form-control" placeholder="08xx"
                  value={form.kontak_orangtua} onChange={handle} />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select name="status" className="form-control" value={form.status} onChange={handle}>
                  <option value="aktif">Aktif</option>
                  <option value="nonaktif">Nonaktif</option>
                </select>
              </div>

              <div style={{display:'flex', gap:'0.75rem', marginTop:'0.5rem'}}>
                <button type="button" className="btn btn-outline" style={{flex:1}} onClick={closeModal}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" style={{flex:2}} disabled={saving}>
                  {saving ? 'Menyimpan...' : (modal === 'tambah' ? 'Tambah Siswa' : 'Simpan Perubahan')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal Konfirmasi Hapus ── */}
      {modal === 'hapus' && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) closeModal() }}>
          <div className="modal-card" style={{maxWidth: 400}}>
            <div className="modal-header">
              <h3>Hapus Siswa</h3>
              <button onClick={closeModal} aria-label="Tutup"><i className="ri-close-line"></i></button>
            </div>
            <p style={{color:'var(--text-light)', marginBottom:'1.25rem'}}>
              Yakin ingin menghapus data siswa <strong>{selected?.nama_lengkap}</strong>?
              Tindakan ini tidak bisa dibatalkan.
            </p>
            {msg && <div className="alert alert-danger" style={{marginBottom:'1rem'}}>{msg}</div>}
            <div style={{display:'flex', gap:'0.75rem'}}>
              <button className="btn btn-outline" style={{flex:1}} onClick={closeModal}>
                Batal
              </button>
              <button
                className="btn" style={{flex:2, background:'var(--danger)', color:'#fff'}}
                onClick={submitHapus} disabled={saving}
              >
                {saving ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
