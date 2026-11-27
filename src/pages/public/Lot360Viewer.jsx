import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../config/supabase';
import { getLots } from '../../services/siteplanService';
import PanoramaPreview from '../../components/Siteplan/PanoramaPreview';

export default function Lot360Viewer() {
  const { lotNumber } = useParams();
  const navigate = useNavigate();

  const [lotData, setLotData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [canCalibrate, setCanCalibrate] = useState(false);

  useEffect(() => {
    fetchLotAndPermissions();
  }, [lotNumber]);

  const fetchLotAndPermissions = async () => {
    setLoading(true);
    try {
      const lots = await getLots();
      const lot = lots.find(
        (item) => item.lot_number === lotNumber || item.polygon_id === lotNumber
      );

      if (!lot) throw new Error(`Kavling ${lotNumber} tidak ditemukan`);
      setLotData(lot);

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single();

        if (profile && ['admin', 'manager'].includes(profile.role)) {
          setCanCalibrate(true);
        }
      }
    } catch (err) {
      console.error('Gagal memuat data kavling:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBoundary = async (newBoundaryData) => {
    if (!lotData) return;
    try {
      const { error } = await supabase
        .from('lots')
        .update({ panorama_boundary: newBoundaryData })
        .eq('id', lotData.id);

      if (error) throw error;
      setLotData(prev => ({ ...prev, panorama_boundary: newBoundaryData }));
      alert('Batas polygon kavling berhasil diperbarui!');
    } catch (err) {
      console.error('Gagal menyimpan kalibrasi:', err);
      alert('Gagal menyimpan perubahan batas kavling.');
    }
  };

  if (loading) {
    return (
      <div className="w-screen h-screen bg-[#14210f] flex items-center justify-center text-white">
        <p className="animate-pulse text-sm">Memuat lingkungan 360°...</p>
      </div>
    );
  }

  if (!lotData) {
    return (
      <div className="w-screen h-screen bg-[#14210f] flex flex-col items-center justify-center text-white p-4">
        <p className="text-slate-200 mb-4 text-sm">Kavling dengan nomor "{lotNumber}" tidak ditemukan.</p>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 min-h-[44px] bg-[#cba044] text-[#1b1f1a] hover:bg-[#d9b25c] rounded-xl text-xs font-semibold transition"
        >
          Kembali
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen bg-[#14210f] flex flex-col overflow-hidden">
      {/* Top Header Controls */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-3 bg-[#1f3519]/90 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15 text-white shadow-xl">
        {/* DIPERBAIKI: Tombol kembali diberi fungsi onClick */}
        <button
          onClick={() => navigate(-1)}
          aria-label="Kembali"
          className="w-11 h-11 flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-200 hover:text-white transition cursor-pointer"
          title="Kembali"
        >
          ✕
        </button>
        <div>
          <h1 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Kavling {lotData.lot_number || lotData.polygon_id}
          </h1>
          <p className="text-[10px] text-slate-200">
            Status: <span className="capitalize font-medium text-[#f4d69a]">{lotData.status || 'Tersedia'}</span>
          </p>
        </div>
      </div>

      {/* Panorama Container */}
      <div className="w-full h-full">
        <PanoramaPreview
          panoramaUrl={lotData.panorama_url}
          boundaryData={lotData.panorama_boundary}
          status={lotData.status}
          canCalibrate={canCalibrate}
          onSaveBoundary={handleSaveBoundary}
        />
      </div>
    </div>
  );
}