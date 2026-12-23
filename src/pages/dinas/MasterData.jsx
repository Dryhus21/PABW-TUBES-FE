import { useEffect, useState } from 'react'
import api from '../../services/api'

const SUB_TABS = ['Daftar Keterampilan', 'Kategori Disabilitas', 'Level Kompetensi', 'Daftar SLB']
const KATEGORI_OPTIONS = ['Tata Busana', 'Kuliner', 'Industri Kreatif', 'Seni Kriya', 'Agribisnis', 'Jasa', 'Teknologi']
const HEALTH = [
  { label: 'Server Uptime', value: 94, color: '#10b981' },
  { label: 'Database Response', value: 88, color: '#524fa1' },
  { label: 'API Performance', value: 72, color: '#f59e0b' },
]
const MOCK_LOGS = [
  { id: 1, waktu: '14:22:01', pesan: 'Database connection timeout: pool_exhausted', aktor: 'SYSTEM', tipe: 'error' },
  { id: 2, waktu: '14:15:30', pesan: 'High latency detected in Matching API', aktor: 'service-worker', tipe: 'warning' },
  { id: 3, waktu: '14:10:12', pesan: 'New user registered: ABK-12903', aktor: 'admin_1', tipe: 'info' },
  { id: 4, waktu: '13:55:00', pesan: 'Master data Provinsi updated by admin', aktor: 'admin_2', tipe: 'info' },
  { id: 5, waktu: '13:42:15', pesan: 'Unauthorized access attempt from 192.168.1.55', aktor: 'ANONYMOUS', tipe: 'warning' },
  { id: 6, waktu: '13:30:00', pesan: 'Scheduled daily backup completed successfully', aktor: 'SYSTEM', tipe: 'info' },
]
const LOG_DOT = { error: '#ef4444', warning: '#f59e0b', info: '#524fa1' }
const PER_PAGE = 5

function PagBtn({ onClick, disabled, active, children }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width: 30, height: 30, borderRadius: 6, border: '1px solid',
      fontWeight: 600, fontSize: '0.83rem', cursor: disabled ? 'not-allowed' : 'pointer',
      background: active ? 'var(--primary-color)' : '#fff',
      color: active ? '#fff' : 'var(--text-dark)',
      borderColor: active ? 'var(--primary-color)' : 'var(--border)',
      opacity: disabled ? 0.4 : 1,
    }}>{children}</button>
  )
}

