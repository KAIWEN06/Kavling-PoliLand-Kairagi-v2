// Foto diambil dari tabel `gallery`, sama dengan halaman Galeri di aplikasi.
import React from 'react';
import GallerySection from '../../components/landing/GallerySection';
import CTASection from '../../components/landing/CTASection';
import { HeroTitle, SceneBackdrop } from '../../components/poliland';

export default function Gallery() {
  return (
    <>
      <section className="pl-hero pl-hero--page pl-forest">
        <SceneBackdrop height="62%" breathe solidFront="#F9F5EC" />
        <div className="pl-wrap pl-hero__body">
          <HeroTitle text="Lihat kawasan dari dekat." />
        </div>
      </section>

      <GallerySection fullPage />

      <CTASection title="Ingin melihat lokasinya langsung?" text="Hubungi tim kami untuk mengatur jadwal survei." />
    </>
  );
}
