import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useHomeContent } from '../../hooks/useHomeContent';
import { waLink } from '../../hooks/useWhatsapp';
import { SceneBackdrop, ScrollReveal } from '../poliland';

/** Tanpa props, judul dan teksnya diatur Admin (sama dengan Beranda di aplikasi). */
export default function CTASection({ title, text }) {
  const { ctaTitle, ctaText, whatsapp } = useHomeContent();
  const heading = title || ctaTitle;
  const body = title ? text : ctaText;
  const href = waLink(whatsapp);

  if (!heading) return null;

  return (
    <div className="pl-wrap pl-section">
      <ScrollReveal variant="scale">
        <section className="pl-cta pl-forest">
          <SceneBackdrop height="58%" />
          <div className="pl-cta__body">
            <h2>{heading}</h2>
            {body && <p>{body}</p>}
            {href && (
              <a href={href} target="_blank" rel="noopener noreferrer" className="pl-btn pl-btn--gold">
                <MessageCircle size={20} aria-hidden="true" />
                Hubungi via WhatsApp
              </a>
            )}
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
