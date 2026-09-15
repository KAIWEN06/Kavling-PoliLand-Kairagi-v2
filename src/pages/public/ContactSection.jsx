import React from 'react';
import { MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-react';

export default function ContactSection() {
  return (
    <section className="py-20 bg-white" id="contact-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">Lokasi & Kontak</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-2">Kunjungi Lokasi & Hubungi Kami</h2>
          <p className="text-slate-600 mt-3 text-sm sm:text-base">
            Temukan kenyamanan hunian strategis di kawasan Kairagi, Manado. Dapatkan akses mudah ke berbagai fasilitas publik utama.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Kolom Informasi & Fasilitas Terdekat */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-50 p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <h3 className="text-xl font-bold text-slate-900">Poliland Kairagi, Manado</h3>
              
              <div className="space-y-4 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-blue-600 shrink-0 mt-1" />
                  <div>
                    <span className="font-semibold block text-slate-900">Alamat Proyek:</span>
                    <span>Kairagi, Kec. Mapanget / Paal Dua, Kota Manado, Sulawesi Utara</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-blue-600 shrink-0 mt-1" />
                  <div>
                    <span className="font-semibold block text-slate-900">Jam Marketing Gallery:</span>
                    <span>Senin - Minggu: 09.00 - 17.00 WITA</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-blue-600 shrink-0 mt-1" />
                  <div>
                    <span className="font-semibold block text-slate-900">Telepon / WhatsApp:</span>
                    <span>+62 812-3456-7890</span>
                  </div>
                </div>
              </div>

              {/* Fasilitas Terdekat Sekitar Kairagi */}
              <div className="border-t border-slate-200 pt-5">
                <h4 className="font-semibold text-slate-900 text-sm mb-3">Fasilitas Strategis Terdekat:</h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                    <span>Akses cepat menuju jalan utama & transportasi umum</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                    <span>Dekat dengan pusat perbelanjaan dan area komersial Manado</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                    <span>Akses mudah ke fasilitas kesehatan dan institusi pendidikan</span>
                  </li>
                </ul>
              </div>

              {/* Tombol Google Maps */}
              <a
                href="https://maps.app.goo.gl/eGRoo5AD3aRXTsPF9"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl transition shadow-md text-sm"
              >
                <span>Buka di Google Maps</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Kolom Peta Embed / Ilustrasi Visual Google Maps */}
          <div className="lg:col-span-7 h-full min-h-[400px] sm:min-h-[480px] bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 shadow-sm relative flex flex-col">
            <iframe
              title="Peta Lokasi Poliland Kairagi Manado"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.553956128453!2d124.846!3d1.481!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zOcKwMjgnNDguNiJOIDEyNMKwNTAnNDUuNiJF!5e0!3m2!1sid!2sid!4v1650000000000!5m2!1sid!2sid"
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '450px' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full flex-1"
            ></iframe>
          </div>

        </div>

      </div>
    </section>
  );
}