import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="pl-footer pl-chrome pl-forest">
      <div className="pl-wrap pl-footer__grid">
        <div>
          <span className="pl-brand">PoliLand Kairagi</span>
          <p>Kavling di Kairagi, Manado.</p>
        </div>
        <div>
          <h2>Jelajahi</h2>
          <ul>
            <li><Link to="/">Beranda</Link></li>
            <li><Link to="/tentang">Tentang</Link></li>
            <li><Link to="/gallery">Galeri</Link></li>
          </ul>
        </div>
        <div>
          <h2>Kavling</h2>
          <ul>
            <li><Link to="/siteplan">Denah kavling</Link></li>
            <li><Link to="/#progress">Progres pembangunan</Link></li>
            <li><Link to="/#contact">Kontak</Link></li>
          </ul>
        </div>
      </div>
      <div className="pl-wrap pl-footer__copy">© 2026 PoliLand Kairagi</div>
    </footer>
  );
}
