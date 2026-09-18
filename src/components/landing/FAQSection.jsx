// src/components/landing/FAQSection.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Minus, Settings, Trash2, Edit, X, Save, Loader2 } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { faqService } from '../../services/faqService';

export default function FAQSection() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);

  // State Modal Admin
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const [formData, setFormData] = useState({
    question: '',
    answer: ''
  });

  useEffect(() => {
    fetchFaqs();
    checkAdminRole();
  }, []);

  async function fetchFaqs() {
    try {
      setLoading(true);
      const data = await faqService.getFaqs();
      // Fallback data jika tabel di database masih kosong
      if (!data || data.length === 0) {
        setFaqs([
          { id: '1', question: 'Apakah kavling sudah bersertifikat?', answer: 'Ya, seluruh kavling di PoliLand Kairagi sudah dilengkapi Sertifikat Hak Milik (SHM).' },
          { id: '2', question: 'Bagaimana cara pembelian kavling?', answer: 'Anda dapat menghubungi tim pemasaran kami via WhatsApp atau mengunjungi kantor pemasaran kami untuk memilih nomor kavling.' }
        ]);
      } else {
        setFaqs(data);
      }
    } catch (err) {
      console.error('Gagal memuat FAQ:', err);
    } finally {
      setLoading(false);
    }
  }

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

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({ question: '', answer: '' });
    setIsModalOpen(true);
    setMessage({ text: '', type: '' });
  };

  const handleOpenEditModal = (faq) => {
    setEditingId(faq.id);
    setFormData({ question: faq.question, answer: faq.answer });
    setIsModalOpen(true);
    setMessage({ text: '', type: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });

    try {
      if (editingId) {
        await faqService.updateFaq(editingId, formData);
        setMessage({ text: 'FAQ berhasil diperbarui!', type: 'success' });
      } else {
        await faqService.createFaq(formData);
        setMessage({ text: 'FAQ baru berhasil ditambahkan!', type: 'success' });
      }

      await fetchFaqs();
      setTimeout(() => {
        setIsModalOpen(false);
      }, 1000);
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Gagal menyimpan: ' + err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus pertanyaan ini?')) return;

    try {
      await faqService.deleteFaq(id);
      await fetchFaqs();
    } catch (err) {
      console.error(err);
      alert('Gagal menghapus: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="py-10 flex justify-center items-center">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4 relative">
      
      {/* Tombol Admin Panel */}
      {isAdmin && (
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-bold text-slate-900">FAQ</h2>
          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah FAQ
          </button>
        </div>
      )}

      {!isAdmin && <h2 className="text-xl font-bold text-slate-900 mb-4">FAQ</h2>}

      <div className="space-y-3">
        {faqs.map((faq, idx) => (
          <div key={faq.id || idx} className="bg-white rounded-lg border border-slate-100 shadow-sm overflow-hidden relative group">
            <div className="flex items-center justify-between pr-2">
              <button
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full py-3 px-4 flex items-center justify-between text-left text-xs font-semibold text-slate-800"
              >
                <span>{faq.question}</span>
                {openIndex === idx ? <Minus className="w-3.5 h-3.5 text-slate-500" /> : <Plus className="w-3.5 h-3.5 text-slate-500" />}
              </button>

              {isAdmin && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditModal(faq)}
                    className="p-1 text-amber-600 hover:bg-amber-50 rounded transition"
                    title="Edit"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(faq.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded transition"
                    title="Hapus"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {openIndex === idx && (
              <div className="px-4 pb-3 text-[11px] text-slate-500 leading-relaxed border-t border-slate-50 pt-2">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal Form Tambah/Edit FAQ */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-sm font-bold text-slate-900">
                {editingId ? 'Edit Pertanyaan FAQ' : 'Tambah Pertanyaan Baru'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Pertanyaan (Question)</label>
                <input 
                  type="text" 
                  required
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Contoh: Apakah kavling sudah bersertifikat?"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Jawaban (Answer)</label>
                <textarea 
                  rows="4"
                  required
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Tuliskan jawaban lengkap di sini..."
                />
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
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}