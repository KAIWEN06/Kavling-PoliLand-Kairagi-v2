// Komponen bersama PoliLand Look. Padanan React dari
// poliland-mobile/src/components/ui/{SceneBackdrop,SectionHeader,ScrollReveal,CountUp}.vue
import React, { useEffect, useRef, useState } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** true setelah elemen pertama kali masuk layar. */
function useInView(options) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setInView(true);
        observer.disconnect();
      }
    }, options);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, inView];
}

// Posisi tetap (bukan acak) agar tidak melompat saat render ulang.
const SPARKS = [
  ['12%', '34%', '10px', '9s', '0s'],
  ['27%', '48%', '-8px', '11s', '2.4s'],
  ['41%', '30%', '12px', '10s', '5s'],
  ['58%', '52%', '-10px', '12s', '1.2s'],
  ['72%', '36%', '8px', '9.5s', '3.8s'],
  ['86%', '46%', '-12px', '10.5s', '6.5s'],
  ['93%', '28%', '6px', '11.5s', '4.2s'],
];

const HILLS = [
  ['M0 120 C70 96 150 112 230 98 S350 84 390 96 L390 220 L0 220 Z', 'rgba(203,160,68,0.16)'],
  ['M0 150 C80 126 160 142 240 128 S350 118 390 128 L390 220 L0 220 Z', 'rgba(92,141,78,0.16)'],
  ['M0 174 C90 156 170 166 250 154 S350 146 390 152 L390 220 L0 220 Z', 'rgba(53,90,44,0.14)'],
];

const PARCELS = [
  'M0 176 C90 160 170 168 250 156 S350 150 390 154',
  'M0 196 C100 182 180 190 260 178 S350 172 390 176',
  'M120 163 L96 220 M200 160 L190 220 M278 154 L296 220',
];

/** Matahari terbit, tiga lapis bukit, dan garis petak kavling. */
export function SceneBackdrop({ height = '46%', sun = true, lines = true, solidFront = '', breathe = false, sparkle = false }) {
  return (
    <div className="pl-scene" aria-hidden="true">
      {sun && <div className={`pl-sun${breathe ? ' is-breathing' : ''}`} />}
      {sparkle &&
        SPARKS.map(([x, y, dx, dur, delay]) => (
          <span key={x} className="pl-spark" style={{ left: x, bottom: y, '--dx': dx, '--dur': dur, '--delay': delay }} />
        ))}
      <svg className="pl-hills" viewBox="0 0 390 220" preserveAspectRatio="none" style={{ height }}>
        {HILLS.map(([d, fill], i) => (
          <path key={d} className={`pl-hill pl-hill-${i}`} d={d} fill={i === 2 && solidFront ? solidFront : fill} />
        ))}
        {lines && PARCELS.map((d) => <path key={d} className="pl-parcel" d={d} />)}
      </svg>
    </div>
  );
}

/** Judul serif yang naik dari garis bawahnya, lalu garis emas. `children` = aksi di kanan. */
export function SectionHeader({ title, children }) {
  const [ref, inView] = useInView({ rootMargin: '0px 0px -8% 0px' });
  return (
    <header ref={ref} className={`pl-head${inView ? ' is-in' : ''}`}>
      <div>
        <h2>
          <span className="pl-head__mask">
            <span className="pl-head__inner">{title}</span>
          </span>
        </h2>
        <span className="pl-head__rule" />
      </div>
      {children}
    </header>
  );
}

export function ScrollReveal({ children, variant = 'up', delay = 0, className = '' }) {
  const [ref, inView] = useInView({ rootMargin: '0px 0px -8% 0px' });
  return (
    <div
      ref={ref}
      className={`pl-reveal${variant === 'scale' ? ' pl-reveal--scale' : ''}${inView ? ' is-shown' : ''} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

/** Angka naik dari 0. Teks bebas ("120+", "1.200", "24/7") tetap aman. */
export function CountUp({ value, duration = 1400 }) {
  const text = String(value ?? '');
  const [ref, inView] = useInView({ threshold: 0.4 });
  const [frame, setFrame] = useState(null);

  useEffect(() => {
    const match = text.trim().match(/^(\D*?)(\d+)(\D*)$/);
    if (!inView || !match || prefersReducedMotion()) return undefined;
    const [, prefix, digits, suffix] = match;
    const target = Number(digits);
    const begin = performance.now();
    let raf = 0;
    const tick = (now) => {
      const t = Math.min(1, (now - begin) / duration);
      if (t < 1) {
        setFrame(`${prefix}${Math.round(target * (1 - (1 - t) ** 3))}${suffix}`);
        raf = requestAnimationFrame(tick);
      } else {
        setFrame(null); // kembali ke teks asli
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      setFrame(null);
    };
  }, [inView, text, duration]);

  return (
    <span ref={ref} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {frame ?? text}
    </span>
  );
}

/** Judul hero: tiap kata naik bergantian, sama seperti Welcome. */
export function HeroTitle({ text }) {
  return (
    <h1 aria-label={text}>
      {String(text)
        .split(/\s+/)
        .filter(Boolean)
        .map((word, i) => (
          <span key={`${word}-${i}`} className="pl-word" aria-hidden="true">
            <span style={{ animationDelay: `${250 + Math.min(i, 8) * 70}ms` }}>{word}</span>
          </span>
        ))}
    </h1>
  );
}
