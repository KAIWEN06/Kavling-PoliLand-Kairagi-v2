// Susunan atas sama dengan AboutPage di aplikasi (hero, profil, angka, video, ajakan).
// Bagian yang hanya ada di web mengikuti sesudahnya dengan gaya yang sama.
import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Clock, Target } from 'lucide-react';
import CTASection from '../../components/landing/CTASection';
import FAQSection from '../../components/landing/FAQSection';
import { CountUp, HeroTitle, SceneBackdrop, ScrollReveal, SectionHeader } from '../../components/poliland';
import { useHomeContent } from '../../hooks/useHomeContent';
import { featureService, getYouTubeEmbedUrl, isYouTubeUrl } from '../../services/featureService';

const MISSIONS = [
  'Menyediakan lahan dengan legalitas yang aman dan jelas.',
  'Mengembangkan kawasan dengan infrastruktur berkualitas.',
  'Menjaga transparansi dan kejujuran kepada setiap pelanggan.',
  'Memberikan pelayanan terbaik dan profesional.',
  'Mendukung pertumbuhan investasi dan ekonomi daerah.',
];

const LEGAL_POINTS = ['Sertifikat Hak Milik (SHM)', 'Tidak dalam sengketa', 'Dokumen lengkap', 'Proses transparan'];

const TRAVEL_TIMES = [
  { time: '20 menit', place: 'Pusat Kota Manado' },
  { time: '25 menit', place: 'Bandara Sam Ratulangi' },
  { time: '18 menit', place: 'Mega Mall Manado' },
  { time: '15 menit', place: 'Universitas Sam Ratulangi' },
];

export default function About() {
  const { aboutDescription, aboutPoints, highlights, loading } = useHomeContent();
  const [video, setVideo] = useState(null);

  useEffect(() => {
    featureService
      .getVideo()
      .then(setVideo)
      .catch((error) => console.error('Gagal memuat video profil:', error));
  }, []);

  const paragraphs = (aboutDescription || video?.description || '').split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const [lead, ...rest] = paragraphs;

  return (
    <>
      <section className="pl-hero pl-hero--short pl-forest">
        <SceneBackdrop height="54%" breathe sparkle solidFront="#F9F5EC" />
        <div className="pl-wrap pl-hero__body">
          <HeroTitle text="Membangun masa depan, satu kavling demi kavling." />
        </div>
      </section>

      <section className="pl-wrap pl-narrow">
        <div className="pl-section">
          <SectionHeader title="Profil Kami" />
          {loading ? (
            <p className="pl-loading" role="status">Memuat profil…</p>
          ) : !lead && !aboutPoints.length ? (
            <p className="pl-empty">Informasi tentang PoliLand akan segera hadir.</p>
          ) : (
            <ScrollReveal>
              {lead && <p className="pl-lead">{lead}</p>}
              {rest.map((paragraph) => <p key={paragraph} className="pl-body">{paragraph}</p>)}
              {aboutPoints.length > 0 && (
                <ul className="pl-points pl-points--single">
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
            </ScrollReveal>
          )}
        </div>
      </section>

      {highlights.length > 0 && (
        <div className="pl-wrap pl-section">
          <ScrollReveal variant="scale">
            <section className="pl-figures pl-forest" aria-label="Sorotan">
              <SceneBackdrop height="60%" sun={false} />
              <ul>
                {highlights.map((stat) => (
                  <li key={stat.label}>
                    <strong><CountUp value={stat.value} /></strong>
                    <span>{stat.label}</span>
                  </li>
                ))}
              </ul>
            </section>
          </ScrollReveal>
        </div>
      )}

      {video?.video_url && (
        <section className="pl-wrap pl-narrow pl-section">
          <SectionHeader title={video.title || 'Video Profil'} />
          <ScrollReveal variant="scale">
            <div className="pl-video">
              {isYouTubeUrl(video.video_url) ? (
                <iframe
                  src={(getYouTubeEmbedUrl(video.video_url) || '').replace('autoplay=1&', '')}
                  title={video.title || 'Video profil'}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <video src={video.video_url} poster={video.thumbnail_url || undefined} controls playsInline preload="metadata" />
              )}
            </div>
          </ScrollReveal>
        </section>
      )}

      <section className="pl-wrap pl-section">
        <SectionHeader title="Visi & misi" />
        <ScrollReveal>
          <div className="pl-split">
            <p className="pl-lead">
              Menjadi pengembang kawasan hunian dan investasi tanah terpercaya di Sulawesi Utara yang memberikan nilai jangka panjang bagi masyarakat.
            </p>
            <ul className="pl-points pl-points--single">
              {MISSIONS.map((mission) => (
                <li key={mission}>
                  <div className="pl-point">
                    <Target size={20} aria-hidden="true" />
                    <span>{mission}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>
      </section>

      <section className="pl-wrap pl-section">
        <div className="pl-split pl-split--gap">
          <div>
            <SectionHeader title="Legalitas" />
            <p className="pl-body">
              Seluruh kavling di PoliLand Kairagi memiliki sertifikat SHM yang sah dan tidak dalam sengketa.
            </p>
            <ul className="pl-card pl-places">
              {LEGAL_POINTS.map((point) => (
                <li key={point}><Check size={18} aria-hidden="true" /><span>{point}</span></li>
              ))}
            </ul>
          </div>
          <div className="pl-split__second">
            <SectionHeader title="Lokasi strategis" />
            <p className="pl-body">Kairagi Dua, Mapanget, Manado.</p>
            <ul className="pl-card pl-places">
              {TRAVEL_TIMES.map((item) => (
                <li key={item.place}><Clock size={18} aria-hidden="true" /><span>{item.place}</span><small>{item.time}</small></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="pl-wrap pl-narrow">
        <FAQSection />
      </div>
      <CTASection title="Ingin tahu lebih lanjut?" text="Tim kami menjawab pertanyaan dan mengantar Anda melihat kawasan." />
    </>
  );
}
