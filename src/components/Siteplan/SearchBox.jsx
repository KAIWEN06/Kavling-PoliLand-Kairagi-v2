import { useState, useEffect, useRef, useMemo, useCallback, useId } from "react";

export default function SearchBox({ lots = [], onSelectLot }) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const wrapperRef = useRef(null);
  
  const inputId = useId();

  // Memfilter lot secara aman dengan mengonversi nilai ke String terlebih dahulu
  const filteredLots = useMemo(() => {
    if (!query.trim()) return [];
    const searchTerm = query.toLowerCase().trim();

    return lots
      .filter((lot) => {
        if (!lot) return false;

        const lotNumber = lot.lot_number ? String(lot.lot_number).toLowerCase() : "";
        const polygonId = lot.polygon_id ? String(lot.polygon_id).toLowerCase() : "";
        const blockId =
          lot.block_id !== null && lot.block_id !== undefined
            ? String(lot.block_id).toLowerCase()
            : "";

        return (
          lotNumber.includes(searchTerm) ||
          polygonId.includes(searchTerm) ||
          blockId.includes(searchTerm)
        );
      })
      .slice(0, 6);
  }, [lots, query]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = useCallback(
    (lot) => {
      if (!lot) return;
      onSelectLot(lot);
      setQuery(lot.lot_number || lot.polygon_id || "");
      setIsOpen(false);
      setSelectedIndex(-1);
    },
    [onSelectLot]
  );

  const handleKeyDown = (e) => {
    if (!isOpen || filteredLots.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev < filteredLots.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredLots.length - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < filteredLots.length) {
        handleSelect(filteredLots[selectedIndex]);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "available":
        return <span className="text-green-600 font-medium">Tersedia</span>;
      case "booking":
        return <span className="text-yellow-600 font-medium">Booking</span>;
      case "sold":
        return <span className="text-red-600 font-medium">Sold</span>;
      default:
        return <span className="text-gray-500">{status || "-"}</span>;
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full max-w-sm">
      <div className="relative flex items-center">
        <span className="absolute left-3.5 z-10 pointer-events-none text-[#5f5f66]">
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </span>
        <input
          id={inputId}
          name="siteplanSearch"
          type="text"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => {
            if (query.trim()) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Cari contoh: 001"
          aria-label="Cari nomor kavling"
          className="w-full min-h-[44px] pl-10 pr-11 py-2.5 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg text-base text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#cba044] transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setIsOpen(false);
              setSelectedIndex(-1);
            }}
            aria-label="Hapus pencarian"
            className="absolute right-0 w-11 h-11 flex items-center justify-center text-[#5f5f66] hover:text-gray-600 dark:hover:text-gray-200"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {isOpen && filteredLots.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-100 dark:border-gray-800 rounded-xl shadow-2xl overflow-hidden z-50">
          <ul className="divide-y divide-gray-100 dark:divide-gray-800 max-h-60 overflow-y-auto">
            {filteredLots.map((lot, index) => (
              <li key={lot.id || lot.polygon_id || `lot-${index}`}>
                <button
                  type="button"
                  onClick={() => handleSelect(lot)}
                  className={`w-full px-4 py-2.5 text-left flex items-center justify-between text-xs transition-colors ${
                    selectedIndex === index
                      ? "bg-[#e8eee4] dark:bg-blue-900/30 text-[#355a2c] dark:text-[#355a2c]"
                      : "hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-700 dark:text-gray-200"
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-gray-900 dark:text-white">
                      {lot.lot_number || lot.polygon_id}
                    </div>
                    <div className="text-[11px] text-gray-500">
                      Blok {lot.block_id ?? "-"} • {lot.area ? `${lot.area} m²` : "-"}
                    </div>
                  </div>
                  <div>{getStatusBadge(lot.status)}</div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}