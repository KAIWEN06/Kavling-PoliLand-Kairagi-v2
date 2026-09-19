import React, { useState, useEffect } from 'react';
import { useProgress } from '../../hooks/useProgress';
import { Loader2, Calendar, Plus, Edit, Trash2, X, Save, Upload, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { progressService } from '../../services/progressService';

export default function ProgressSection() {
  const { progressItems, loading, error, refetch } = useProgress(false);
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

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if ((error || progressItems.length === 0) && !isAdmin) {
    return null; 
  }

  return (
    <section className="py-16 px-6 max-w-7xl mx-auto space-y-10 relative">
      
      {isAdmin && (
        <div className="flex justify-end">
          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" /> Tambah Progress
          </button>
        </div>
      )}

      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Progress Pembangunan</h2>
        <p className="text-slate-500 text-xs md:text-sm max-w-lg mx-auto">
          Laporan transparan perkembangan pembangunan perumahan kami secara berkala.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {progressItems.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition p-5 space-y-4 relative">
            
            {isAdmin && (
              <div className="absolute top-4 right-4 z-10 flex gap-1.5">
                <button
                  onClick={() => handleOpenEditModal(item)}
                  className="p-1.5 bg-white/90 hover:bg-white text-amber-600 rounded-lg shadow-md transition"
                  title="Ubah"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(item)}
                  className="p-1.5 bg-white/90 hover:bg-white text-red-600 rounded-lg shadow-md transition"
                  title="Hapus"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {item.image_url ? (
              <div className="h-48 overflow-hidden rounded-xl border bg-slate-100">
                <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="h-48 overflow-hidden rounded-xl border bg-slate-100 flex items-center justify-center text-slate-400">
                <ImageIcon className="w-8 h-8" />
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1 font-medium text-slate-600">
                <Calendar className="w-3.5 h-3.5" /> {item.progress_date}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                item.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
              }`}>
                {item.status === 'completed' ? 'Selesai' : item.status === 'ongoing' ? 'Sedang Berjalan' : 'Direncanakan'}
              </span>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>
              <p className="text-slate-500 text-xs mt-1 leading-relaxed">{item.description}</p>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Pencapaian</span>
                <span>{item.percentage}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full rounded-full transition-all duration-500" style={{ width: `${item.percentage}%` }}></div>
              </div>
            </div>
          </div>
        ))}
      </div>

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
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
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
                  className="w-full accent-blue-600"
                />
              </div>

              {/* Unggah Foto dari Perangkat */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Foto Progress (Maks 5 MB)</label>
                <div className="flex items-center gap-4">
                  <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl text-slate-600 text-xs font-medium bg-slate-50 transition">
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
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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

    </section>
  );
}