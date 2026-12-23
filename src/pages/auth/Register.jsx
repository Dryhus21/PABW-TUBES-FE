import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

const STEPS_GURU = ['Role', 'Data Diri', 'Sekolah']
const STEPS_OT   = ['Role', 'Data Diri']
const STEPS_DINAS= ['Role', 'Data Diri']

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [step, setStep]       = useState(0)
  const [role, setRole]       = useState('')
  const [form, setForm]       = useState({})
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const [sekolahList, setSekolahList] = useState([])
  const [siswaList, setSiswaList]     = useState([])
  const [siswaSearch, setSiswaSearch] = useState('')

  useEffect(() => {
    api.get('/api/public/sekolah')
      .then(r => setSekolahList(r.data.data || []))
      .catch(() => {})
    api.get('/api/public/siswa')
      .then(r => setSiswaList(r.data.data || []))
      .catch(() => {})
  }, [])

  const filteredSiswa = siswaList.filter(s =>
    (s.nama_lengkap || '').toLowerCase().includes(siswaSearch.toLowerCase()) ||
    (s.nama_sekolah || '').toLowerCase().includes(siswaSearch.toLowerCase())
  )

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const pickRole = (r) => {
    setRole(r)
    setForm({})
    setStep(1)
  }

  const submit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register({ ...form, role })
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{maxWidth: 500}}>
        <div className="auth-logo">
          <img src="/assets/Logo Vector InkluSkill.png" alt="InkluSkill" style={{height:40}} />
        </div>
        <h2 className="auth-title">Daftar Akun</h2>

        {error && <div className="alert alert-danger">{error}</div>}

        {/* Step 0: Pilih Role */}
        {step === 0 && (
          <div>
            <p className="auth-subtitle" style={{marginBottom:'1.5rem'}}>Saya mendaftar sebagai:</p>
            <div style={{display:'flex', flexDirection:'column', gap:'1rem'}}>
              {[
                {value:'guru',      label:'Guru SLB',           desc:'Kelola data dan progress siswa ABK'},
                {value:'orang_tua', label:'Orang Tua / Wali',   desc:'Pantau perkembangan anak dari rumah'},
                {value:'dinas',     label:'Dinas / Instansi',   desc:'Kelola penyaluran kerja ABK ke mitra'},
              ].map(r => (
                <button key={r.value} className="role-card" onClick={() => pickRole(r.value)}>
                  <strong>{r.label}</strong>
                  <span>{r.desc}</span>
                </button>
              ))}
            </div>
            <p className="auth-footer">Sudah punya akun? <Link to="/login">Masuk</Link></p>
          </div>
        )}

        {/* Step 1+: Form */}
        {step >= 1 && (
          <form onSubmit={submit}>
            <div className="form-group">
              <label>Nama Lengkap</label>
              <input name="nama_lengkap" className="form-control" placeholder="Nama lengkap"
                value={form.nama_lengkap||''} onChange={handle} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" className="form-control" placeholder="email@contoh.com"
                value={form.email||''} onChange={handle} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input name="password" type="password" className="form-control" placeholder="Minimal 6 karakter"
                value={form.password||''} onChange={handle} required minLength={6} />
            </div>
            <div className="form-group">
              <label>Nomor HP</label>
              <input name="nomor_hp" className="form-control" placeholder="08xx"
                value={form.nomor_hp||''} onChange={handle} />
            </div>

            {role === 'guru' && (
              <>
                <div className="form-group">
                  <label>Sekolah</label>
                  <select
                    name="nama_sekolah"
                    className="form-control"
                    value={form.nama_sekolah||''}
                    onChange={handle}
                    required
                  >
                    <option value="">-- Pilih Sekolah --</option>
                    {sekolahList.map(s => (
                      <option key={s.id_sekolah} value={s.nama_sekolah}>
                        {s.nama_sekolah}{s.kecamatan ? ` – ${s.kecamatan}` : ''}
                      </option>
                    ))}
                  </select>
                  {sekolahList.length === 0 && (
                    <small style={{color:'var(--gray)',fontSize:'0.8rem',marginTop:'4px',display:'block'}}>
                      Memuat daftar sekolah...
                    </small>
                  )}
                </div>
                <div className="form-group">
                  <label>Kelas yang Diajar</label>
                  <input name="kelas_ajar" className="form-control" placeholder="contoh: Kelas X"
                    value={form.kelas_ajar||''} onChange={handle} />
                </div>
              </>
            )}

            {role === 'orang_tua' && (
              <>
                <div className="form-group">
                  <label>Pilih Anak <span style={{color:'var(--danger)'}}>*</span></label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Cari nama siswa atau sekolah..."
                    value={siswaSearch}
                    onChange={e => setSiswaSearch(e.target.value)}
                    onFocus={() => setSiswaSearch('')}
                  />
                  {siswaSearch && (
                    <div style={{
                      maxHeight: 200, overflowY: 'auto', border: '1px solid var(--border)',
                      borderRadius: 12, marginTop: 4, background: 'rgba(255,255,255,0.88)'
                    }}>
                      {filteredSiswa.length === 0 ? (
                        <div style={{ padding: '0.75rem', color: 'var(--text-light)', fontSize: '0.9rem' }}>
                          Tidak ada siswa ditemukan
                        </div>
                      ) : filteredSiswa.map(s => (
                        <button
                          key={s.id_siswa}
                          type="button"
                          onClick={() => {
                            setForm(f => ({ ...f, id_siswa: s.id_siswa }))
                            setSiswaSearch(`${s.nama_lengkap} - ${s.nama_sekolah}`)
                          }}
                          style={{
                            display: 'block', width: '100%', textAlign: 'left',
                            padding: '0.75rem', border: 'none', background: 'none',
                            cursor: 'pointer', borderBottom: '1px solid var(--border)',
                            transition: '0.2s'
                          }}
                          onMouseEnter={e => e.target.style.background = 'var(--bg-soft)'}
                          onMouseLeave={e => e.target.style.background = 'none'}
                        >
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.nama_lengkap}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: 2 }}>
                            {s.nama_sekolah} • {s.kategori_disabilitas} • {s.kelas || '-'}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  {!siswaSearch && form.id_siswa && (
                    <small style={{ color: 'var(--success)', fontSize: '0.85rem', marginTop: 4, display: 'block' }}>
                      ✓ Siswa dipilih
                    </small>
                  )}
                </div>
                <div className="form-group">
                  <label>Hubungan dengan ABK</label>
                  <select name="hubungan_abk" className="form-control"
                    value={form.hubungan_abk||'orang_tua'} onChange={handle}>
                    <option value="orang_tua">Orang Tua</option>
                    <option value="wali">Wali</option>
                    <option value="saudara">Saudara</option>
                  </select>
                </div>
              </>
            )}

            {role === 'dinas' && (
              <>
                <div className="form-group">
                  <label>NIP</label>
                  <input name="nip" className="form-control" placeholder="NIP (opsional)"
                    value={form.nip||''} onChange={handle} />
                </div>
                <div className="form-group">
                  <label>Unit Kerja</label>
                  <input name="unit_kerja" className="form-control" placeholder="Contoh: Dinas Sosial Kota Bandung"
                    value={form.unit_kerja||''} onChange={handle} />
                </div>
              </>
            )}

            <div style={{display:'flex', gap:'0.75rem', marginTop:'1.5rem'}}>
              <button type="button" className="btn btn-outline" onClick={() => setStep(0)} style={{flex:1}}>
                Kembali
              </button>
              <button type="submit" className="btn btn-primary" style={{flex:2}} disabled={loading}>
                {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
