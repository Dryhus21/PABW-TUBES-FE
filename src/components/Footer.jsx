export default function Footer() {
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
            <li><a href="#home">Beranda</a></li>
            <li><a href="#about">Tentang</a></li>
            <li><a href="#statistics">Statistik</a></li>
            <li><a href="#service">Layanan</a></li>
            <li><a href="#workflow">Workflow</a></li>
            <li><a href="#testimonial">Testimoni</a></li>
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
