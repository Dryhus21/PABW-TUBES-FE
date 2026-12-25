import { useEffect, useState } from 'react'
import api from '../../services/api'

const SUB_TABS = ['Daftar SLB', 'Kategori Disabilitas', 'Level Kompetensi']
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

export default function MasterData() {
  const [mainTab, setMainTab] = useState('master')
  const [subTab, setSubTab] = useState('Daftar SLB')
  const [sekolah, setSekolah] = useState([])
  const [logFilter, setLogFilter] = useState('semua')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/dinas/sekolah')
      .then(r => setSekolah(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filteredLogs = logFilter === 'semua' ? MOCK_LOGS : MOCK_LOGS.filter(l => l.tipe === logFilter)

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <h1 className="page-title">Kelola Master Data &amp; Monitoring</h1>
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
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            {SUB_TABS.map(t => (
              <button key={t} onClick={() => setSubTab(t)} style={{
                padding: '6px 18px', borderRadius: 999, border: '1.5px solid',
                fontWeight: 500, fontSize: '0.875rem', cursor: 'pointer',
                background: subTab === t ? 'var(--primary-color)' : '#fff',
                color: subTab === t ? '#fff' : 'var(--text-dark)',
                borderColor: subTab === t ? 'var(--primary-color)' : 'var(--border)',
                transition: '0.2s',
              }}>{t}</button>
            ))}
          </div>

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
    </div>
  )
}
