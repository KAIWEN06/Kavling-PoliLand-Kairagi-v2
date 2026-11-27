import { useRef, useState, useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Info } from "lucide-react";
import {
  TransformWrapper,
  TransformComponent,
} from "react-zoom-pan-pinch";

import Background from "../../assets/siteplan/background.webp";
import SiteplanSvg from "../../assets/siteplan/LOTS_WITH_ID.svg?react";
import useSiteplan from "../../hooks/useSiteplan";

import PolygonLayer from "../../components/Siteplan/PolygonLayer";
import Tooltip from "../../components/Siteplan/Tooltip";
import DetailPanel from "../../components/Siteplan/DetailPanel";
import SearchBox from "../../components/Siteplan/SearchBox";
import ZoomControl from "../../components/Siteplan/ZoomControl";
import MiniMap from "../../components/Siteplan/MiniMap";

export default function Siteplan() {
  const transformRef = useRef(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [minScale] = useState(0.6);
  const [maxScale] = useState(8);
  
  // State toggle Legend khusus layar kecil (HP)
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

  // Link yang dibagikan (?kavling=<id>) langsung membuka kavlingnya, sekali per link.
  const [searchParams] = useSearchParams();
  const sharedLotId = searchParams.get("kavling");
  const openedSharedLot = useRef(null);

  useEffect(() => {
    if (loading || !sharedLotId || openedSharedLot.current === sharedLotId) return;
    const lot = lots.find((item) => String(item.id) === sharedLotId);
    if (!lot) return;
    openedSharedLot.current = sharedLotId;
    selectLot(lot);
  }, [loading, lots, sharedLotId, selectLot]);

  const handleMouseMove = useCallback((e) => {
    setMousePosition({ x: e.clientX, y: e.clientY });
  }, []);

  const handleZoomIn = useCallback(() => {
    if (transformRef.current) {
      transformRef.current.zoomIn(0.2, 200);
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    if (transformRef.current) {
      transformRef.current.zoomOut(0.2, 200);
    }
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
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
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
      if (!coords || typeof coords.x !== "number" || typeof coords.y !== "number") {
        return;
      }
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

  if (loading) {
    return (
      <section className="w-full h-screen flex justify-center items-center bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <div className="text-gray-500 font-medium text-sm">
            Memuat Peta Siteplan...
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full h-screen h-dvh bg-gray-50 dark:bg-gray-950 pt-20 sm:pt-28 pb-4 sm:pb-6 px-2 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto h-full flex flex-col gap-3 sm:gap-4">
        
        {/* Top Control Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 bg-white dark:bg-gray-900 p-3.5 sm:p-5 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 shrink-0">
          <div>
            <h2 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">
              Siteplan Interaktif Kavling
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 hidden sm:block">
              Geser peta, putar orientasi, atau cari nomor lot untuk melihat detail unit.
            </p>
          </div>
          <div className="w-full md:w-auto">
            <SearchBox lots={lots} onSelectLot={selectLot} />
          </div>
        </div>

        {/* Main Map Container */}
        <div 
          className="relative w-full flex-1 min-h-0 bg-[#dfe8d5] dark:bg-gray-900 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-800 select-none touch-none"
          onMouseMove={handleMouseMove}
        >
          {/* Tombol Toggle Legend Khusus Mobile */}
          <button
            onClick={() => setShowLegendMobile(!showLegendMobile)}
            className="md:hidden absolute top-3 left-3 z-40 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-md border border-gray-200 dark:border-gray-800 text-xs font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-1.5 active:scale-95 transition"
          >
            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Keterangan Peta</span>
          </button>

          {/* Panel Keterangan Warna Peta */}
          <div
            className={`absolute top-12 left-3 md:top-6 md:left-6 z-40 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-white/30 dark:border-gray-800 transition-all duration-200 ${
              showLegendMobile ? "block" : "hidden md:block"
            }`}
          >
            <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
              Keterangan Peta
            </h4>
            
            <div className="space-y-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm border border-emerald-600/30"></span>
                <span>Tersedia</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-400 shadow-sm border border-amber-500/30"></span>
                <span>Dipesan</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500 shadow-sm border border-rose-600/30"></span>
                <span>Terjual</span>
              </div>

              <div className="my-2 border-t border-gray-200 dark:border-gray-800"></div>

              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3 rounded bg-[#2b2b2b] shadow-sm border border-gray-600"></span>
                <span>Jalan Utama</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3 rounded bg-sky-500 shadow-sm border border-sky-600/30"></span>
                <span>Sungai / Drainase</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3 rounded bg-green-700 shadow-sm border border-green-800/30"></span>
                <span>RTH (Taman)</span>
              </div>
            </div>
          </div>

          <TransformWrapper
            ref={transformRef}
            minScale={minScale}
            maxScale={maxScale}
            initialScale={1}
            centerOnInit={false}
            limitToBounds={false}
            panning={{ disabled: false, velocityDisabled: true, lockAxis: false }}
            wheel={{ step: 0.1, smoothStep: 0.005 }}
            pinch={{ disabled: false }}
            doubleClick={{ disabled: false, step: 0.7, mode: "zoomIn" }}
            onTransformed={(ref, state) => {
              setScale(state.scale);
            }}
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

                    <SiteplanSvg
                      className="absolute inset-0 w-full h-full z-10 pointer-events-none"
                    />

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

                {/* Kompas Interaktif */}
                <div className="absolute top-3 right-3 sm:top-6 sm:right-6 z-40 flex flex-col gap-2">
                  <div 
                    onClick={handleRotate}
                    title="Klik untuk memutar peta / Reset Utara"
                    className="w-10 h-10 sm:w-12 sm:h-12 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md rounded-xl sm:rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition group"
                  >
                    <div 
                      className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center transition-transform duration-300"
                      style={{ transform: `rotate(-${rotation}deg)` }}
                    >
                      <span className="text-[10px] sm:text-[11px] font-extrabold text-red-600 leading-none">N</span>
                      <div className="absolute w-1 h-2.5 sm:h-3 bg-red-600 rounded-full -top-0.5"></div>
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

        {/* Render DetailPanel HANYA JIKA selectedLot bernilai valid / ada data */}
        {selectedLot && (
          <DetailPanel selectedLot={selectedLot} onClose={() => selectLot(null)} />
        )}

      </div>
    </section>
  );
}