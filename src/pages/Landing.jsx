import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

const HERO_SLIDES = [
  {
    title: <>Pelatihan Vokasional</>,
    subtitle: 'Inklusif untuk Remaja ABK',
    desc: 'InkluSkill membantu sekolah, orang tua, dan lembaga pelatihan bekerja sama untuk membangun kemandirian remaja ABK melalui program pelatihan yang mudah diakses, ramah, dan terstruktur.',
    cta: 'Lihat Pelatihan',
    link: '#service',
  },
  {
    title: <>Belajar.<br/><span>Berlatih</span></>,
    subtitle: '',
    desc: 'Mendorong kemandirian remaja ABK melalui pelatihan vokasional yang praktis.',
    cta: 'Lihat Program',
    link: '#workflow',
  },
  {
    title: <>Tumbuh.<br/><span>Berdaya</span></>,
    subtitle: '',
    desc: 'Kolaborasi sekolah, orang tua, dan lembaga pelatihan untuk masa depan yang lebih baik.',
    cta: 'Gabung Sekarang',
    link: '/register',
  },
]

function Counter({ target }) {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  useEffect(() => {
    let observer
    const node = ref.current
    if (!node) return
    observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        const duration = 1500
        const steps = 60
        const inc = target / steps
        let cur = 0, step = 0
        const id = setInterval(() => {
          step++
          cur = Math.min(target, Math.round(inc * step))
          setVal(cur)
          if (step >= steps) clearInterval(id)
        }, duration / steps)
        observer.disconnect()
      }
    })
    observer.observe(node)
    return () => observer && observer.disconnect()
  }, [target])
  return <span ref={ref}>{val}</span>
}

