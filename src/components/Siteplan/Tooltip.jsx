import { useEffect, useState } from "react";

export default function Tooltip({ hoveredLot, position }) {
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!position) return;

    const padding = 15;
    const tooltipWidth = 220;
    const tooltipHeight = 140;

    let x = position.x + padding;
    let y = position.y + padding;

    if (x + tooltipWidth > window.innerWidth) {
      x = position.x - tooltipWidth - padding;
    }

    if (y + tooltipHeight > window.innerHeight) {
      y = position.y - tooltipHeight - padding;
    }

    setCoords({ x, y });
  }, [position]);

  if (!hoveredLot) return null;

  const formatPrice = (price) => {
    if (!price) return "-";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);
  };

const getStatusBadge = (status) => {
  const normalizedStatus = status?.toLowerCase();

  switch (normalizedStatus) {
    case "tersedia":
    case "available":
      return <span className="text-green-600 font-semibold">Tersedia</span>;
    case "booking":
    case "dibooking":
    case "dipesan":
      return <span className="text-yellow-600 font-semibold">Dipesan</span>;
    case "terjual":
    case "sold":
      return <span className="text-red-600 font-semibold">Terjual</span>;
    default:
      return <span className="text-gray-600 font-semibold">{status || "-"}</span>;
  }
};
  return (
    <div
      className="fixed z-50 pointer-events-none transition-opacity duration-150 ease-out bg-white/95 backdrop-blur-md shadow-xl border border-gray-100 rounded-xl p-3.5 w-56 text-xs text-gray-700"
      style={{
        left: `${coords.x}px`,
        top: `${coords.y}px`,
      }}
    >
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
        <span className="font-bold text-sm text-gray-900">
          {hoveredLot.lot_number || hoveredLot.polygon_id}
        </span>
        <span className="px-2 py-0.5 rounded-full text-[10px] bg-gray-100 font-medium">
          Blok {hoveredLot.block_id || "-"}
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between">
          <span className="text-gray-500">Luas:</span>
          <span className="font-medium text-gray-900">
            {hoveredLot.area ? `${hoveredLot.area} m²` : "-"}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-gray-500">Status:</span>
          <div>{getStatusBadge(hoveredLot.status)}</div>
        </div>

        <div className="pt-1.5 mt-1.5 border-t border-gray-100 space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-500">Promo:</span>
            <span className="font-bold text-red-600">
              {formatPrice(hoveredLot.promo_price || hoveredLot.cash_price)}
            </span>
          </div>
          {hoveredLot.promo_price && hoveredLot.cash_price && (
            <div className="flex justify-between text-[10px]">
              <span className="text-gray-400">Cash Normal:</span>
              <span className="text-gray-500 line-through">
                {formatPrice(hoveredLot.cash_price)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}