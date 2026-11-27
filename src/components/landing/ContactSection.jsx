import React, { useState, useEffect } from 'react';
import { useContact } from '../../hooks/useContact';
import { MapPin, Phone, Mail, Clock, MessageCircle, Settings, X, Save, Loader2 } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { contactService } from '../../services/contactService';
import { waLink } from '../../hooks/useWhatsapp';
import { ScrollReveal, SectionHeader } from '../poliland';

export default function ContactSection() {
  const { getContactValue, loading, refetch } = useContact();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const [formData, setFormData] = useState({
    address: '',
    phone: '',
    email: '',
    operational_hours: '',
    whatsapp: ''
  });

  // State terpisah untuk UI Time Picker (Jam Buka & Jam Tutup)
  const [startTime, setStartTime] = useState('08:00');
  const [closeTime, setCloseTime] = useState('17:00');

  useEffect(() => {
    checkAdminRole();
  }, []);

  async function checkAdminRole() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (profile && (profile.role === 'admin' || profile.role === 'superadmin')) {
        setIsAdmin(true);
      }
    }
  }

  const handleOpenModal = () => {
    const currentOpHours = getContactValue('operational_hours', '08:00 - 17:00');
    
    // Coba parsing jam jika formatnya mengandung angka jam (misal "08:00 - 17:00")
    const timeMatch = currentOpHours.match(/(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})/);
    if (timeMatch) {
      setStartTime(timeMatch[1]);
      setCloseTime(timeMatch[2]);
    }

    setFormData({
      address: getContactValue('address', ''),
      phone: getContactValue('phone', ''),
      email: getContactValue('email', ''),
      operational_hours: currentOpHours,
      whatsapp: getContactValue('whatsapp', '')
    });
    setIsModalOpen(true);
    setMessage({ text: '', type: '' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });

    try {
      // Gabungkan hasil pilihan UI time picker menjadi format teks yang rapi
      const finalOperationalHours = `${startTime} - ${closeTime} WITA`;

      const labelMap = {
        address: 'Alamat Lokasi',
        phone: 'Nomor Telepon',
        email: 'Email Resmi',
        operational_hours: 'Jam Operasional',
        whatsapp: 'Nomor WhatsApp'
      };

      const updatedFormData = {
        ...formData,
        operational_hours: finalOperationalHours
      };

      for (const [key, value] of Object.entries(updatedFormData)) {
        await contactService.upsertContact({
          key,
          label: labelMap[key] || key,
          value: value || ''
        });
      }

      setMessage({ text: 'Informasi kontak berhasil diperbarui!', type: 'success' });
      if (refetch) refetch();

      setTimeout(() => {
        setIsModalOpen(false);
      }, 1000);
    } catch (error) {
      console.error(error);
      setMessage({ text: 'Gagal menyimpan: ' + error.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const phone = getContactValue('phone', '');
  const email = getContactValue('email', '');
  const whatsappHref = waLink(getContactValue('whatsapp', ''));
  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : '';

  const cards = [
    { label: 'Alamat', value: getContactValue('address', ''), icon: MapPin },
    { label: 'Telepon', value: phone, icon: Phone, href: phoneHref, gold: true },
    { label: 'Email', value: email, icon: Mail, href: email ? `mailto:${email}` : '' },
    { label: 'Jam operasional', value: getContactValue('operational_hours', ''), icon: Clock, gold: true },
  ].filter((card) => card.value);

  return (
    // id ini tujuan tab "Kontak".
    <section id="contact" className="pl-wrap pl-section relative">
      <SectionHeader title="Hubungi kami">
        {isAdmin && !loading && (
          <button type="button" onClick={handleOpenModal} className="pl-btn pl-btn--outline pl-btn--sm">
            <Settings size={16} aria-hidden="true" /> Ubah kontak
          </button>
        )}
      </SectionHeader>

      {loading ? (
        <p className="pl-loading" role="status">
          <Loader2 size={20} className="animate-spin" aria-hidden="true" />
          Memuat kontak…
        </p>
      ) : cards.length === 0 && !whatsappHref ? (
        <p className="pl-empty">Informasi kontak akan segera ditambahkan.</p>
      ) : (
        <ScrollReveal>
          <ul className="pl-contacts pl-contacts--wide">
            {cards.map(({ label, value, icon: Icon, href, gold }) => {
              const Tag = href ? 'a' : 'div';
              return (
                <li key={label}>
                  <Tag className="pl-card pl-contact" href={href || undefined}>
                    <span className={`pl-icon${gold ? ' pl-icon--gold' : ''}`}>
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="pl-contact__label">{label}</span>
                      <span className="pl-contact__value">{value}</span>
                    </span>
                  </Tag>
                </li>
              );
            })}
          </ul>
          {whatsappHref && (
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="pl-btn pl-btn--forest pl-contacts__wa">
              <MessageCircle size={20} aria-hidden="true" /> Hubungi lewat WhatsApp
            </a>
          )}
        </ScrollReveal>
      )}

      {/* Modal Form Edit Kontak untuk Admin */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-sm font-bold text-slate-900">Edit Informasi Kontak</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {message.text && (
              <div className={`p-3 rounded-xl text-xs font-semibold ${
                message.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Alamat Lokasi</label>
                <textarea 
                  rows="2"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Nomor Telepon</label>
                <input 
                  type="text" 
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Nomor WhatsApp (Format: 628xxx)</label>
                <input 
                  type="text" 
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Email Resmi</label>
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044]"
                />
              </div>

              {/* Input Jam Operasional menggunakan Time Picker UI (type="time") */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Jam Operasional (Dari - Sampai)</label>
                <div className="grid grid-cols-2 gap-3 items-center">
                  <input 
                    type="time" 
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044] bg-white"
                  />
                  <input 
                    type="time" 
                    required
                    value={closeTime}
                    onChange={(e) => setCloseTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044] bg-white"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Admin tinggal mengeklik ikon jam/memilih waktu secara presisi.</p>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#355a2c] hover:bg-[#2b4824] text-white text-xs font-semibold shadow-lg transition disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  );
}