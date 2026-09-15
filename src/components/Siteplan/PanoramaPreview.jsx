import React, { useEffect, useRef, useState } from 'react';
import { Viewer } from '@photo-sphere-viewer/core';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { GyroscopePlugin } from '@photo-sphere-viewer/gyroscope-plugin';

import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/markers-plugin/index.css';

export default function PanoramaPreview({ 
  panoramaUrl, 
  boundaryData, 
  status, 
  canCalibrate, 
  onSaveBoundary 
}) {
  const containerRef = useRef(null);
  const viewerRef = useRef(null);
  const markersPluginRef = useRef(null);

  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  
  // State untuk mode kalibrasi/edit polygon
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [tempMarkers, setTempMarkers] = useState(boundaryData || []);

  useEffect(() => {
    if (!containerRef.current || !panoramaUrl) {
      setIsLoading(false);
      setHasError(true);
      return;
    }

    setIsLoading(true);
    setHasError(false);

    let viewerInstance = null;

    const timer = setTimeout(() => {
      if (!containerRef.current) return;

      try {
        viewerInstance = new Viewer({
          container: containerRef.current,
          panorama: panoramaUrl,
          size: { 
            width: containerRef.current.clientWidth || window.innerWidth, 
            height: containerRef.current.clientHeight || window.innerHeight 
          },
          loadingImg: null,
          plugins: [
            [MarkersPlugin, {}],
            [GyroscopePlugin, {}],
          ],
        });

        viewerRef.current = viewerInstance;
        const markersPlugin = viewerInstance.getPlugin(MarkersPlugin);
        markersPluginRef.current = markersPlugin;

        // Render marker yang sudah ada sebelumnya (jika ada)
        if (boundaryData && Array.isArray(boundaryData)) {
          boundaryData.forEach((pos, idx) => {
            markersPlugin.addMarker({
              id: `boundary-${idx}`,
              position: pos,
              html: `<div style="background: #10b981; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.4);"></div>`,
              anchor: 'center',
            });
          });
        }

        // Listener saat user klik di dalam panorama (aktif saat mode kalibrasi)
        viewerInstance.addEventListener('click', (e, data) => {
          if (!isCalibrating) return;

          // Ambil koordinat yaw & pitch dari klik pengguna di dalam sphere 360
          const newPos = { yaw: data.yaw, pitch: data.pitch };
          
          setTempMarkers((prev) => {
            const updated = [...prev, newPos];
            
            // Tambahkan marker visual baru secara real-time
            markersPlugin.addMarker({
              id: `boundary-${updated.length - 1}`,
              position: newPos,
              html: `<div style="background: #10b981; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.4);"></div>`,
              anchor: 'center',
            });

            return updated;
          });
        });

        viewerInstance.addEventListener('ready', () => setIsLoading(false));
        viewerInstance.addEventListener('load-error', () => {
          setIsLoading(false);
          setHasError(true);
        });

      } catch (err) {
        console.error("Kesalahan inisialisasi viewer 360:", err);
        setIsLoading(false);
        setHasError(true);
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (viewerInstance) {
        viewerInstance.destroy();
        viewerRef.current = null;
      }
    };
  }, [panoramaUrl, isCalibrating]);

  // Fungsi simpan batas polygon ke database
  const handleSave = () => {
    if (onSaveBoundary) {
      onSaveBoundary(tempMarkers);
    }
    setIsCalibrating(false);
  };

  // Reset titik koordinat sementara
  const handleReset = () => {
    setTempMarkers([]);
    if (markersPluginRef.current) {
      markersPluginRef.current.clearMarkers();
    }
  };

  const toggleGyro = () => {
    if (!viewerRef.current) return;
    const gyroPlugin = viewerRef.current.getPlugin(GyroscopePlugin);
    if (!gyroPlugin) return;

    if (gyroEnabled) {
      gyroPlugin.stop();
      setGyroEnabled(false);
    } else {
      gyroPlugin.start().then(() => setGyroEnabled(true)).catch(() => {
        alert("Giroskop tidak didukung atau izin akses ditolak oleh peramban.");
      });
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden">
      {/* Lapisan Pemuatan dan Kesalahan */}
      {isLoading && !hasError && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-sm text-white gap-3">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium tracking-wide">Memuat Panorama 360°...</p>
        </div>
      )}

      {hasError && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950 text-slate-300 p-6 text-center gap-2">
          <p className="text-xs font-semibold text-white">Gagal Memuat Gambar Panorama</p>
          <p className="text-[11px] text-slate-400 truncate max-w-md">URL: {panoramaUrl}</p>
        </div>
      )}

      {/* Wadah Utama Viewer Panorama */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      {/* Panel Kontrol Kalibrasi */}
      {canCalibrate && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 bg-slate-900/95 backdrop-blur-md px-5 py-3 rounded-xl border border-slate-800 shadow-2xl">
          {!isCalibrating ? (
            <button
              onClick={() => setIsCalibrating(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition shadow-sm cursor-pointer"
            >
              Kalibrasi Batas Kavling
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-amber-400 font-medium">
                Klik pada area panorama untuk menambah titik batas
              </span>
              <div className="flex items-center gap-2 border-l border-slate-700 pl-3">
                <button
                  onClick={handleReset}
                  className="px-3 py-1.5 bg-rose-600/80 hover:bg-rose-600 text-white rounded-md text-xs font-medium transition cursor-pointer"
                >
                  Reset
                </button>
                <button
                  onClick={handleSave}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md text-xs font-medium transition cursor-pointer"
                >
                  Simpan
                </button>
                <button
                  onClick={() => setIsCalibrating(false)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md text-xs font-medium transition cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tombol Kontrol Giroskop */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={toggleGyro}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium shadow-lg backdrop-blur-md border transition-all cursor-pointer ${
            gyroEnabled 
              ? "bg-emerald-600 text-white border-emerald-500" 
              : "bg-slate-900/90 text-slate-200 border-slate-800 hover:bg-slate-800"
          }`}
        >
          {gyroEnabled ? "Giroskop Aktif" : "Giroskop Nonaktif"}
        </button>
      </div>
    </div>
  );
}