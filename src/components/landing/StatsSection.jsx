import React, { useEffect, useState } from 'react';
import { Home, Award } from 'lucide-react';
import { lotService } from '../../services/lotService';
import { useHomeContent } from '../../hooks/useHomeContent';
import { CountUp, ScrollReveal } from '../poliland';
import { CmsIcon } from '../poliland/CmsIcon';

/** Jumlah kavling dari tabel `lots`; sorotan lain diatur Admin. */
export default function StatsSection() {
  const { highlights } = useHomeContent();
  const [stats, setStats] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    lotService
      .getLotStats()
      .then(setStats)
      .catch((error) => {
        console.error('Gagal memuat jumlah kavling:', error);
        setFailed(true);
      });
  }, []);

  const number = (key) => {
    if (failed) return '-';
    return stats ? <CountUp value={`${stats[key]}+`} /> : '…';
  };

  return (
    <section className="pl-wrap pl-stats" aria-label="Ringkasan kawasan">
      <ScrollReveal variant="scale">
        <div className="pl-stats__card">
          <div className="pl-stat">
            <span className="pl-icon"><Home size={22} aria-hidden="true" /></span>
            <div>
              <strong>{number('total')}</strong>
              <span className="pl-stat__label">Total kaveling</span>
            </div>
          </div>
          <div className="pl-stat">
            <span className="pl-icon"><Award size={22} aria-hidden="true" /></span>
            <div>
              <strong>{number('sold')}</strong>
              <span className="pl-stat__label">Terjual</span>
            </div>
          </div>
          {highlights.map((item, i) => (
            <div key={`${item.label}-${i}`} className="pl-stat">
              <span className={`pl-icon${i % 2 === 0 ? ' pl-icon--gold' : ''}`}>
                <CmsIcon name={item.icon} />
              </span>
              <div>
                <strong><CountUp value={item.value} /></strong>
                <span className="pl-stat__label">{item.label}</span>
              </div>
            </div>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}