export default function Landing() {
  const [stats, setStats] = useState(null)
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    api.get('/api/public/stats').then(r => setStats(r.data.data)).catch(() => {})
  }, [])

  // Auto-rotate video slider tiap 7 detik
  useEffect(() => {
    const id = setInterval(() => setSlide(s => (s + 1) % HERO_SLIDES.length), 7000)
    return () => clearInterval(id)
  }, [])

  const trainings = [
    {icon:'ri-restaurant-2-fill', t:'Tata Boga', d:'Pelatihan memasak dasar & produksi sederhana'},
    {icon:'ri-brush-fill', t:'Perawatan & Kebersihan', d:'Keterampilan dasar maintenance dan cleaning service'},
    {icon:'ri-handbag-fill', t:'Kerajinan & Produksi', d:'Kerajinan tangan dan pekerjaan sederhana'},
    {icon:'ri-plant-fill', t:'Pertanian Ringan', d:'Budidaya sederhana dan perawatan tanaman'},
    {icon:'ri-store-2-fill', t:'Bisnis Sederhana', d:'Dukungan wirausaha skala rumah'},
    {icon:'ri-palette-fill', t:'Desain & Kreatif Ringan', d:'Aktivitas desain sederhana dan kerajinan digital dasar'},
    {icon:'ri-user-voice-fill', t:'Pelatihan Soft Skill', d:'Komunikasi dasar, adaptasi kerja, dan kemandirian'},
    {icon:'ri-briefcase-fill', t:'Magang & Kerja Praktik', d:'Penempatan magang yang ramah ABK'},
  ]

  const workflows = [
    {icon:'ri-user-fill', t:'Data & Pendaftaran (Sekolah)', d:'Sekolah mendaftarkan peserta ke program pelatihan yang relevan dan mengelola daftar peserta.'},
    {icon:'ri-search-fill', t:'Pelaksanaan Offline', d:'Pelatihan berjalan secara tatap muka di sekolah, BLK, atau mitra pelatihan lokal sesuai jadwal.'},
    {icon:'ri-file-paper-fill', t:'Monitoring & Laporan', d:'Guru mengunggah ringkasan hasil, orang tua dapat melihat progres, dan BLK/Dinas memantau output program.'},
    {icon:'ri-briefcase-fill', t:'Peluang Setelah Pelatihan', d:'Peserta mendapat rekomendasi penempatan magang, kerja, atau wirausaha sesuai kemampuan.'},
  ]

  const testimonials = [
    {img:'/assets/client-1.jpg', name:'Bu Siti Aminah', role:'Guru Pendamping SLB', rating:5,
     text:'InkluSkill sangat membantu kami dalam mengelola program pelatihan untuk siswa berkebutuhan khusus. Sistemnya mudah digunakan dan memudahkan koordinasi dengan orang tua serta lembaga pelatihan.'},
    {img:'/assets/client-2.jpg', name:'Pak Budi Santoso', role:'Orang Tua Peserta', rating:5,
     text:'Sebagai orang tua, saya merasa terbantu dengan adanya platform ini. Saya bisa memantau perkembangan anak saya dalam mengikuti pelatihan tata boga. Laporannya jelas dan mudah dipahami.'},
    {img:'/assets/client-3.jpg', name:'Andi Wijaya', role:'Peserta Pelatihan', rating:5,
     text:'Pelatihan yang diberikan sangat praktis dan sesuai dengan kemampuan kami. Instrukturnya sabar dan metode pelatihannya mudah dipahami. Sekarang saya lebih percaya diri untuk bekerja.'},
  ]

  return (
    <div>
      {/* ====================== HERO ====================== */}
      <section className="home" id="home">
        {HERO_SLIDES.map((s, i) => (
          <video
            key={i}
            className={`video-slide ${i === slide ? 'active' : ''}`}
            src={`/assets/vid${i+1}.mp4`}
            autoPlay muted loop playsInline
          />
        ))}

        {HERO_SLIDES.map((s, i) => (
          <div key={i} className={`hero-content ${i === slide ? 'active' : ''}`}>
            <h1>{s.title}</h1>
            {s.subtitle && <span className="subtitle">{s.subtitle}</span>}
            <p>{s.desc}</p>
            <a href={s.link} className="hero-cta">{s.cta}</a>
          </div>
        ))}

        <div className="slider-navigation">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              className={`nav-btn ${i === slide ? 'active' : ''}`}
              onClick={() => setSlide(i)}
              aria-label={`Slide ${i+1}`}
            />
          ))}
        </div>
      </section>

      {/* ====================== SERVICES ====================== */}
      <section className="section__container" id="about">
        <h2 className="section__header">Apa yang Kami <span>Tawarkan</span></h2>
        <p className="section__description">
          InkluSkill dirancang untuk mempermudah proses pelatihan dan penyaluran kerja
          bagi remaja berkebutuhan khusus dengan melibatkan sekolah, orang tua, dan lembaga terkait.
        </p>
        <div className="services__grid">
          {[
            {img:'/assets/img1.jpeg', t:'Terpadu dan Terpusat', d:'Pendaftaran dan rekam peserta dikelola oleh sekolah sehingga lebih rapi dan terpantau.'},
            {img:'/assets/img2.jpeg', t:'Monitoring Perkembangan', d:'Tersedia perkembangan peserta melalui laporan sederhana dan sertifikat digital.'},
            {img:'/assets/img3.jpeg', t:'Kolaborasi Sekolah & BLK', d:'Koordinasi yang mudah antara sekolah dan BLK/Dinas untuk program yang relevan.'},
          ].map((s, i) => (
            <div key={i} className="services__card">
              <img src={s.img} alt={s.t} />
              <div className="services__details">
                <div>
                  <h4>{s.t}</h4>
                  <p>{s.d}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ====================== STATISTICS ====================== */}
      <section className="section__container" id="statistics" style={{background:'var(--bg-soft)'}}>
        <h2 className="section__header">Kenapa <span>InkluSkill</span> Dibutuhkan</h2>
        <p className="section__description">
          Berdasarkan survei dan riset terhadap guru, orang tua, dan remaja ABK di Indonesia.
        </p>
        <div className="statistics__grid">
          <div className="statistics__card">
            <div className="statistics__icon"><i className="ri-shield-check-fill"></i></div>
            <div className="statistics__number"><Counter target={84} />%</div>
            <p>Guru setuju sistem digital sangat dibutuhkan untuk pelatihan ABK</p>
          </div>
          <div className="statistics__card">
            <div className="statistics__icon"><i className="ri-user-heart-fill"></i></div>
            <div className="statistics__number"><Counter target={70} />%</div>
            <p>Siswa ABK ingin mengikuti pelatihan tata boga & pertanian</p>
          </div>
          <div className="statistics__card">
            <div className="statistics__icon"><i className="ri-parent-fill"></i></div>
            <div className="statistics__number"><Counter target={95} />%</div>
            <p>Orang tua ingin platform untuk memantau perkembangan anak</p>
          </div>
        </div>

        {stats && (
          <div className="statistics__grid" style={{marginTop:'2rem'}}>
            <div className="statistics__card">
              <div className="statistics__icon"><i className="ri-building-line"></i></div>
              <div className="statistics__number">{stats.total_sekolah}</div>
              <p>Sekolah Terdaftar</p>
            </div>
            <div className="statistics__card">
              <div className="statistics__icon"><i className="ri-team-line"></i></div>
              <div className="statistics__number">{stats.total_peserta}</div>
              <p>Peserta Aktif</p>
            </div>
            <div className="statistics__card">
              <div className="statistics__icon"><i className="ri-book-open-line"></i></div>
              <div className="statistics__number">{stats.total_pelatihan}</div>
              <p>Pelatihan Tersedia</p>
            </div>
            <div className="statistics__card">
              <div className="statistics__icon"><i className="ri-briefcase-line"></i></div>
              <div className="statistics__number">{stats.total_lowongan}</div>
              <p>Lowongan Tersedia</p>
            </div>
          </div>
        )}
      </section>

      {/* ====================== TRAINING CATEGORIES ====================== */}
      <section className="section__container" id="service">
        <h2 className="section__header"><span>Pelatihan Vokasional</span> yang Tersedia</h2>
        <p className="section__description">
          Kami menyediakan pelatihan yang realistis dan ramah ABK berfokus pada
          kemandirian dan keterampilan praktis.
        </p>
        <div className="training__grid">
          {trainings.map((t, i) => (
            <div key={i} className="training__card">
              <span><i className={t.icon}></i></span>
              <h4>{t.t}</h4>
              <p>{t.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ====================== WORKFLOW ====================== */}
      <section className="workflow" id="workflow">
        <div className="section__container">
          <h2 className="section__header">Cara Kerja <span>InkluSkill</span></h2>
          <p className="section__description">
            Alur singkat bagi sekolah, orang tua, dan peserta untuk menjalankan
            program pelatihan secara terstruktur.
          </p>
          <div className="workflow__grid">
            {workflows.map((w, i) => (
              <div key={i} className="workflow__card">
                <span><i className={w.icon}></i></span>
                <h4>{w.t}</h4>
                <p>{w.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================== TESTIMONIAL ====================== */}
      <section className="section__container" id="testimonial">
        <h2 className="section__header">Apa Kata <span>Mereka</span></h2>
        <p className="section__description">
          Testimoni dari guru, orang tua, dan peserta yang telah merasakan manfaat program InkluSkill.
        </p>
        <div className="testimonial__grid">
          {testimonials.map((tm, i) => (
            <div key={i} className="testimonial__card">
              <img src={tm.img} alt={tm.name} />
              <p>{tm.text}</p>
              <div className="testimonial__ratings">
                {Array.from({length: tm.rating}).map((_, j) => (
                  <i key={j} className="ri-star-fill"></i>
                ))}
              </div>
              <h4>{tm.name}</h4>
              <h5>{tm.role}</h5>
            </div>
          ))}
        </div>
      </section>

      {/* ====================== CTA ====================== */}
      <section style={{background:'var(--primary-color)',color:'#fff',padding:'4rem 1rem',textAlign:'center'}}>
        <h2 style={{fontSize:'2rem',marginBottom:'1rem'}}>Bergabunglah Sekarang</h2>
        <p style={{maxWidth:600,margin:'0 auto 1.5rem',opacity:.95}}>
          Daftarkan sekolah, orang tua, atau lembaga Anda untuk mulai berkolaborasi
          membangun masa depan remaja ABK yang lebih baik.
        </p>
        <Link to="/register" className="btn" style={{background:'#fff',color:'var(--primary-color)',padding:'14px 32px',fontWeight:600}}>
          <i className="ri-user-add-line"></i> Daftar Sekarang
        </Link>
      </section>
    </div>
  )
}
