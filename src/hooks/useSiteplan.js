import { useEffect, useMemo, useState, useCallback } from "react";
import { getLots } from "../services/siteplanService";

export default function useSiteplan() {
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedLot, setSelectedLot] = useState(null);
  const [hoveredLot, setHoveredLot] = useState(null);

  const [search, setSearch] = useState("");
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    loadLots();
  }, []);

  async function loadLots() {
    try {
      setLoading(true);
      const data = await getLots();
      setLots(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // Gunakan useCallback agar tidak memicu re-render props di komponen anak
  const selectLot = useCallback((lot) => {
    setSelectedLot(lot);
  }, []);

  const hoverLot = useCallback((lot) => {
    setHoveredLot(lot);
  }, []);

  const clearHover = useCallback(() => {
    setHoveredLot(null);
  }, []);

  const zoomIn = useCallback(() => {
    setZoom((z) => Math.min(z + 0.2, 5));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((z) => Math.max(z - 0.2, 0.5));
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  const move = useCallback((dx, dy) => {
    setPosition((prev) => ({
      x: prev.x + dx,
      y: prev.y + dy,
    }));
  }, []);

  const filteredLots = useMemo(() => {
    if (!search) return lots;
    return lots.filter((lot) =>
      lot.lot_number?.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, lots]);

  return {
    loading,
    lots,
    filteredLots,
    selectedLot,
    hoveredLot,
    search,
    zoom,
    position,
    setSearch,
    selectLot,
    hoverLot,
    clearHover,
    zoomIn,
    zoomOut,
    resetZoom,
    move,
    reload: loadLots,
  };
}