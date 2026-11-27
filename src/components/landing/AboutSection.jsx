import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useHomeContent } from '../../hooks/useHomeContent';
import { ScrollReveal, SectionHeader } from '../poliland';

export default function AboutSection() {
  const { aboutDescription, aboutPoints } = useHomeContent();
  const lead = aboutDescription.split(/\n+/)[0]?.trim();

  if (!lead && !aboutPoints.length) return null;

  return (
    <section className="pl-wrap pl-section">
      <SectionHeader title="Tentang kami" />
      <ScrollReveal>
        <div className="pl-split">
          <div>
            {lead && <p className="pl-lead">{lead}</p>}
            <Link to="/tentang" className="pl-link">
              Selengkapnya tentang PoliLand
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          {aboutPoints.length > 0 && (
            <ul className="pl-points pl-points--stack">
              {aboutPoints.map((point) => (
                <li key={point}>
                  <div className="pl-point">
                    <CheckCircle2 size={22} aria-hidden="true" />
                    <span>{point}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ScrollReveal>
    </section>
  );
}
