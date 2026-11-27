import React from 'react';
import HeroSection from '../../components/landing/HeroSection';
import StatsSection from '../../components/landing/StatsSection';
import AboutSection from '../../components/landing/AboutSection';
import FeatureSection from '../../components/landing/FeatureSection';
import GallerySection from '../../components/landing/GallerySection';
import SiteplanSection from '../../components/landing/SiteplanSection';
import ProgressSection from '../../components/landing/ProgressSection';
import FAQSection from '../../components/landing/FAQSection';
import CTASection from '../../components/landing/CTASection';
import ContactSection from '../../components/landing/ContactSection';

// Urutan bagian sama dengan HomePage di aplikasi mobile.
export default function Home() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <AboutSection />
      <FeatureSection />
      <GallerySection />
      <SiteplanSection />
      <ProgressSection />
      <div className="pl-wrap pl-narrow">
        <FAQSection />
      </div>
      <CTASection />
      <ContactSection />
    </>
  );
}