export default function MasterData() {
  const [mainTab, setMainTab] = useState('master')
  const [subTab, setSubTab] = useState('Daftar Keterampilan')
  const [keterampilan, setKeterampilan] = useState([])
  const [sekolah, setSekolah] = useState([])
  const [search, setSearch] = useState('')
  const [logFilter, setLogFilter] = useState('semua')
  const [page, setPage] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState({ nama_keterampilan: '', kategori: '', deskripsi: '' })
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = () => {
    Promise.all([
      api.get('/api/dinas/keterampilan'),
      api.get('/api/dinas/sekolah'),
    ]).then(([k, s]) => {
      setKeterampilan(k.data.data || [])
      setSekolah(s.data.data || [])
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openAdd = () => {
    setEditItem(null)
    setForm({ nama_keterampilan: '', kategori: '', deskripsi: '' })
    setShowForm(true)
  }

  const openEdit = item => {
    setEditItem(item)
    setForm({ nama_keterampilan: item.nama_keterampilan, kategori: item.kategori || '', deskripsi: item.deskripsi || '' })
    setShowForm(true)
  }

  const submitForm = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editItem) {
        await api.put(`/api/dinas/keterampilan/${editItem.id_keterampilan}`, form)
      } else {
        await api.post('/api/dinas/keterampilan', form)
      }
      setShowForm(false)
      load()
    } catch (err) { alert(err.response?.data?.message || 'Gagal') }
    finally { setSaving(false) }
  }

  const deleteItem = async id => {
    if (!window.confirm('Hapus keterampilan ini? Data terkait (log aktivitas, modul) juga akan dihapus.')) return
    try {
      await api.post(`/api/dinas/keterampilan/${id}/delete`)
      load()
    } catch (err) { alert(err.response?.data?.message || 'Gagal menghapus keterampilan') }
  }

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'aktif' ? 'nonaktif' : 'aktif'
    try { await api.put(`/api/dinas/keterampilan/${id}`, { status: newStatus }); load() }
    catch (err) { alert(err.response?.data?.message || 'Gagal mengubah status') }
  }

  const filtered = keterampilan.filter(k =>
    (k.nama_keterampilan || '').toLowerCase().includes(search.toLowerCase())
  )
  const maxSiswa = Math.max(...filtered.map(k => Number(k.jumlah_siswa) || 0), 1)
  const totalPages = Math.ceil(filtered.length / PER_PAGE) || 1
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const filteredLogs = logFilter === 'semua' ? MOCK_LOGS : MOCK_LOGS.filter(l => l.tipe === logFilter)

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <h1 className="page-title">Kelola Master Data &amp; Monitoring</h1>
        <div className="search-box" style={{ maxWidth: 280 }}>
          <i className="ri-search-line"></i>
          <input type="text" placeholder="Cari data..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
      </div>

      <div style={{ display: 'flex', borderBottom: '2px solid var(--border)', marginBottom: '1.5rem', gap: '2rem' }}>
        {[{ key: 'master', label: 'Master Data' }, { key: 'monitoring', label: 'Log & Monitoring' }].map(t => (
          <button key={t.key} onClick={() => setMainTab(t.key)} style={{
            background: 'none', border: 'none', padding: '0.6rem 0',
            fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer',
            color: mainTab === t.key ? 'var(--primary-color)' : 'var(--text-light)',
            borderBottom: mainTab === t.key ? '2px solid var(--primary-color)' : '2px solid transparent',
            marginBottom: -2, transition: '0.2s',
          }}>{t.label}</button>
        ))}
      </div>

      {mainTab === 'master' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {SUB_TABS.map(t => (
                <button key={t} onClick={() => { setSubTab(t); setPage(1) }} style={{
                  padding: '6px 18px', borderRadius: 999, border: '1.5px solid',
                  fontWeight: 500, fontSize: '0.875rem', cursor: 'pointer',
                  background: subTab === t ? 'var(--primary-color)' : '#fff',
                  color: subTab === t ? '#fff' : 'var(--text-dark)',
                  borderColor: subTab === t ? 'var(--primary-color)' : 'var(--border)',
                  transition: '0.2s',
                }}>{t}</button>
              ))}
            </div>
            {subTab === 'Daftar Keterampilan' && (
              <button className="btn btn-primary" onClick={openAdd}>
                <i className="ri-add-line"></i> Tambah Keterampilan
              </button>
            )}
          </div>

          {subTab === 'Daftar Keterampilan' && (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 56, paddingLeft: '1.25rem' }}>NO</th>
                    <th>NAMA KETERAMPILAN</th>
                    <th>KATEGORI</th>
                    <th>JUMLAH SISWA</th>
                    <th>STATUS</th>
                    <th style={{ textAlign: 'right', paddingRight: '1.25rem' }}>AKSI</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr><td colSpan={6}>
                      <div className="empty-state">
                        <i className="ri-database-2-line" style={{ fontSize: '2.5rem', color: 'var(--extra-light)' }}></i>
                        <p>Belum ada keterampilan</p>
                      </div>
                    </td></tr>
                  ) : paginated.map((k, idx) => {
                    const pct = Math.round((Number(k.jumlah_siswa) || 0) / maxSiswa * 100)
                    return (
                      <tr key={k.id_keterampilan}>
                        <td style={{ color: 'var(--text-light)', fontWeight: 500, paddingLeft: '1.25rem' }}>
                          {String((page - 1) * PER_PAGE + idx + 1).padStart(2, '0')}
                        </td>
                        <td style={{ fontWeight: 600 }}>{k.nama_keterampilan}</td>
                        <td>
                          <span style={{ padding: '3px 12px', borderRadius: 999, background: '#ede9fe', color: '#6d28d9', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.04em' }}>
                            {(k.kategori || '').toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ flex: 1, maxWidth: 110, background: 'var(--extra-light)', borderRadius: 99, height: 7 }}>
                              <div style={{ width: `${pct}%`, background: 'var(--primary-color)', height: '100%', borderRadius: 99 }} />
                            </div>
                            <span style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>{k.jumlah_siswa || 0} siswa</span>
                          </div>
                        </td>
                        <td>
                          <div
                            onClick={() => toggleStatus(k.id_keterampilan, k.status)}
                            title={k.status === 'aktif' ? 'Klik untuk nonaktifkan' : 'Klik untuk aktifkan'}
                            style={{ width: 40, height: 22, borderRadius: 99, position: 'relative', cursor: 'pointer', background: k.status === 'aktif' ? 'var(--primary-color)' : '#d1d5db', transition: '0.3s' }}>
                            <div style={{ position: 'absolute', top: 3, left: k.status === 'aktif' ? 21 : 3, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: '0.3s', boxShadow: '0 1px 3px rgba(0,0,0,0.25)' }} />
                          </div>
                        </td>
                        <td style={{ textAlign: 'right', paddingRight: '1.25rem' }}>
                          <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                            <button onClick={() => openEdit(k)} title="Edit" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)', fontSize: '1.1rem', padding: '4px 6px', borderRadius: 6 }}>
                              <i className="ri-pencil-line"></i>
                            </button>
                            <button onClick={() => deleteItem(k.id_keterampilan)} title="Hapus" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)', fontSize: '1.1rem', padding: '4px 6px', borderRadius: 6 }}>
                              <i className="ri-delete-bin-line"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 1.25rem', borderTop: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.83rem', color: 'var(--text-light)' }}>
                  Menampilkan {paginated.length} dari {filtered.length} keterampilan
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <PagBtn onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}><i className="ri-arrow-left-s-line"></i></PagBtn>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <PagBtn key={p} active={page === p} onClick={() => setPage(p)}>{p}</PagBtn>
                  ))}
                  <PagBtn onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}><i className="ri-arrow-right-s-line"></i></PagBtn>
                </div>
              </div>
            </div>
          )}

          {subTab === 'Daftar SLB' && (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 56, paddingLeft: '1.25rem' }}>NO</th>
                    <th>NAMA SEKOLAH</th>
                    <th>KOTA</th>
                    <th>SISWA</th>
                    <th>GURU</th>
                    <th>STATUS VERIFIKASI</th>
                  </tr>
                </thead>
                <tbody>
                  {sekolah.length === 0 ? (
                    <tr><td colSpan={6}>
                      <div className="empty-state">
                        <i className="ri-building-line" style={{ fontSize: '2.5rem', color: 'var(--extra-light)' }}></i>
                        <p>Belum ada data sekolah</p>
                      </div>
                    </td></tr>
                  ) : sekolah.map((s, idx) => (
                    <tr key={s.id_sekolah}>
                      <td style={{ color: 'var(--text-light)', fontWeight: 500, paddingLeft: '1.25rem' }}>{String(idx + 1).padStart(2, '0')}</td>
                      <td style={{ fontWeight: 600 }}>{s.nama_sekolah}</td>
                      <td>{s.kota_kabupaten || '-'}</td>
                      <td>{s.jumlah_siswa || 0}</td>
                      <td>{s.jumlah_guru || 0}</td>
                      <td>
                        <span className={`badge badge-${s.status_verifikasi === 'terverifikasi' ? 'success' : s.status_verifikasi === 'ditolak' ? 'danger' : 'warning'}`}>
                          {s.status_verifikasi}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ padding: '0.875rem 1.25rem', borderTop: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.83rem', color: 'var(--text-light)' }}>Menampilkan {sekolah.length} sekolah</span>
              </div>
            </div>
          )}

          {(subTab === 'Kategori Disabilitas' || subTab === 'Level Kompetensi') && (
            <div className="card"><div className="empty-state">
              <i className="ri-time-line" style={{ fontSize: '2.5rem', color: 'var(--extra-light)' }}></i>
              <p>Segera hadir</p>
            </div></div>
          )}
        </div>
      )}

      {mainTab === 'monitoring' && (
        <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '1.5rem', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card">
              <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '1.25rem' }}>SYSTEM HEALTH STATUS</div>
              {HEALTH.map(h => (
                <div key={h.label} style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: '0.88rem' }}>{h.label}</span>
                    <span style={{ fontWeight: 700, color: h.color }}>{h.value}%</span>
                  </div>
                  <div style={{ background: 'var(--extra-light)', borderRadius: 99, height: 8 }}>
                    <div style={{ width: `${h.value}%`, background: h.color, height: '100%', borderRadius: 99 }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="card" style={{ border: '1.5px solid #a7f3d0', background: '#f0fdf9' }}>
              <div style={{ display: 'flex', gap: 12, marginBottom: '1rem' }}>
                <i className="ri-database-2-line" style={{ fontSize: '1.5rem', color: '#10b981', marginTop: 2 }}></i>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Backup terakhir: hari ini 07.30</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: 2 }}>Otomatisasi sistem berjalan normal.</div>
                </div>
              </div>
              <button className="btn btn-outline" style={{ width: '100%', textAlign: 'center' }}>Backup Manual Sekarang</button>
            </div>

            <div style={{ background: 'var(--primary-color)', borderRadius: 14, padding: '1.25rem 1.5rem', color: '#fff' }}>
              <div style={{ fontSize: '0.72rem', letterSpacing: '0.1em', opacity: 0.7, marginBottom: 4 }}>SYSTEM ENVIRONMENT</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>Production-v2</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: '0.83rem', opacity: 0.9 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ade80', display: 'inline-block' }}></span>
                All modules running smoothly
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.625rem' }}>
              {[
                { icon: 'ri-speed-line', label: 'Network Latency', value: '24ms', color: '#10b981' },
                { icon: 'ri-cpu-line', label: 'Memory Usage', value: '12.4 GB', sub: '/32GB', color: '#524fa1' },
                { icon: 'ri-cloud-line', label: 'Cloud Sync', value: 'Synced', color: '#f59e0b' },
              ].map(m => (
                <div key={m.label} className="card" style={{ padding: '0.875rem 0.5rem', textAlign: 'center' }}>
                  <div style={{ width: 34, height: 34, borderRadius: 9, margin: '0 auto 0.5rem', background: m.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', color: m.color }}>
                    <i className={m.icon}></i>
                  </div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-light)', marginBottom: 3, lineHeight: 1.3 }}>{m.label}</div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                    {m.value}{m.sub && <span style={{ fontWeight: 400, fontSize: '0.72rem', color: 'var(--text-light)' }}>{m.sub}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['semua', 'error', 'warning', 'info'].map(f => (
                  <button key={f} onClick={() => setLogFilter(f)} style={{
                    padding: '5px 14px', borderRadius: 999, border: '1.5px solid',
                    fontWeight: 500, fontSize: '0.82rem', cursor: 'pointer',
                    background: logFilter === f ? 'var(--primary-color)' : '#fff',
                    color: logFilter === f ? '#fff' : 'var(--text-dark)',
                    borderColor: logFilter === f ? 'var(--primary-color)' : 'var(--border)',
                    textTransform: 'capitalize',
                  }}>{f.charAt(0).toUpperCase() + f.slice(1)}</button>
                ))}
              </div>
              <button className="btn btn-outline btn-sm"><i className="ri-download-line"></i> Export Log</button>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 110 }}>STATUS WAKTU</th>
                  <th>PESAN LOG</th>
                  <th style={{ width: 140, textAlign: 'right', paddingRight: '1.25rem' }}>AKTOR</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map(l => (
                  <tr key={l.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0, boxSizing: 'border-box', background: l.tipe === 'info' ? 'transparent' : LOG_DOT[l.tipe], border: l.tipe === 'info' ? `2px solid ${LOG_DOT.info}` : 'none' }}></span>
                        <span style={{ fontSize: '0.82rem', fontFamily: 'monospace', color: 'var(--text-light)' }}>{l.waktu}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.88rem' }}>{l.pesan}</td>
                    <td style={{ textAlign: 'right', paddingRight: '1.25rem' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 600, padding: '3px 10px', borderRadius: 999, background: '#f1f5f9', color: 'var(--text-dark)' }}>{l.aktor}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ padding: '0.875rem 1.25rem', borderTop: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.83rem', color: 'var(--text-light)' }}>Menampilkan {filteredLogs.length} dari {MOCK_LOGS.length} log sistem terdeteksi.</span>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowForm(false) }}>
          <div className="modal-card">
            <div className="modal-header">
              <h3>{editItem ? 'Edit Keterampilan' : 'Tambah Keterampilan'}</h3>
              <button onClick={() => setShowForm(false)}><i className="ri-close-line"></i></button>
            </div>
            <form onSubmit={submitForm}>
              <div className="form-group">
                <label>Nama Keterampilan <span style={{ color: 'var(--danger)' }}>*</span></label>
                <input className="form-control" placeholder="Contoh: Menjahit"
                  value={form.nama_keterampilan}
                  onChange={e => setForm(f => ({ ...f, nama_keterampilan: e.target.value }))}
                  required />
              </div>
              <div className="form-group">
                <label>Kategori <span style={{ color: 'var(--danger)' }}>*</span></label>
                <select className="form-control" value={form.kategori}
                  onChange={e => setForm(f => ({ ...f, kategori: e.target.value }))} required>
                  <option value="">-- Pilih Kategori --</option>
                  {KATEGORI_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Deskripsi</label>
                <textarea className="form-control" rows={3} placeholder="Deskripsi singkat keterampilan..."
                  value={form.deskripsi}
                  onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowForm(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={saving}>
                  {saving ? 'Menyimpan...' : editItem ? 'Simpan Perubahan' : 'Tambah Keterampilan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
