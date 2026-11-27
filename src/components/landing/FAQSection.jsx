// src/components/landing/FAQSection.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Minus, Settings, Trash2, Edit, X, Save, Loader2 } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { faqService } from '../../services/faqService';
import { ScrollReveal, SectionHeader } from '../poliland';

export default function FAQSection() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState(null);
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
      setFaqs(data || []);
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

  if (!loading && !faqs.length && !isAdmin) return null;

  return (
    <section className="pl-section relative">
      <SectionHeader title="Pertanyaan umum">
        {isAdmin && (
          <button type="button" onClick={handleOpenAddModal} className="pl-btn pl-btn--outline pl-btn--sm">
            <Plus size={16} aria-hidden="true" /> Tambah pertanyaan
          </button>
        )}
      </SectionHeader>

      {loading ? (
        <p className="pl-loading" role="status">
          <Loader2 size={20} className="animate-spin" aria-hidden="true" />
          Memuat pertanyaan…
        </p>
      ) : faqs.length === 0 ? (
        <p className="pl-empty">Belum ada pertanyaan.</p>
      ) : (
        <ScrollReveal>
          <div className="pl-faq">
            {faqs.map((faq, idx) => {
              const open = openIndex === idx;
              return (
                <div key={faq.id || idx} className={`pl-card pl-faq__item${open ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="pl-faq__q"
                    aria-expanded={open}
                    aria-controls={`faq-${idx}`}
                    onClick={() => setOpenIndex(open ? null : idx)}
                  >
                    <span>{faq.question}</span>
                    {open ? <Minus size={20} aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}
                  </button>
                  <div id={`faq-${idx}`} hidden={!open}>
                    <p className="pl-faq__a">{faq.answer}</p>
                    {isAdmin && (
                      <div className="pl-faq__admin">
                        <button type="button" onClick={() => handleOpenEditModal(faq)} className="pl-btn pl-btn--outline pl-btn--sm">
                          <Edit size={15} aria-hidden="true" /> Ubah
                        </button>
                        <button type="button" onClick={() => handleDelete(faq.id)} className="pl-btn pl-btn--outline pl-btn--sm">
                          <Trash2 size={15} aria-hidden="true" /> Hapus
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      )}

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
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044]"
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
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044]"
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
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#355a2c] hover:bg-[#2b4824] text-white text-xs font-semibold shadow-lg transition disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  );
}