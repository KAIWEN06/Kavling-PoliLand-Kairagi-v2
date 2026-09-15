import { useEffect, useRef, useCallback } from "react";

const SELECTION_LAYER_ID = "selection-layer";
const HOVER_LAYER_ID = "hover-layer";

// Ambang waktu untuk mengenali klik kedua dari gestur DOUBLE-CLICK
// (dipakai fitur zoom di Siteplan: doubleClick={{ disabled: false }}).
// Browser mengirim 2 event "click" sebelum "dblclick" untuk 1 gestur yang
// sama. Tanpa guard ini, double-click untuk zoom di atas kavling yang
// sedang dipilih akan terlihat sebagai SELECT lalu langsung UNSELECT.
const DOUBLE_CLICK_GUARD_MS = 400;

export default function PolygonLayer({
  lots = [],
  selectedLot,
  hoveredLot,
  onSelect,
  onHover,
  onLeave,
}) {
  const svgRootRef = useRef(null);
  const elementsMapRef = useRef(new Map());

  // Ref stabil agar event listener tidak perlu bongkar-pasang tiap render
  const selectedLotRef = useRef(selectedLot);
  selectedLotRef.current = selectedLot;

  const lotsRef = useRef(lots);
  lotsRef.current = lots;

  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const onHoverRef = useRef(onHover);
  onHoverRef.current = onHover;

  const onLeaveRef = useRef(onLeave);
  onLeaveRef.current = onLeave;

  // Menyimpan ID polygon + waktu klik terakhir. Dipakai guard double-click
  // di bawah -- per polygon, bukan lock global, supaya klik cepat pada
  // dua lot yang BERBEDA tidak ikut ter-blok.
  const lastClickRef = useRef({ id: null, time: 0 });

  const getLotId = useCallback(
    (lot) => (lot ? String(lot.polygon_id || lot.id || "") : ""),
    []
  );

  // 1. Pemetaan Elemen DOM Polygon & Event Hover Ringan
  useEffect(() => {
    if (!lots || lots.length === 0) {
      elementsMapRef.current.clear();
      return;
    }

    const map = new Map();

    lots.forEach((lot) => {
      const rawId = lot.polygon_id || lot.id;
      if (!rawId) return;

      const polygonId = String(rawId);
      const el =
        document.querySelector(`#${CSS.escape(String(rawId))}`) ||
        document.getElementById(rawId);

      if (!el) return;

      map.set(polygonId, el);

      if (!svgRootRef.current) {
        svgRootRef.current = el.ownerSVGElement || el.closest("svg");
      }

      // Assignment langsung (bukan addEventListener) supaya rebind tiap
      // render otomatis mengganti handler lama tanpa risiko listener
      // menumpuk di elemen yang sama.
      el.onmouseenter = () => onHoverRef.current?.(lot);
      el.onmouseleave = () => onLeaveRef.current?.();
    });

    elementsMapRef.current = map;

    return () => {
      map.forEach((el) => {
        el.onmouseenter = null;
        el.onmouseleave = null;
      });
    };
  }, [lots]);

  // 2. Single Event Delegation Click Listener
  // Didaftarkan SEKALI di svgRoot (bukan per-polygon), sehingga di seluruh
  // siklus hidup komponen ini HANYA ADA SATU listener click yang pernah
  // aktif, terlepas dari berapa kali `lots` berubah.
  useEffect(() => {
    const handleSvgClick = (e) => {
      const targetEl = e.target;
      const svgRoot = svgRootRef.current || document.querySelector("svg");
      const selectionLayer = svgRoot?.querySelector(`#${SELECTION_LAYER_ID}`);
      const hoverLayer = svgRoot?.querySelector(`#${HOVER_LAYER_ID}`);

      // Abaikan klik pada layer clone visual (selection & hover overlay)
      if (
        (selectionLayer && selectionLayer.contains(targetEl)) ||
        (hoverLayer && hoverLayer.contains(targetEl))
      ) {
        return;
      }

      let clickedPolygonId = null;
      let clickedLotData = null;
      const currentLots = lotsRef.current || [];

      for (const [polygonId, el] of elementsMapRef.current.entries()) {
        if (el === targetEl || el.contains(targetEl)) {
          clickedPolygonId = polygonId;
          clickedLotData = currentLots.find((l) => getLotId(l) === polygonId);
          break;
        }
      }

      // KLIK POLYGON KAVLING
      if (clickedPolygonId && clickedLotData) {
        e.stopPropagation();

        const now = Date.now();
        const isPartOfDoubleClick =
          lastClickRef.current.id === clickedPolygonId &&
          now - lastClickRef.current.time < DOUBLE_CLICK_GUARD_MS;
        lastClickRef.current = { id: clickedPolygonId, time: now };

        if (isPartOfDoubleClick) {
          // Bagian dari gestur double-click (zoom) -> jangan toggle selection
          return;
        }

        const currentSelectedId = getLotId(selectedLotRef.current);

        if (clickedPolygonId === currentSelectedId) {
          // Klik lot yang sama -> UNSELECT
          onSelectRef.current?.(null);
        } else {
          // Klik lot baru -> SELECT
          onSelectRef.current?.(clickedLotData);
        }
        return;
      }

      // KLIK BACKGROUND (Bukan Kavling) -> deselect
      lastClickRef.current = { id: null, time: 0 };
      onSelectRef.current?.(null);
    };

    const svgElement = svgRootRef.current || document.querySelector("svg");
    if (!svgElement) return;

    svgElement.addEventListener("click", handleSvgClick);

    return () => {
      svgElement.removeEventListener("click", handleSvgClick);
    };
  }, [getLotId]);

  // 3. Dynamic Styling Visual dasar (Warna Isian & Stroke Default)
  useEffect(() => {
    elementsMapRef.current.forEach((el, polygonId) => {
      const lot = lots.find((l) => getLotId(l) === polygonId);
      if (!lot) return;

      let fillColor = lot.color;
      if (!fillColor) {
        const status = lot.status?.toLowerCase();
        if (status === "available") fillColor = "#22c55e";
        else if (status === "sold") fillColor = "#ef4444";
        else if (status === "booking") fillColor = "#facc15";
        else fillColor = "#ffffff";
      }

      const isHovered = hoveredLot && getLotId(hoveredLot) === polygonId;

      el.setAttribute("fill", fillColor);
      el.setAttribute("paint-order", "stroke fill");
      el.style.fill = fillColor;
      el.style.setProperty("fill", fillColor, "important");
      el.style.pointerEvents = "all";
      el.style.cursor = "pointer";

      // Gunakan stroke default (tanpa perlu kondisional hover di sini lagi)
      el.setAttribute("stroke", "#B8B8B8");
      el.setAttribute("stroke-width", "1.2");
      el.setAttribute("stroke-linejoin", "round");
      el.setAttribute("stroke-linecap", "round");
      el.setAttribute("vector-effect", "non-scaling-stroke");
      el.style.filter = isHovered ? "brightness(1.05)" : "none";
    });
  }, [lots, hoveredLot, getLotId]);

  // 4. Highlight Hover Layer Overlay (Clone Node)
  useEffect(() => {
    const svgRoot = svgRootRef.current || document.querySelector("svg");
    if (!svgRoot) return;

    let layer = svgRoot.querySelector(`#${HOVER_LAYER_ID}`);
    if (!layer) {
      layer = document.createElementNS("http://www.w3.org/2000/svg", "g");
      layer.setAttribute("id", HOVER_LAYER_ID);
      svgRoot.appendChild(layer);
    }

    // Pastikan hover-layer berada di tumpukan atas
    if (svgRoot.lastElementChild !== layer) {
      svgRoot.appendChild(layer);
    }

    while (layer.firstChild) {
      layer.removeChild(layer.firstChild);
    }

    if (!hoveredLot) return;

    const hoveredId = getLotId(hoveredLot);
    const original = elementsMapRef.current.get(hoveredId);

    if (!original) return;

    const clone = original.cloneNode(true);
    clone.removeAttribute("id");
    clone.setAttribute("fill", "none");
    clone.setAttribute("stroke", "#374151");
    clone.setAttribute("stroke-width", "2.5");
    clone.setAttribute("stroke-linejoin", "round");
    clone.setAttribute("stroke-linecap", "round");
    clone.setAttribute("vector-effect", "non-scaling-stroke");
    clone.setAttribute("pointer-events", "none");
    clone.setAttribute("paint-order", "stroke");
    clone.style.fill = "none";
    clone.style.pointerEvents = "none";

    layer.appendChild(clone);
  }, [hoveredLot, lots, getLotId]);

  // 5. Highlight Selection Layer Overlay (Clone Node)
  useEffect(() => {
    const svgRoot = svgRootRef.current || document.querySelector("svg");
    if (!svgRoot) return;

    let layer = svgRoot.querySelector(`#${SELECTION_LAYER_ID}`);
    if (!layer) {
      layer = document.createElementNS("http://www.w3.org/2000/svg", "g");
      layer.setAttribute("id", SELECTION_LAYER_ID);
      svgRoot.appendChild(layer);
    }

    // Pastikan selection-layer selalu berada di paling atas (di atas hover-layer)
    if (svgRoot.lastElementChild !== layer) {
      svgRoot.appendChild(layer);
    }

    while (layer.firstChild) {
      layer.removeChild(layer.firstChild);
    }

    if (!selectedLot) return;

    const selectedId = getLotId(selectedLot);
    const original = elementsMapRef.current.get(selectedId);

    if (!original) return;

    const clone = original.cloneNode(true);
    clone.removeAttribute("id");
    clone.setAttribute("fill", "none");
    clone.setAttribute("stroke", "#2563EB");
    clone.setAttribute("stroke-width", "3");
    clone.setAttribute("stroke-linejoin", "round");
    clone.setAttribute("stroke-linecap", "round");
    clone.setAttribute("vector-effect", "non-scaling-stroke");
    clone.setAttribute("pointer-events", "none");
    clone.setAttribute("paint-order", "stroke");
    clone.style.fill = "none";
    clone.style.pointerEvents = "none";
    clone.style.filter = "drop-shadow(0 0 6px rgba(37,99,235,.5))";

    layer.appendChild(clone);
  }, [selectedLot, lots, getLotId]);

  return null;
}