import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Footer() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // Perilakunya sama dengan menu di navbar.
  const keBagian = (id) => {
    const gulung = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    if (pathname === '/') return gulung()
    navigate('/')
    setTimeout(gulung, 300)
  }

  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__col">
          <div className="footer__logo">
            <img src="/assets/Logo Vector InkluSkill.png" alt="InkluSkill" />
            <span className="logo">Inklu<span>Skill</span></span>
          </div>
          <p>
            Platform pelatihan vokasional inklusif untuk membantu remaja ABK
            meraih kemandirian dan masa depan yang lebih baik.
          </p>
        </div>

        <div className="footer__col">
          <h4>Menu Cepat</h4>
          <ul className="footer__links">
            <li><Link to="/">Beranda</Link></li>
            <li><a href="#service" onClick={e => { e.preventDefault(); keBagian('service') }}>Pelatihan</a></li>
            <li><a href="#workflow" onClick={e => { e.preventDefault(); keBagian('workflow') }}>Cara Kerja</a></li>
            {user ? (
              <li><Link to={`/${user.role}/dashboard`}>Dashboard</Link></li>
            ) : (
              <li><Link to="/login">Masuk</Link></li>
            )}
          </ul>
        </div>

        <div className="footer__col">
          <h4>Ikuti Kami</h4>
          <ul className="footer__links">
            <li><a href="#"><i className="ri-facebook-fill"></i> Facebook</a></li>
            <li><a href="#"><i className="ri-instagram-line"></i> Instagram</a></li>
            <li><a href="#"><i className="ri-linkedin-fill"></i> LinkedIn</a></li>
            <li><a href="#"><i className="ri-twitter-fill"></i> Twitter</a></li>
            <li><a href="#"><i className="ri-youtube-fill"></i> Youtube</a></li>
          </ul>
        </div>

        <div className="footer__col">
          <h4>Hubungi Kami</h4>
          <ul className="footer__links">
            <li><a href="#"><i className="ri-phone-fill"></i> +62 812 3456 7890</a></li>
            <li><a href="#"><i className="ri-mail-fill"></i> info@inkluskill.local</a></li>
            <li><a href="#"><i className="ri-map-pin-2-fill"></i> Bandung, Indonesia</a></li>
          </ul>
        </div>
      </div>
      <div className="footer__bar">
        Copyright © 2026 InkluSkill. All rights reserved.
      </div>
    </footer>
  )
}
