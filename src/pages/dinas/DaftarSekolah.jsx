import { useEffect, useState } from 'react'
import api from '../../services/api'

const EMPTY_FORM = {
  nama_sekolah: '',
  alamat: '',
  kota_kabupaten: '',
  provinsi: '',
  nomor_telepon: '',
  email_sekolah: '',
  status_verifikasi: 'pending',
  catatan_verifikasi: '',
}
const STATUS_META = {
  pending:       { label: 'Pending',       color: '#92400e', bg: 'rgba(245,158,11,.16)' },
  terverifikasi: { label: 'Terverifikasi', color: '#047857', bg: 'rgba(16,185,129,.16)' },
  ditolak:       { label: 'Ditolak',       color: '#b91c1c', bg: 'rgba(239,68,68,.14)' },
}

export default function DaftarSekolah() {
  const [list, setList] = useState([])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/dinas/sekolah')
      setList(res.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat daftar sekolah')
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openAdd = () => {
    setEditId(null)
    setForm(EMPTY_FORM)
    setError('')
    setShowForm(true)
  }

  const openEdit = (s) => {
    setEditId(s.id_sekolah)
    setForm({
      nama_sekolah: s.nama_sekolah || '',
      alamat: s.alamat || '',
      kota_kabupaten: s.kota_kabupaten || '',
      provinsi: s.provinsi || '',
      nomor_telepon: s.nomor_telepon || '',
      email_sekolah: s.email_sekolah || '',
      status_verifikasi: s.status_verifikasi || 'pending',
      catatan_verifikasi: s.catatan_verifikasi || '',
    })
    setError('')
    setShowForm(true)
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMsg('')
    try {
      if (editId) {
        await api.put(`/api/dinas/sekolah/${editId}`, form)
        setMsg('Data sekolah berhasil diperbarui')
      } else {
        await api.post('/api/dinas/sekolah', form)
        setMsg('Sekolah berhasil ditambahkan')
      }
      setShowForm(false)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan sekolah')
    } finally { setSaving(false) }
  }

  const bukaDetail = async (s) => {
    setDetailLoading(true)
    setDetail({ ...s, siswa: null, guru: null })
    try {
      const res = await api.get(`/api/dinas/sekolah/${s.id_sekolah}`)
      setDetail(res.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat detail sekolah')
      setDetail(null)
    } finally { setDetailLoading(false) }
  }

  const hapus = async (s) => {
    if (!window.confirm(`Hapus sekolah "${s.nama_sekolah}"?`)) return
    setError('')
    setMsg('')
    try {
      await api.delete(`/api/dinas/sekolah/${s.id_sekolah}`)
      setMsg('Sekolah berhasil dihapus')
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus sekolah')
    }
  }

  const filtered = list.filter(s => {
    const q = search.toLowerCase()
    const matchSearch = (s.nama_sekolah || '').toLowerCase().includes(q)
      || (s.kota_kabupaten || '').toLowerCase().includes(q)
      || (s.email_sekolah || '').toLowerCase().includes(q)
    const matchStatus = !filterStatus || s.status_verifikasi === filterStatus
    return matchSearch && matchStatus
  })

  if (loading) return <div className="loading">Memuat daftar sekolah...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daftar Sekolah</h1>
          <p className="page-subtitle">{list.length} sekolah terdaftar sebagai pengguna / mitra sistem</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <i className="ri-add-line"></i> Tambah Sekolah
        </button>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}
      {error && !showForm && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="card-toolbar" style={{display:'flex', gap:'0.75rem', flexWrap:'wrap'}}>
          <div className="search-box" style={{flex:1, minWidth:220}}>
            <i className="ri-search-line"></i>
            <input type="text" placeholder="Cari nama sekolah, kota, atau email..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control" style={{width:'auto'}} value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}>
            <option value="">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="terverifikasi">Terverifikasi</option>
            <option value="ditolak">Ditolak</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sekolah</th>
                <th>Kota / Provinsi</th>
                <th>Kontak</th>
                <th>Siswa</th>
                <th>Guru</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{textAlign:'center', padding:'2rem', color:'var(--text-light)'}}>
                  Belum ada data sekolah
                </td></tr>
              ) : filtered.map(s => {
                const meta = STATUS_META[s.status_verifikasi] || STATUS_META.pending
                return (
                  <tr key={s.id_sekolah}>
                    <td>
                      <div style={{fontWeight:600}}>{s.nama_sekolah}</div>
                      {s.alamat && <div style={{fontSize:'0.78rem', color:'var(--text-light)'}}>{s.alamat}</div>}
                    </td>
                    <td>
                      <div>{s.kota_kabupaten || '-'}</div>
                      <div style={{fontSize:'0.78rem', color:'var(--text-light)'}}>{s.provinsi || '-'}</div>
                    </td>
                    <td>
                      <div style={{fontSize:'0.85rem'}}>{s.nomor_telepon || '-'}</div>
                      <div style={{fontSize:'0.78rem', color:'var(--text-light)'}}>{s.email_sekolah || '-'}</div>
                    </td>
                    <td>{s.jumlah_siswa || 0}</td>
                    <td>{s.jumlah_guru || 0}</td>
                    <td>
                      <span className="badge" style={{background: meta.bg, color: meta.color}}>{meta.label}</span>
                    </td>
                    <td>
                      <div style={{display:'flex', gap:'0.4rem', flexWrap:'wrap'}}>
                        <button className="btn btn-sm btn-outline" onClick={() => bukaDetail(s)}>
                          <i className="ri-eye-line"></i> Detail
                        </button>
                        <button className="btn btn-sm btn-outline" onClick={() => openEdit(s)}>
                          <i className="ri-edit-line"></i> Edit
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => hapus(s)}>
                          <i className="ri-delete-bin-line"></i> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {detail && (
        <div className="modal-overlay" onClick={() => setDetail(null)}>
          <div className="modal-card" style={{maxWidth:760}} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Detail Sekolah — {detail.nama_sekolah}</h3>
              <button onClick={() => setDetail(null)}><i className="ri-close-line"></i></button>
            </div>
            {detailLoading ? (
              <div className="loading">Memuat detail sekolah...</div>
            ) : (
              <>
                <div className="grid grid-2" style={{gap:'0.75rem', marginBottom:'1rem'}}>
                  <div className="info-banner">
                    <strong>Kota/Kabupaten:</strong> {detail.kota_kabupaten || '-'}<br />
                    <strong>Provinsi:</strong> {detail.provinsi || '-'}
                  </div>
                  <div className="info-banner">
                    <strong>Kontak:</strong> {detail.nomor_telepon || '-'}<br />
                    <strong>Email:</strong> {detail.email_sekolah || '-'}
                  </div>
                </div>

                <div style={{marginBottom:'1.25rem'}}>
                  <h4 style={{fontWeight:600, marginBottom:'0.5rem'}}>
                    <i className="ri-group-line"></i> Siswa ({detail.siswa?.length ?? 0})
                  </h4>
                  {!detail.siswa?.length ? (
                    <p className="empty-state" style={{padding:'1rem'}}>Belum ada siswa di sekolah ini</p>
                  ) : (
                    <div className="table-wrapper">
                      <table className="data-table">
                        <thead>
                          <tr><th>Nama Siswa</th><th>Kelas</th><th>Disabilitas</th><th>Status</th></tr>
                        </thead>
                        <tbody>
                          {detail.siswa.map(s => (
                            <tr key={s.id_siswa}>
                              <td>{s.nama_lengkap}</td>
                              <td>{s.kelas || '-'}</td>
                              <td><span className="badge badge-info">{s.kategori_disabilitas || '-'}</span></td>
                              <td><span className={`badge badge-${s.status === 'aktif' ? 'success' : 'warning'}`}>{s.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div>
                  <h4 style={{fontWeight:600, marginBottom:'0.5rem'}}>
                    <i className="ri-user-star-line"></i> Guru ({detail.guru?.length ?? 0})
                  </h4>
                  {!detail.guru?.length ? (
                    <p className="empty-state" style={{padding:'1rem'}}>Belum ada guru di sekolah ini</p>
                  ) : (
                    <div className="table-wrapper">
                      <table className="data-table">
                        <thead>
                          <tr><th>Nama Guru</th><th>Email</th><th>Kelas Ajar</th><th>Status</th></tr>
                        </thead>
                        <tbody>
                          {detail.guru.map(g => (
                            <tr key={g.id_user}>
                              <td>{g.nama_lengkap}</td>
                              <td>{g.email}</td>
                              <td>{g.kelas_ajar || '-'}</td>
                              <td><span className={`badge badge-${g.status === 'aktif' ? 'success' : 'warning'}`}>{g.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" style={{maxWidth:620}} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editId ? 'Edit Sekolah' : 'Tambah Sekolah'}</h3>
              <button onClick={() => setShowForm(false)}><i className="ri-close-line"></i></button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Nama Sekolah <span style={{color:'var(--danger)'}}>*</span></label>
                <input className="form-control" required value={form.nama_sekolah}
                  placeholder="Contoh: SLB Negeri 1 Bandung"
                  onChange={e => setForm(f => ({...f, nama_sekolah: e.target.value}))} />
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Kota/Kabupaten <span style={{color:'var(--danger)'}}>*</span></label>
                  <input className="form-control" required value={form.kota_kabupaten}
                    placeholder="Contoh: Bandung"
                    onChange={e => setForm(f => ({...f, kota_kabupaten: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label>Provinsi</label>
                  <input className="form-control" value={form.provinsi}
                    placeholder="Contoh: Jawa Barat"
                    onChange={e => setForm(f => ({...f, provinsi: e.target.value}))} />
                </div>
              </div>
              <div className="form-group">
                <label>Alamat</label>
                <textarea className="form-control" rows={2} value={form.alamat}
                  onChange={e => setForm(f => ({...f, alamat: e.target.value}))} />
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Nomor Telepon</label>
                  <input className="form-control" value={form.nomor_telepon}
                    onChange={e => setForm(f => ({...f, nomor_telepon: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label>Email Sekolah</label>
                  <input type="email" className="form-control" value={form.email_sekolah}
                    onChange={e => setForm(f => ({...f, email_sekolah: e.target.value}))} />
                </div>
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Status Verifikasi</label>
                  <select className="form-control" value={form.status_verifikasi}
                    onChange={e => setForm(f => ({...f, status_verifikasi: e.target.value}))}>
                    <option value="pending">Pending</option>
                    <option value="terverifikasi">Terverifikasi</option>
                    <option value="ditolak">Ditolak</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Catatan Verifikasi</label>
                  <input className="form-control" value={form.catatan_verifikasi}
                    onChange={e => setForm(f => ({...f, catatan_verifikasi: e.target.value}))} />
                </div>
              </div>
              <div style={{display:'flex', gap:'0.75rem'}}>
                <button type="button" className="btn btn-outline" style={{flex:1}} onClick={() => setShowForm(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{flex:2}} disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Sekolah'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
