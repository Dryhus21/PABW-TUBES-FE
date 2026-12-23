import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const ROLES = [
  { value: 'guru',      label: 'Guru SLB' },
  { value: 'orang_tua', label: 'Orang Tua / Wali' },
  { value: 'dinas',     label: 'Dinas / Instansi' },
]

const ROLE_REDIRECT = {
  guru:      '/guru/dashboard',
  orang_tua: '/orangtua/dashboard',
  dinas:     '/dinas/dashboard',
}

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [form, setForm]     = useState({ email: '', password: '', role: 'guru' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const u = await login(form.email, form.password, form.role)
      navigate(ROLE_REDIRECT[u.role] || '/')
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal, periksa email dan password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <img src="/assets/Logo Vector InkluSkill.png" alt="InkluSkill" style={{height:48}} />
        </div>
        <h2 className="auth-title">Masuk ke InkluSkill</h2>
        <p className="auth-subtitle">Platform pelatihan vokasional untuk ABK</p>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Masuk sebagai</label>
            <div className="role-selector">
              {ROLES.map(r => (
                <label key={r.value} className={`role-option ${form.role === r.value ? 'active' : ''}`}>
                  <input
                    type="radio" name="role" value={r.value}
                    checked={form.role === r.value}
                    onChange={handle}
                    style={{display:'none'}}
                  />
                  {r.label}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email" name="email" type="email"
              className="form-control" placeholder="email@contoh.com"
              value={form.email} onChange={handle} required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password" name="password" type="password"
              className="form-control" placeholder="Minimal 6 karakter"
              value={form.password} onChange={handle} required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{width:'100%'}} disabled={loading}>
            {loading ? 'Memuat...' : 'Masuk'}
          </button>
        </form>

        <p className="auth-footer">
          Belum punya akun? <Link to="/register">Daftar sekarang</Link>
        </p>
      </div>
    </div>
  )
}
