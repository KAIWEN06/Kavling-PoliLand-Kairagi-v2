import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Building2, Plane, GraduationCap, ShoppingBag, MapPin, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeader } from '../poliland';

const DenahPeta = lazy(() => import('../../denah/DenahPeta'));

// Peta baru dimuat saat mendekati layar, jadi animasi masuknya ikut terlihat.
function MapPreview() {
  const boxRef = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    }, { rootMargin: '120px' });
    observer.observe(boxRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={boxRef} className="pl-mapbox">
      {near && (
        <Suspense fallback={null}>
          <DenahPeta className="pl-mapbox__map" />
        </Suspense>
      )}
      {/* Di layar sentuh, peta kecil tidak menahan gulir halaman: ketuk untuk membukanya penuh. */}
      <Link to="/siteplan" className="pl-mapbox__open">
        <span className="pl-btn pl-btn--gold pl-btn--sm">
          Buka denah
          <ArrowRight size={18} aria-hidden="true" />
        </span>
      </Link>
    </div>
  );
}

export default function SiteplanSection() {
  const nearbyPlaces = [
    { icon: GraduationCap, name: 'Politeknik Negeri Manado (Polimdo)', time: '± 5 menit' },
    { icon: Plane, name: 'Bandara Sam Ratulangi', time: '± 15 menit' },
    { icon: Building2, name: 'Jl. Politeknik Permai & Akses Utama', time: '± 3 menit' },
    { icon: ShoppingBag, name: 'Pusat Perbelanjaan & Minimarket Lokal', time: '± 5 menit' },
    { icon: MapPin, name: 'Pusat Kota Manado', time: '± 20 menit' },
  ];

  return (
    <section id="siteplan" className="pl-wrap pl-section">
      <SectionHeader title="Lokasi & denah kavling">
        <Link to="/siteplan" className="pl-link">
          Denah penuh
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </SectionHeader>

      <div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-5 space-y-3">
            <p className="pl-body">Kairagi Dua, Kecamatan Mapanget, Kota Manado, Sulawesi Utara</p>

            <div className="pl-map">
              <iframe
                title="Peta satelit Kavling PoliLand Kairagi"
                src="https://maps.google.com/maps?q=1.5107731,124.8848806&t=k&z=17&output=embed"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=1.5107731,124.8848806"
              target="_blank"
              rel="noopener noreferrer"
              className="pl-btn pl-btn--outline pl-btn--sm w-full"
            >
              <MapPin size={16} aria-hidden="true" /> Buka di Google Maps
            </a>

            <ul className="pl-card pl-places">
              {nearbyPlaces.map((item) => (
                <li key={item.name}>
                  <item.icon size={18} aria-hidden="true" />
                  <span>{item.name}</span>
                  <small>{item.time}</small>
                </li>
              ))}
            </ul>
          </div>

          <div className="order-first lg:order-none lg:col-span-7">
            <MapPreview />
          </div>

        </div>

      </div>
    </section>
  );
}
