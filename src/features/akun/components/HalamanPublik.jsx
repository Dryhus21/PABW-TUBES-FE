import { Link } from 'react-router-dom'

// Bingkai halaman tanpa login, mengikuti tampilan halaman masuk.
export default function HalamanPublik({ judul, keterangan, children }) {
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
        </section>
        <section className="ik-auth__card">
          <div>
            <h2 className="ik-auth__title">{judul}</h2>
            <p className="ik-auth__subtitle">{keterangan}</p>
          </div>
          {children}
          <p className="ik-auth__foot"><Link to="/login">Kembali ke halaman masuk</Link></p>
        </section>
      </div>
    </div>
  )
}
