import React, { useState, useEffect } from 'react';
import { useGallery } from '../../hooks/useGallery';
import { galleryService } from '../../services/galleryService';
import {
  Loader2,
  Plus,
  Edit,
  Trash2,
  X,
  Save,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { supabase } from '../../config/supabase';

export default function GallerySection() {
  const { galleryItems, loading, refetch } = useGallery(false);

  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [isAdmin, setIsAdmin] = useState(false);

  // =========================
  // MODAL STATE
  // =========================
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    text: '',
    type: '',
  });

  // =========================
  // FORM STATE
  // =========================
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    image_url: '',
  });

  // File yang dipilih admin
  const [selectedFile, setSelectedFile] = useState(null);

  // Preview gambar
  const [previewUrl, setPreviewUrl] = useState('');

  // =========================
  // CHECK ADMIN ROLE
  // =========================
  useEffect(() => {
    checkAdminRole();
  }, []);

  async function checkAdminRole() {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setIsAdmin(false);
        return;
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (error) {
        console.error('Gagal mengambil role:', error);
        setIsAdmin(false);
        return;
      }

      if (
        profile &&
        (profile.role === 'admin' || profile.role === 'superadmin')
      ) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    } catch (error) {
      console.error('Gagal mengecek admin:', error);
      setIsAdmin(false);
    }
  }

  // =========================
  // OPEN ADD MODAL
  // =========================
  const handleOpenAddModal = () => {
    setEditingId(null);

    setFormData({
      title: '',
      category: '',
      description: '',
      image_url: '',
    });

    setSelectedFile(null);
    setPreviewUrl('');

    setMessage({
      text: '',
      type: '',
    });

    setIsModalOpen(true);
  };

  // =========================
  // OPEN EDIT MODAL
  // =========================
  const handleOpenEditModal = (item) => {
    setEditingId(item.id);

    setFormData({
      title: item.title || '',
      category: item.category || '',
      description: item.description || '',
      image_url: item.image_url || '',
    });

    // Tidak ada file baru sampai admin memilih
    setSelectedFile(null);

    // Tampilkan gambar lama sebagai preview
    setPreviewUrl(item.image_url || '');

    setMessage({
      text: '',
      type: '',
    });

    setIsModalOpen(true);
  };

  // =========================
  // HANDLE FILE CHANGE
  // =========================
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    // Validasi tipe file
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage({
        text: 'Format gambar harus JPG, JPEG, PNG, atau WEBP.',
        type: 'error',
      });

      e.target.value = '';
      return;
    }

    // Maksimal 5 MB
    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      setMessage({
        text: 'Ukuran gambar maksimal 5 MB.',
        type: 'error',
      });

      e.target.value = '';
      return;
    }

    // Simpan file
    setSelectedFile(file);

    // Hapus preview object URL sebelumnya jika ada
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    // Buat preview
    const newPreviewUrl = URL.createObjectURL(file);

    setPreviewUrl(newPreviewUrl);

    setMessage({
      text: '',
      type: '',
    });
  };

  // =========================
  // HANDLE SUBMIT
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setMessage({
        text: 'Judul wajib diisi.',
        type: 'error',
      });
      return;
    }

    if (!formData.category.trim()) {
      setMessage({
        text: 'Kategori wajib diisi.',
        type: 'error',
      });
      return;
    }

    // Saat tambah, file wajib dipilih
    if (!editingId && !selectedFile) {
      setMessage({
        text: 'Silakan pilih foto terlebih dahulu.',
        type: 'error',
      });
      return;
    }

    setSaving(true);

    setMessage({
      text: '',
      type: '',
    });

    try {
      let imageUrl = formData.image_url;

      // ==========================================
      // UPLOAD FOTO BARU KE SUPABASE STORAGE
      // ==========================================
      if (selectedFile) {
        const uploaded = await galleryService.uploadImage(selectedFile);

        imageUrl = uploaded.url;
      }

      // ==========================================
      // EDIT GALERI
      // ==========================================
      if (editingId) {
        const existingItem = galleryItems.find(
          (item) => item.id === editingId
        );

        const oldImageUrl = existingItem?.image_url || null;

        await galleryService.updateGallery(editingId, {
          title: formData.title.trim(),
          category: formData.category.trim(),
          description: formData.description.trim(),
          image_url: imageUrl,
        });

        // ==========================================
        // HAPUS FOTO LAMA JIKA DIGANTI
        // ==========================================
        if (
          selectedFile &&
          oldImageUrl &&
          oldImageUrl !== imageUrl
        ) {
          await galleryService.deleteImage(oldImageUrl);
        }

        setMessage({
          text: 'Galeri berhasil diperbarui!',
          type: 'success',
        });
      }

      // ==========================================
      // TAMBAH GALERI BARU
      // ==========================================
      else {
        await galleryService.createGallery({
          title: formData.title.trim(),
          category: formData.category.trim(),
          description: formData.description.trim(),
          image_url: imageUrl,
        });

        setMessage({
          text: 'Galeri baru berhasil ditambahkan!',
          type: 'success',
        });
      }

      // ==========================================
      // REFRESH DATA
      // ==========================================
      if (refetch) {
        await refetch();
      }

      // ==========================================
      // TUTUP MODAL
      // ==========================================
      setTimeout(() => {
        setIsModalOpen(false);

        setSelectedFile(null);
        setPreviewUrl('');
      }, 1000);
    } catch (error) {
      console.error('Gagal menyimpan galeri:', error);

      setMessage({
        text: 'Gagal menyimpan: ' + error.message,
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // HANDLE DELETE
  // =========================
  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus "${item.title}"?`
    );

    if (!confirmed) return;

    try {
      await galleryService.deleteGallery(
        item.id,
        item.image_url
      );

      if (refetch) {
        await refetch();
      }
    } catch (error) {
      console.error('Gagal menghapus:', error);

      alert(
        'Gagal menghapus: ' + error.message
      );
    }
  };

  // =========================
  // CLOSE MODAL
  // =========================
  const handleCloseModal = () => {
    if (saving) return;

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setIsModalOpen(false);

    setEditingId(null);
    setSelectedFile(null);
    setPreviewUrl('');

    setFormData({
      title: '',
      category: '',
      description: '',
      image_url: '',
    });

    setMessage({
      text: '',
      type: '',
    });
  };

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // =========================
  // CATEGORY
  // =========================
  const categories = [
    'Semua',
    ...new Set(
      galleryItems
        .map((item) => item.category)
        .filter(Boolean)
    ),
  ];

  const filteredItems =
    selectedCategory === 'Semua'
      ? galleryItems
      : galleryItems.filter(
          (item) =>
            item.category === selectedCategory
        );

  // =========================
  // RENDER
  // =========================
  return (
    <section className="py-16 px-6 max-w-7xl mx-auto space-y-8 relative">

      {/* =========================================
          ADMIN ADD BUTTON
      ========================================= */}
      {isAdmin && (
        <div className="flex justify-end">
          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            Tambah Galeri
          </button>
        </div>
      )}

      {/* =========================================
          HEADER
      ========================================= */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
          Galeri & Dokumentasi
        </h2>

        <p className="text-slate-500 text-sm max-w-xl mx-auto">
          Dokumentasi fasilitas dan kawasan perumahan kami.
        </p>
      </div>

      {/* =========================================
          CATEGORY FILTER
      ========================================= */}
      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((cat, idx) => (
          <button
            key={idx}
            onClick={() =>
              setSelectedCategory(cat)
            }
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* =========================================
          GALLERY GRID
      ========================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition group relative"
          >

            {/* ADMIN ACTION BUTTON */}
            {isAdmin && (
              <div className="absolute top-3 right-3 z-10 flex gap-1.5">
                <button
                  onClick={() =>
                    handleOpenEditModal(item)
                  }
                  className="p-2 bg-white/90 hover:bg-white text-amber-600 rounded-lg shadow-md transition"
                  title="Edit"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() =>
                    handleDelete(item)
                  }
                  className="p-2 bg-white/90 hover:bg-white text-red-600 rounded-lg shadow-md transition"
                  title="Hapus"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* IMAGE */}
            <div className="h-56 overflow-hidden relative bg-slate-100">
              <img
                src={item.image_url}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />

              <span className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold px-3 py-1 rounded-full">
                {item.category}
              </span>
            </div>

            {/* CONTENT */}
            <div className="p-5 space-y-1">
              <h3 className="font-bold text-slate-900 text-sm">
                {item.title}
              </h3>

              <p className="text-slate-500 text-xs leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* =========================================
          EMPTY STATE
      ========================================= */}
      {filteredItems.length === 0 && (
        <div className="text-center py-16">
          <ImageIcon className="w-10 h-10 mx-auto text-slate-300 mb-3" />

          <p className="text-sm font-semibold text-slate-500">
            Belum ada foto
          </p>

          <p className="text-xs text-slate-400 mt-1">
            Belum ada dokumentasi pada kategori ini.
          </p>
        </div>
      )}

      {/* =========================================
          MODAL ADD / EDIT
      ========================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">

          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">

            {/* MODAL HEADER */}
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-sm font-bold text-slate-900">
                {editingId
                  ? 'Edit Galeri'
                  : 'Tambah Galeri Baru'}
              </h2>

              <button
                onClick={handleCloseModal}
                disabled={saving}
                className="text-slate-400 hover:text-slate-600 disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* MESSAGE */}
            {message.text && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold ${
                  message.type === 'success'
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                    : 'bg-red-50 text-red-600 border border-red-200'
                }`}
              >
                {message.text}
              </div>
            )}

            {/* FORM */}
            <form
              onSubmit={handleSubmit}
              className="space-y-4"
            >

              {/* JUDUL */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Judul
                </label>

                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      title: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Contoh: Area Taman"
                />
              </div>

              {/* KATEGORI */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Kategori
                </label>

                <input
                  type="text"
                  required
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Contoh: Fasilitas, Unit, Lingkungan"
                />
              </div>

              {/* =========================================
                  IMAGE UPLOAD
              ========================================= */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">
                  Foto
                </label>

                <label
                  htmlFor="gallery-image"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 hover:border-blue-300 transition"
                >
                  <Upload className="w-6 h-6 text-slate-400 mb-2" />

                  <span className="text-xs font-semibold text-slate-600">
                    {selectedFile
                      ? selectedFile.name
                      : editingId
                      ? 'Pilih foto baru (opsional)'
                      : 'Klik untuk memilih foto'}
                  </span>

                  <span className="text-[10px] text-slate-400 mt-1">
                    JPG, PNG, WEBP • Maks. 5 MB
                  </span>

                  <input
                    id="gallery-image"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {/* PREVIEW */}
                {previewUrl && (
                  <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-48 object-cover"
                    />

                    {selectedFile && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm px-3 py-2">
                        <p className="text-white text-[10px] truncate">
                          {selectedFile.name}
                        </p>

                        <p className="text-white/70 text-[9px]">
                          {(
                            selectedFile.size /
                            1024 /
                            1024
                          ).toFixed(2)}{' '}
                          MB
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* DESKRIPSI */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Deskripsi
                </label>

                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
                  placeholder="Deskripsi foto..."
                />
              </div>

              {/* BUTTON */}
              <div className="flex justify-end gap-2 pt-4 border-t">

                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg transition disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Mengupload...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Simpan
                    </>
                  )}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}