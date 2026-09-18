import React, { useState, useEffect } from 'react';
import { useContact } from '../../hooks/useContact';
import { Save, Loader2, Phone, MapPin, Mail, Clock, MessageCircle } from 'lucide-react';

export default function ContactAdmin() {
  const { contacts, loading, updateContact, refreshContacts } = useContact();
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (contacts.length > 0) {
      const map = {};
      contacts.forEach(c => {
        map[c.key] = c.value;
      });
      setFormData(map);
    }
  }, [contacts]);

  const handleChange = (key, val) => {
    setFormData(prev => ({ ...prev, [key]: val }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setSuccessMsg('');
      for (const contact of contacts) {
        if (formData[contact.key] !== undefined && formData[contact.key] !== contact.value) {
          await updateContact(contact.id, formData[contact.key]);
        }
      }
      await refreshContacts();
      setSuccessMsg('Informasi kontak berhasil diperbarui!');
    } catch (err) {
      alert('Gagal menyimpan: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Kelola Informasi Kontak & WhatsApp</h1>
          <p className="text-xs text-slate-500 mt-0.5">Perubahan di sini akan otomatis memperbarui seluruh halaman public (Hero, CTA, Floating WhatsApp, dll).</p>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl font-medium">
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
        {contacts.map((item) => (
          <div key={item.id} className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              {item.key === 'whatsapp' && <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />}
              {item.key === 'phone' && <Phone className="w-3.5 h-3.5 text-blue-600" />}
              {item.key === 'address' && <MapPin className="w-3.5 h-3.5 text-red-500" />}
              {item.key === 'email' && <Mail className="w-3.5 h-3.5 text-indigo-600" />}
              {item.key === 'operational_hours' && <Clock className="w-3.5 h-3.5 text-amber-600" />}
              <span>{item.label || item.key}</span>
            </label>
            <input
              type="text"
              value={formData[item.key] || ''}
              onChange={(e) => handleChange(item.key, e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              required
            />
          </div>
        ))}

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-md transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </form>
    </div>
  );
}