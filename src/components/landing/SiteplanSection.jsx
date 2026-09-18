import React, { useRef, useState, useCallback } from 'react';
import { Building2, Plane, GraduationCap, ShoppingBag, MapPin, Info, ArrowRight } from 'lucide-react';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

// Sesuaikan path import asset berikut dengan struktur proyek Anda
import Background from "../../assets/siteplan/background.webp";
import SiteplanSvg from "../../assets/siteplan/LOTS_WITH_ID.svg?react";
import useSiteplan from "../../hooks/useSiteplan";

import PolygonLayer from "../../components/Siteplan/PolygonLayer";
import Tooltip from "../../components/Siteplan/Tooltip";
import DetailPanel from "../../components/Siteplan/DetailPanel";
import ZoomControl from "../../components/Siteplan/ZoomControl";
import MiniMap from "../../components/Siteplan/MiniMap";

export default function SiteplanSection() {
  const transformRef = useRef(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [minScale] = useState(0.6);
  const [maxScale] = useState(8);
  const [showLegendMobile, setShowLegendMobile] = useState(false);

  const {
    lots,
    loading,
    selectedLot,
    hoveredLot,
    selectLot,
    hoverLot,
    clearHover,
  } = useSiteplan();

  const handleMouseMove = useCallback((e) => {
    setMousePosition({ x: e.clientX, y: e.clientY });
  }, []);

  const handleZoomIn = useCallback(() => {
    if (transformRef.current) transformRef.current.zoomIn(0.2, 200);
  }, []);

  const handleZoomOut = useCallback(() => {
    if (transformRef.current) transformRef.current.zoomOut(0.2, 200);
  }, []);

  const handleReset = useCallback(() => {
    if (transformRef.current) {
      setRotation(0);
      transformRef.current.resetTransform(200);
    }
  }, []);

  const handleFitScreen = useCallback(() => {
    if (transformRef.current) {
      transformRef.current.centerView(1, 200);
    }
  }, []);

  const handleRotate = useCallback(() => {
    if (transformRef.current) {
      setRotation((prev) => (prev + 90) % 360);
    }
  }, []);

  const handleFullscreen = useCallback(() => {
    const element = document.getElementById("siteplan-interactive-container");
    if (!document.fullscreenElement && element) {
      element.requestFullscreen().catch((err) => {
        console.error("Error attempting to enable fullscreen:", err);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }, []);

  const handleMiniMapClick = useCallback(
    (coords) => {
      if (!coords || typeof coords.x !== "number" || typeof coords.y !== "number") return;
      if (transformRef.current) {
        transformRef.current.setTransform(
          window.innerWidth / 2 - coords.x * scale,
          window.innerHeight / 2 - coords.y * scale,
          scale,
          200,
          "easeOut"
        );
      }
    },
    [scale]
  );

  const nearbyPlaces = [
    { icon: <GraduationCap className="w-4 h-4 text-blue-600" />, name: 'Politeknik Negeri Manado (Polimdo)', time: '± 5 menit' },
    { icon: <Plane className="w-4 h-4 text-blue-600" />, name: 'Bandara Sam Ratulangi', time: '± 15 menit' },
    { icon: <Building2 className="w-4 h-4 text-blue-600" />, name: 'Jl. Politeknik Permai & Akses Utama', time: '± 3 menit' },
    { icon: <ShoppingBag className="w-4 h-4 text-blue-600" />, name: 'Pusat Perbelanjaan & Minimarket Lokal', time: '± 5 menit' },
    { icon: <MapPin className="w-4 h-4 text-blue-600" />, name: 'Pusat Kota Manado', time: '± 20 menit' },
  ];

  return (
    <section id="siteplan" className="py-16 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left: Lokasi Info & Google Maps Satelit Interaktif */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Lokasi</h2>
              <p className="text-xs text-slate-500 mt-1">Kairagi Dua, Kecamatan Mapanget, Kota Manado, Sulawesi Utara</p>
            </div>

            {/* Google Maps Embed dengan Koordinat Baru Sesuai Tautan */}
            <div className="w-full h-64 bg-slate-200 rounded-xl overflow-hidden border border-slate-300 relative shadow-sm">
              <iframe
                title="Peta Satelit Kavling Poliland Kairagi"
                src="https://maps.google.com/maps?q=1.5107731,124.8848806&t=k&z=17&output=embed"
                className="w-full h-full border-0"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute bottom-2 right-2 z-10">
                <a 
                  href="https://www.google.com/maps/place/Kavling+Poliland+Kairagi/@1.5108754,124.884911,356m/data=!3m1!1e3!4m14!1m7!3m6!1s0x3287a17f6f7d8a4b:0x38b06b5f538ada2e!2sKavling+Poliland+Kairagi!8m2!3d1.5107731!4d124.8848806!16s%2Fg%2F11yt3vvqs4!3m5!1s0x3287a17f6f7d8a4b:0x38b06b5f538ada2e!8m2!3d1.5107731!4d124.8848806!16s%2Fg%2F11yt3vvqs4?entry=ttu" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-white/95 hover:bg-white text-slate-800 text-[10px] font-semibold px-3 py-1.5 rounded-lg shadow backdrop-blur transition border border-slate-200 flex items-center gap-1"
                >
                  <MapPin className="w-3 h-3 text-red-500" /> Buka Google Maps
                </a>
              </div>
            </div>

            {/* Nearby Access List */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 divide-y divide-slate-100">
              {nearbyPlaces.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 text-xs">
                  <div className="flex items-center gap-2.5">
                    {item.icon}
                    <span className="font-semibold text-slate-800">{item.name}</span>
                  </div>
                  <span className="text-slate-400 font-medium">{item.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Siteplan Interaktif */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Siteplan Interaktif</h2>
              
              <a 
                href="/siteplan" 
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3.5 py-2 rounded-xl transition-colors shadow-sm"
              >
                <span>Lihat Selengkapnya</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
            
            <div 
              id="siteplan-interactive-container"
              className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 relative min-h-[460px] flex flex-col justify-between"
            >
              {loading ? (
                <div className="w-full h-[400px] flex justify-center items-center bg-gray-50 rounded-xl">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-gray-500 text-xs font-medium">Memuat Peta Siteplan...</span>
                  </div>
                </div>
              ) : (
                <div 
                  className="relative w-full h-[420px] bg-[#dfe8d5] rounded-xl shadow-inner overflow-hidden border border-slate-200 select-none touch-none"
                  onMouseMove={handleMouseMove}
                >
                  <button
                    onClick={() => setShowLegendMobile(!showLegendMobile)}
                    className="md:hidden absolute top-3 left-3 z-40 bg-white/90 backdrop-blur-md px-2.5 py-1.5 rounded-lg shadow-md border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
                  >
                    <Info className="w-4 h-4 text-blue-600" />
                    <span>Keterangan</span>
                  </button>

                  <div
                    className={`absolute top-12 left-3 md:top-4 md:left-4 z-40 bg-white/95 backdrop-blur-md p-3 rounded-xl shadow-lg border border-slate-200 transition-all duration-200 ${
                      showLegendMobile ? "block" : "hidden md:block"
                    }`}
                  >
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Keterangan Peta
                    </h4>
                    <div className="space-y-1 text-[11px] font-semibold text-slate-700">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                        <span>Tersedia</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                        <span>Dipesan</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                        <span>Terjual</span>
                      </div>
                    </div>
                  </div>

                  <TransformWrapper
                    ref={transformRef}
                    minScale={minScale}
                    maxScale={maxScale}
                    initialScale={1}
                    centerOnInit={true}
                    limitToBounds={false}
                    panning={{ disabled: false, velocityDisabled: true, lockAxis: false }}
                    wheel={{ step: 0.1, smoothStep: 0.005 }}
                    pinch={{ disabled: false }}
                    doubleClick={{ disabled: false, step: 0.7, mode: "zoomIn" }}
                    onTransformed={(ref, state) => setScale(state.scale)}
                  >
                    {() => (
                      <>
                        <TransformComponent
                          wrapperClassName="w-full h-full !w-full !h-full cursor-grab active:cursor-grabbing"
                          contentClassName="w-full h-full"
                        >
                          <div
                            className="relative shrink-0 transition-transform duration-300 ease-out"
                            style={{
                              width: "1252px",
                              height: "1257px",
                              minWidth: "1252px",
                              minHeight: "1257px",
                              transform: `rotate(${rotation}deg)`,
                            }}
                          >
                            <img
                              src={Background}
                              alt="Siteplan Map"
                              className="absolute inset-0 block w-full h-full max-w-none max-h-none select-none pointer-events-none object-cover"
                              draggable={false}
                            />
                            <SiteplanSvg className="absolute inset-0 w-full h-full z-10 pointer-events-none" />
                            <PolygonLayer
                              lots={lots}
                              selectedLot={selectedLot}
                              hoveredLot={hoveredLot}
                              onSelect={selectLot}
                              onHover={hoverLot}
                              onLeave={clearHover}
                            />
                          </div>
                        </TransformComponent>

                        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-40">
                          <div 
                            onClick={handleRotate}
                            title="Putar Peta"
                            className="w-9 h-9 bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-slate-200 flex items-center justify-center cursor-pointer hover:bg-slate-50 transition"
                          >
                            <div 
                              className="w-5 h-5 flex items-center justify-center transition-transform duration-300"
                              style={{ transform: `rotate(-${rotation}deg)` }}
                            >
                              <span className="text-[10px] font-extrabold text-red-600 leading-none">N</span>
                            </div>
                          </div>
                        </div>

                        <ZoomControl
                          onZoomIn={handleZoomIn}
                          onZoomOut={handleZoomOut}
                          onReset={handleReset}
                          onFitScreen={handleFitScreen}
                          onFullscreen={handleFullscreen}
                          isMaxScale={scale >= maxScale}
                          isMinScale={scale <= minScale}
                        />

                        <MiniMap
                          lots={lots}
                          selectedLot={selectedLot}
                          rotation={rotation}
                          onMapClick={handleMiniMapClick}
                        />
                      </>
                    )}
                  </TransformWrapper>

                  <Tooltip hoveredLot={hoveredLot} position={mousePosition} />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 mt-2 border-t border-slate-100">
                <div className="flex items-center gap-4 text-xs font-medium text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                    <span>Tersedia</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
                    <span>Booking</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                    <span>Terjual</span>
                  </div>
                </div>

                <span className="text-[11px] text-slate-400">
                  Klik langsung pada nomor kavling di peta untuk melihat detail informasi unit.
                </span>
              </div>

            </div>
          </div>

        </div>

      </div>

      {selectedLot && (
        <DetailPanel selectedLot={selectedLot} onClose={() => selectLot(null)} />
      )}
    </section>
  );
}