import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Alert, Button, Segmented, TextField } from '../../components/ui'

const ROLES = [
  { value: 'guru',      label: 'Guru SLB' },
  { value: 'orang_tua', label: 'Orang Tua' },
  { value: 'dinas',     label: 'Disnaker' },
]

const ROLE_REDIRECT = {
  guru:      '/guru/profil-asesmen',
  orang_tua: '/orangtua/pelaporan',
  dinas:     '/dinas/pelaporan',
}

const POINTS = [
  { icon: 'ri-user-star-line', title: 'Profil dan asesmen ABK', text: 'Minat, kemampuan, dan kebutuhan akomodasi tercatat rapi.' },
  { icon: 'ri-shield-check-line', title: 'Kompetensi terverifikasi', text: 'Bukti keterampilan divalidasi Dinas Ketenagakerjaan.' },
  { icon: 'ri-briefcase-4-line', title: 'Penyaluran kerja inklusif', text: 'Kandidat dicocokkan dengan lowongan mitra industri.' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', role: 'guru' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (name, value) => setForm(f => ({ ...f, [name]: value }))

  const submit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const u = await login(form.email, form.password, form.role)
      navigate(ROLE_REDIRECT[u.role] || '/')
    } catch (err) {
      setError(err.response?.data?.message || 'Email atau kata sandi salah. Periksa kembali lalu coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ik-root ik-auth">
      <div className="ik-auth__frame">
        <section className="ik-auth__brand" aria-label="Tentang InkluSkill">
          <div className="ik-auth__brand-logo">
            <img src="/assets/Logo Vector InkluSkill.png" alt="InkluSkill" />
          </div>
          <div>
            <h1 className="ik-auth__headline">Belajar, berlatih, dan berdaya bersama.</h1>
            <p className="ik-auth__lead">Sistem informasi pelatihan vokasional dan penyaluran kerja bagi anak berkebutuhan khusus.</p>
          </div>
          <ul className="ik-auth__points">
            {POINTS.map(p => (
              <li key={p.title}>
                <i className={p.icon} aria-hidden="true" />
                <span><b>{p.title}</b>{p.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="ik-auth__card">
          <div>
            <h2 className="ik-auth__title">Masuk</h2>
            <p className="ik-auth__subtitle">Pilih peran, lalu masukkan akun Anda.</p>
          </div>

          <Segmented label="Masuk sebagai" options={ROLES} value={form.role} onChange={v => set('role', v)} block />

          {error && <Alert tone="danger">{error}</Alert>}

          <form onSubmit={submit} className="ik-stack" noValidate>
            <TextField label="Email" type="email" icon="ri-mail-line" autoComplete="email" placeholder="nama@instansi.go.id"
              value={form.email} onChange={e => set('email', e.target.value)} required />
            <TextField label="Kata sandi" type="password" icon="ri-lock-2-line" autoComplete="current-password" placeholder="Masukkan kata sandi"
              value={form.password} onChange={e => set('password', e.target.value)} required />
            <Button type="submit" size="lg" block loading={loading}>Masuk</Button>
          </form>

          <p className="ik-auth__foot">Akun dibuat oleh sekolah atau Dinas Ketenagakerjaan. Belum menerima undangan? Hubungi sekolah Anda.</p>
          <p className="ik-auth__copy">&copy; {new Date().getFullYear()} InkluSkill</p>
        </section>
      </div>
    </div>
  )
}
