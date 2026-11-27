import React, { useState, useEffect } from 'react';
import { useContact } from '../../hooks/useContact';
import { MapPin, Phone, Mail, Clock, MessageCircle, Settings, X, Save, Loader2 } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { contactService } from '../../services/contactService';
import { waLink } from '../../hooks/useWhatsapp';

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

  if (loading) return null;

  const address = getContactValue('address', 'Alamat belum diatur');
  const phone = getContactValue('phone', '-');
  const email = getContactValue('email', '-');
  const operationalHours = getContactValue('operational_hours', '-');
  const whatsapp = getContactValue('whatsapp', '');

  return (
    <section className="py-16 px-6 max-w-7xl mx-auto space-y-10 relative">
      
      {isAdmin && (
        <div className="absolute top-8 right-6 z-20">
          <button
            onClick={handleOpenModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg text-xs font-semibold transition transform hover:scale-105"
            title="Edit Informasi Kontak"
          >
            <Settings className="w-4 h-4" />
            Edit Kontak
          </button>
        </div>
      )}

      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Hubungi Kami</h2>
        <p className="text-slate-500 text-xs md:text-sm">Silakan kunjungi lokasi atau hubungi marketing kami untuk informasi unit.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
            <MapPin className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Alamat Lokasi</h3>
          <p className="text-slate-500 text-xs leading-relaxed">{address}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Phone className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Telepon / WhatsApp</h3>
          <p className="text-slate-500 text-xs">{phone}</p>
          {whatsapp && (
            <a 
              href={waLink(whatsapp)} 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:underline"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Chat via WhatsApp
            </a>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Mail className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Email Resmi</h3>
          <p className="text-slate-500 text-xs">{email}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Jam Operasional</h3>
          <p className="text-slate-500 text-xs">{operationalHours}</p>
        </div>
      </div>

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
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Nomor Telepon</label>
                <input 
                  type="text" 
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Nomor WhatsApp (Format: 628xxx)</label>
                <input 
                  type="text" 
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Email Resmi</label>
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
                  />
                  <input 
                    type="time" 
                    required
                    value={closeTime}
                    onChange={(e) => setCloseTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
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
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg transition disabled:opacity-50"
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