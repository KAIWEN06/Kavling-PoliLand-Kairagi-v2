import { useCallback } from "react";
import Background from "../../assets/siteplan/background.webp";
import SiteplanSvg from "../../assets/siteplan/LOTS_WITH_ID.svg?react";

export default function MiniMap({
  lots = [],
  selectedLot,
  rotation = 0,
  onMapClick,
}) {
  const MAP_SIZE = 1400;
  const center = MAP_SIZE / 2; // 700

  // Buat mapping status lot untuk pewarnaan SVG
  const lotStatusMap = lots.reduce((acc, lot) => {
    const key = lot.polygon_id || lot.lot_number || lot.id;
    if (key) {
      acc[key] = lot.status?.toLowerCase();
    }
    return acc;
  }, {});

  // Cari lot yang sedang aktif di-select untuk membuat kotak penanda
  const activeLot = lots.find((lot) => {
    const selectedId = selectedLot?.polygon_id || selectedLot?.lot_number || selectedLot?.id;
    const lotId = lot.polygon_id || lot.lot_number || lot.id;
    return selectedId && selectedId === lotId;
  });

  const handleSvgClick = useCallback(
    (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = ((e.clientX - rect.left) / rect.width) * MAP_SIZE;
      const clickY = ((e.clientY - rect.top) / rect.height) * MAP_SIZE;
      if (onMapClick) {
        onMapClick({ x: clickX, y: clickY });
      }
    },
    [onMapClick]
  );

  return (
    <div className="absolute z-40 bottom-6 left-6 w-[210px] h-[210px] bg-white/90 dark:bg-gray-900/90 backdrop-blur-md p-2 rounded-2xl shadow-2xl border border-white/20 dark:border-gray-800 overflow-hidden hidden sm:block select-none">
      <div className="w-full h-full relative rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-950 border border-gray-200 dark:border-gray-800">
        <svg
          viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
          className="w-full h-full cursor-pointer"
          onClick={handleSvgClick}
        >
          {/* Inject warna dinamis ke elemen SVG sesuai status */}
          <style>
            {`
              .minimap-svg path, .minimap-svg polygon, .minimap-svg rect {
                transition: fill 0.2s ease, stroke 0.2s ease;
                opacity: 0.85;
              }
              ${Object.entries(lotStatusMap)
                .map(([id, status]) => {
                  let fillColor = "#22c55e"; // available
                  if (status === "sold") fillColor = "#ef4444"; // sold
                  if (status === "booking") fillColor = "#facc15"; // booking

                  return `
                    .minimap-svg #${id} {
                      fill: ${fillColor} !important;
                    }
                  `;
                })
                .join("\n")}
            `}
          </style>

          {/* Grup SVG utama yang berputar sesuai rotasi peta */}
          <g
            transform={`rotate(${rotation} ${center} ${center})`}
            style={{ transition: "transform 0.3s ease-out" }}
          >
            {/* Background Gambar Minimap */}
            <image
              href={Background}
              width={MAP_SIZE}
              height={MAP_SIZE}
              preserveAspectRatio="xMidYMid slice"
            />

            {/* Render SVG Siteplan */}
            <g className="minimap-svg">
              <SiteplanSvg width={MAP_SIZE} height={MAP_SIZE} />
            </g>

            {/* Kotak Penanda (Highlight Box) Lot yang Sedang Selected */}
            {activeLot && (
              <g className="pointer-events-none">
                {/* Outter Ring Glowing */}
                <rect
                  x={(activeLot.x || activeLot.minX || 0) - 10}
                  y={(activeLot.y || activeLot.minY || 0) - 10}
                  width={(activeLot.width || 60) + 20}
                  height={(activeLot.height || 60) + 20}
                  fill="rgba(59, 130, 246, 0.2)"
                  stroke="#3b82f6"
                  strokeWidth="5"
                  rx="8"
                  className="animate-pulse"
                />
                {/* Inner Border Focus */}
                <rect
                  x={(activeLot.x || activeLot.minX || 0) - 2}
                  y={(activeLot.y || activeLot.minY || 0) - 2}
                  width={(activeLot.width || 60) + 4}
                  height={(activeLot.height || 60) + 4}
                  fill="none"
                  stroke="#1d4ed8"
                  strokeWidth="4"
                  rx="4"
                />
              </g>
            )}
          </g>
        </svg>

        {/* Label Minimap Simple */}
        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm text-white text-[10px] px-2 py-0.5 rounded font-medium pointer-events-none shadow">
          Minimap
        </div>
      </div>
    </div>
  );
}