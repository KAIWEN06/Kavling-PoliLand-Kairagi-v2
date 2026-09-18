import React, { useState } from 'react';
import { useGallery } from '../../hooks/useGallery';
import { Plus, Trash2, Loader2, Image as ImageIcon, CheckCircle, XCircle } from 'lucide-react';

export default function GalleryAdmin() {
  const { galleryItems, loading, createGallery, updateGallery, deleteGallery, uploadImage, refreshGallery } = useGallery(true);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Umum');
  const [sortOrder, setSortOrder] = useState(0);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setUploading(true);
      let imageUrl = '';

      if (file) {
        imageUrl = await uploadImage(file);
      } else if (!editingId) {
        alert('Silakan pilih gambar terlebih dahulu.');
        setUploading(false);
        return;
      }

      if (editingId) {
        const payload = { title, description, category, sort_order: parseInt(sortOrder) };
        if (imageUrl) payload.image_url = imageUrl;
        await updateGallery(editingId, payload);
      } else {
        await createGallery({
          title,
          description,
          category,
          image_url: imageUrl,
          sort_order: parseInt(sortOrder),
          is_active: true
        });
      }

      // Reset Form
      setTitle('');
      setDescription('');
      setCategory('Umum');
      setSortOrder(0);
      setFile(null);
      setEditingId(null);
      await refreshGallery();
    } catch (err) {
      alert('Gagal menyimpan gallery: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description || '');
    setCategory(item.category || 'Umum');
    setSortOrder(item.sort_order || 0);
  };

  const handleDelete = async (id, imageUrl) => {
    if (window.confirm('Yakin ingin menghapus item gallery ini?')) {
      try {
        await deleteGallery(id, imageUrl);
        await refreshGallery();
      } catch (err) {
        alert('Gagal menghapus: ' + err.message);
      }
    }
  };

  const toggleActive = async (item) => {
    try {
      await updateGallery(item.id, { is_active: !item.is_active });
      await refreshGallery();
    } catch (err) {
      alert('Gagal mengubah status: ' + err.message);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Kelola Gallery</h1>
        <p className="text-xs text-slate-500 mt-0.5">Tambah, edit, atau hapus foto dokumentasi & galeri perumahan.</p>
      </div>

      {/* Form Input / Edit */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
        <h2 className="text-sm font-bold text-slate-800">{editingId ? 'Edit Gallery Item' : 'Tambah Gallery Baru'}</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Judul Foto</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Kategori</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Urutan Tampil (Sort Order)</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Deskripsi</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="2"
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Upload Gambar {editingId && '(Biarkan kosong jika tidak diubah)'}</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setTitle(''); setDescription(''); setFile(null); }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-md transition disabled:opacity-50"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>{editingId ? 'Simpan Perubahan' : 'Tambah ke Gallery'}</span>
          </button>
        </div>
      </form>

      {/* Tabel List Gallery */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase">
                  <th className="p-4">Preview</th>
                  <th className="p-4">Judul & Kategori</th>
                  <th className="p-4">Urutan</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {galleryItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="p-4">
                      <img src={item.image_url} alt={item.title} className="w-16 h-12 object-cover rounded-lg border" />
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-900">{item.title}</div>
                      <div className="text-slate-400 text-[11px]">{item.category}</div>
                    </td>
                    <td className="p-4">{item.sort_order}</td>
                    <td className="p-4">
                      <button onClick={() => toggleActive(item)} className="flex items-center gap-1 font-medium">
                        {item.is_active ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full text-[10px]">
                            <CheckCircle className="w-3 h-3" /> Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full text-[10px]">
                            <XCircle className="w-3 h-3" /> Nonaktif
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button onClick={() => handleEdit(item)} className="text-blue-600 hover:underline font-semibold">Edit</button>
                      <button onClick={() => handleDelete(item.id, item.image_url)} className="text-rose-600 hover:text-rose-700">
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}