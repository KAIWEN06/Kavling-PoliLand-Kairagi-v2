import React, { useState } from 'react';
import { useProgress } from '../../hooks/useProgress';
import { Plus, Trash2, Loader2, CheckCircle, XCircle } from 'lucide-react';

export default function ProgressAdmin() {
  const { progressItems, loading, createProgress, updateProgress, deleteProgress, uploadImage, refreshProgress } = useProgress(true);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [progressDate, setProgressDate] = useState('');
  const [percentage, setPercentage] = useState(0);
  const [status, setStatus] = useState('ongoing');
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
      }

      const payload = {
        title,
        description,
        progress_date: progressDate,
        percentage: parseFloat(percentage),
        status,
        sort_order: parseInt(sortOrder),
      };

      if (imageUrl) payload.image_url = imageUrl;

      if (editingId) {
        await updateProgress(editingId, payload);
      } else {
        payload.is_active = true;
        await createProgress(payload);
      }

      // Reset
      setTitle('');
      setDescription('');
      setProgressDate('');
      setPercentage(0);
      setStatus('ongoing');
      setSortOrder(0);
      setFile(null);
      setEditingId(null);
      await refreshProgress();
    } catch (err) {
      alert('Gagal menyimpan progress: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description || '');
    setProgressDate(item.progress_date ? item.progress_date.split('T')[0] : '');
    setPercentage(item.percentage || 0);
    setStatus(item.status || 'ongoing');
    setSortOrder(item.sort_order || 0);
  };

  const handleDelete = async (id, imageUrl) => {
    if (window.confirm('Yakin ingin menghapus data progress ini?')) {
      try {
        await deleteProgress(id, imageUrl);
        await refreshProgress();
      } catch (err) {
        alert('Gagal menghapus: ' + err.message);
      }
    }
  };

  const toggleActive = async (item) => {
    try {
      await updateProgress(item.id, { is_active: !item.is_active });
      await refreshProgress();
    } catch (err) {
      alert('Gagal mengubah status: ' + err.message);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Kelola Progress Pembangunan</h1>
        <p className="text-xs text-slate-500 mt-0.5">Perbarui persentase dan laporan berkala pembangunan perumahan.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
        <h2 className="text-sm font-bold text-slate-800">{editingId ? 'Edit Progress' : 'Tambah Progress Baru'}</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Judul / Tahap</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Tanggal Progress</label>
            <input
              type="date"
              value={progressDate}
              onChange={(e) => setProgressDate(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Persentase (%)</label>
            <input
              type="number"
              step="0.01"
              max="100"
              min="0"
              value={percentage}
              onChange={(e) => setPercentage(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 bg-white"
            >
              <option value="planned">Planned (Direncanakan)</option>
              <option value="ongoing">Ongoing (Sedang Berjalan)</option>
              <option value="completed">Completed (Selesai)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Urutan</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Upload Foto</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1">Deskripsi Detail</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="2"
            className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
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
            <span>{editingId ? 'Simpan Perubahan' : 'Tambah Progress'}</span>
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase">
                  <th className="p-4">Foto</th>
                  <th className="p-4">Tahap / Judul</th>
                  <th className="p-4">Tanggal</th>
                  <th className="p-4">Progress</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {progressItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="p-4">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} className="w-16 h-12 object-cover rounded-lg border" />
                      ) : (
                        <span className="text-slate-400 italic">No Image</span>
                      )}
                    </td>
                    <td className="p-4 font-semibold text-slate-900">{item.title}</td>
                    <td className="p-4">{item.progress_date}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-blue-600 h-full rounded-full" style={{ width: `${item.percentage}%` }}></div>
                        </div>
                        <span className="font-medium">{item.percentage}%</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <button onClick={() => toggleActive(item)} className="flex items-center gap-1 font-medium">
                        {item.is_active ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full text-[10px]">
                            <CheckCircle className="w-3 h-3" /> {item.status}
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