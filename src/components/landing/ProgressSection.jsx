import React, { useState, useEffect } from 'react';
import { useProgress } from '../../hooks/useProgress';
import { Loader2, Calendar, Plus, Edit, Trash2, X, Save, Upload, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { progressService } from '../../services/progressService';
import { ScrollReveal, SectionHeader } from '../poliland';

const STATUS_LABEL = { completed: 'Selesai', ongoing: 'Sedang berjalan', planned: 'Direncanakan' };

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ProgressSection() {
  const { progressItems, loading, error, refreshProgress: refetch } = useProgress(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // State Modal Admin
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    progress_date: '',
    percentage: 0,
    status: 'ongoing',
    image_url: ''
  });

  // State File & Preview
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [oldImageUrl, setOldImageUrl] = useState('');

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

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      progress_date: new Date().toISOString().split('T')[0], // Default ke hari ini (YYYY-MM-DD)
      percentage: 0,
      status: 'ongoing',
      image_url: ''
    });
    setSelectedFile(null);
    setPreviewUrl('');
    setOldImageUrl('');
    setIsModalOpen(true);
    setMessage({ text: '', type: '' });
  };

  const handleOpenEditModal = (item) => {
    setEditingId(item.id);
    setFormData({
      title: item.title || '',
      description: item.description || '',
      progress_date: item.progress_date || '',
      percentage: item.percentage || 0,
      status: item.status || 'ongoing',
      image_url: item.image_url || ''
    });
    setSelectedFile(null);
    setPreviewUrl(item.image_url || '');
    setOldImageUrl(item.image_url || '');
    setIsModalOpen(true);
    setMessage({ text: '', type: '' });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ text: 'Ukuran file terlalu besar (maksimal 5 MB)', type: 'error' });
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setMessage({ text: '', type: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });

    try {
      let finalImageUrl = formData.image_url;

      if (selectedFile) {
        finalImageUrl = await progressService.uploadImage(selectedFile);
      }

      const payload = {
        ...formData,
        image_url: finalImageUrl,
        progress_date: formData.progress_date ? formData.progress_date : null
      };

      if (editingId) {
        await progressService.updateProgress(editingId, payload);
        
        if (selectedFile && oldImageUrl && oldImageUrl !== finalImageUrl) {
          await progressService.deleteImageFile(oldImageUrl);
        }

        setMessage({ text: 'Progress berhasil diperbarui!', type: 'success' });
      } else {
        await progressService.createProgress(payload);
        setMessage({ text: 'Progress baru berhasil ditambahkan!', type: 'success' });
      }

      if (refetch) refetch();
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

  const handleDelete = async (item) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus laporan progress ini?')) return;

    try {
      await progressService.deleteProgress(item.id, item.image_url);
      if (refetch) refetch();
    } catch (err) {
      console.error(err);
      alert('Gagal menghapus: ' + err.message);
    }
  };

  const newestFirst = [...(progressItems || [])].sort((a, b) =>
    String(b.progress_date ?? '').localeCompare(String(a.progress_date ?? ''))
  );

  return (
    // id ini tujuan tab "Progres", jadi bagiannya selalu ada.
    <section id="progress" className="pl-wrap pl-section">
      <SectionHeader title="Kemajuan pembangunan">
        {isAdmin && (
          <button type="button" onClick={handleOpenAddModal} className="pl-btn pl-btn--outline pl-btn--sm">
            <Plus size={16} aria-hidden="true" /> Tambah kabar
          </button>
        )}
      </SectionHeader>

      {loading ? (
        <p className="pl-loading" role="status">
          <Loader2 size={20} className="animate-spin" aria-hidden="true" />
          Memuat kabar…
        </p>
      ) : error ? (
        <p className="pl-empty" role="alert">Kabar pembangunan belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.</p>
      ) : newestFirst.length === 0 ? (
        <p className="pl-empty">Belum ada kabar pembangunan.</p>
      ) : (
        <ScrollReveal>
          <ul className="pl-progress">
            {newestFirst.map((item) => {
              const percent = Math.min(100, Math.max(0, Math.round(Number(item.percentage) || 0)));
              const status = STATUS_LABEL[item.status] ? item.status : 'ongoing';
              return (
                <li key={item.id} className="pl-card pl-progress__item">
                  <div className="pl-progress__thumb">
                    {item.image_url ? (
                      <img src={item.image_url} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <ImageIcon size={30} aria-hidden="true" />
                    )}
                  </div>
                  <div className="pl-progress__body">
                    <div className="pl-progress__meta">
                      <span className={`pl-badge pl-badge--${status}`}>{STATUS_LABEL[status]}</span>
                      {item.progress_date && (
                        <span className="pl-progress__date">
                          <Calendar size={13} aria-hidden="true" /> {formatDate(item.progress_date)}
                        </span>
                      )}
                    </div>
                    <h3>{item.title}</h3>
                    {item.description && <p>{item.description}</p>}
                    <div className="pl-bar">
                      <span className="pl-bar__track">
                        <span className="pl-bar__fill" style={{ width: '100%', transform: `scaleX(${percent / 100})` }} />
                      </span>
                      <span>{percent}%</span>
                    </div>
                    {isAdmin && (
                      <div className="pl-progress__admin">
                        <button type="button" className="pl-mini" aria-label={`Ubah ${item.title}`} onClick={() => handleOpenEditModal(item)}>
                          <Edit size={18} aria-hidden="true" />
                        </button>
                        <button type="button" className="pl-mini pl-mini--danger" aria-label={`Hapus ${item.title}`} onClick={() => handleDelete(item)}>
                          <Trash2 size={18} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </ScrollReveal>
      )}

      {/* Modal Form Tambah/Ubah Progress */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-sm font-bold text-slate-900">
                {editingId ? 'Ubah Progress Pembangunan' : 'Tambah Progress Baru'}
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
                <label className="text-xs font-semibold text-slate-700">Judul Progress</label>
                <input 
                  type="text" 
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Tanggal</label>
                  <input 
                    type="date" 
                    required
                    value={formData.progress_date}
                    onChange={(e) => setFormData({ ...formData, progress_date: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044] bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044] bg-white"
                  >
                    <option value="planned">Direncanakan</option>
                    <option value="ongoing">Sedang Berjalan</option>
                    <option value="completed">Selesai</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Persentase ({formData.percentage}%)</label>
                <input 
                  type="range" 
                  min="0" 
                  max="100"
                  value={formData.percentage}
                  onChange={(e) => setFormData({ ...formData, percentage: parseInt(e.target.value) || 0 })}
                  className="w-full accent-[#355a2c]"
                />
              </div>

              {/* Unggah Foto dari Perangkat */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Foto Progress (Maks 5 MB)</label>
                <div className="flex items-center gap-4">
                  <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-slate-300 hover:border-[#355a2c] rounded-xl text-slate-600 text-xs font-medium bg-slate-50 transition">
                    <Upload className="w-4 h-4 text-slate-400" />
                    <span>{selectedFile ? selectedFile.name : 'Pilih Foto dari Perangkat'}</span>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                </div>
                {previewUrl && (
                  <div className="mt-2 relative w-32 h-20 rounded-lg overflow-hidden border bg-slate-100">
                    <img src={previewUrl} alt="Pratinjau" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Deskripsi</label>
                <textarea 
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cba044]"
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