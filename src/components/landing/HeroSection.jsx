import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useHomeContent } from '../../hooks/useHomeContent';
import { waLink } from '../../hooks/useWhatsapp';
import { HeroTitle, SceneBackdrop } from '../poliland';

/** Sampul dari tabel `home_hero`, sama dengan Beranda di aplikasi. */
export default function HeroSection() {
  const { hero, whatsapp, loading } = useHomeContent();
  const title = hero?.title || 'PoliLand Kairagi';

  // Tombol kedua mengikuti pilihan Admin: WhatsApp, halaman dalam situs, atau tautan luar.
  const target = (hero?.cta_url || '').trim();
  const isWhatsapp = !target || target === 'whatsapp';
  const href = isWhatsapp ? waLink(whatsapp) : /^(https?:\/\/|\/)/i.test(target) ? target : '';
  const ctaLabel = hero?.cta_text || 'Hubungi Kami';

  return (
    <section id="home" className="pl-hero pl-forest">
      {hero?.image_url && (
        <>
          <img src={hero.image_url} alt="" className="pl-hero__img" fetchpriority="high" />
          <div className="pl-hero__shade" />
        </>
      )}
      {/* Bukit terdepan berwarna krem agar foto mengalir ke halaman. */}
      <SceneBackdrop height="120px" sun={!hero?.image_url} lines={false} solidFront="#F9F5EC" breathe />

      <div className="pl-wrap pl-hero__body" aria-busy={loading}>
        {loading ? (
          <p className="pl-hero__text" role="status">Memuat sampul…</p>
        ) : (
          <>
            <HeroTitle text={title} />
            {hero?.subtitle && <p className="pl-hero__sub pl-rise" style={{ animationDelay: '600ms' }}>{hero.subtitle}</p>}
            {hero?.description && <p className="pl-hero__text pl-rise" style={{ animationDelay: '720ms' }}>{hero.description}</p>}
          </>
        )}

        <div className="pl-actions pl-rise" style={{ animationDelay: '800ms' }}>
          <Link to="/siteplan" className="pl-btn pl-btn--gold">
            Lihat Denah
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          {!loading && href &&
            (href.startsWith('/') ? (
              <Link to={href} className="pl-btn pl-btn--ghost">{ctaLabel}</Link>
            ) : (
              <a href={href} target="_blank" rel="noopener noreferrer" className="pl-btn pl-btn--ghost">{ctaLabel}</a>
            ))}
        </div>
      </div>
    </section>
  );
}
