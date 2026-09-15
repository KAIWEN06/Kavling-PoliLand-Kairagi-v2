import { useRef } from "react";
import {
  TransformWrapper,
  TransformComponent,
} from "react-zoom-pan-pinch";

import Background from "../../assets/siteplan/background.webp";

import SiteplanSvg from "../../assets/siteplan/LOTS_WITH_ID.svg?react";

import useSiteplan from "../../hooks/useSiteplan";

import PolygonLayer from "./PolygonLayer";

export default function Siteplan() {
  const wrapperRef = useRef(null);

  const {
    lots,
    loading,

    selectedLot,
    hoveredLot,

    selectLot,
    hoverLot,
    clearHover,
  } = useSiteplan();

  if (loading) {
    return (
      <section className="w-full py-16 flex justify-center">
        <div className="text-gray-500">
          Memuat Siteplan...
        </div>
      </section>
    );
  }

  return (
    <section className="w-full bg-gray-100">

      <div className="max-w-7xl mx-auto">

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">

          {/* Header */}

          <div className="border-b px-6 py-4 flex items-center justify-between">

            <div>

              <h2 className="text-2xl font-bold">

                Siteplan Kavling

              </h2>

              <p className="text-sm text-gray-500">

                Klik kavling untuk melihat detail.

              </p>

            </div>

          </div>

          {/* Map */}

          <div className="relative h-[80vh] bg-[#dfe8d5]">

            <TransformWrapper
              ref={wrapperRef}
              minScale={0.7}
              maxScale={8}
              initialScale={1}
              centerOnInit
              wheel={{
                step: 0.12,
              }}
              doubleClick={{
                disabled: false,
              }}
            >

              {({
                zoomIn,
                zoomOut,
                resetTransform,
              }) => (
                <>

                  {/* Zoom Button */}

                  <div className="absolute z-50 top-5 right-5 flex flex-col gap-2">

                    <button
                      onClick={() => zoomIn()}
                      className="w-10 h-10 rounded-lg bg-white shadow hover:bg-gray-100"
                    >
                      +
                    </button>

                    <button
                      onClick={() => zoomOut()}
                      className="w-10 h-10 rounded-lg bg-white shadow hover:bg-gray-100"
                    >
                      −
                    </button>

                    <button
                      onClick={() => resetTransform()}
                      className="w-10 h-10 rounded-lg bg-white shadow hover:bg-gray-100"
                    >
                      ⟳
                    </button>

                  </div>

<TransformComponent>

<div className="relative">

  {/* Background */}
  <img
      src={Background}
    alt="Siteplan"
    className="block max-w-none select-none pointer-events-none"
    draggable={false}
  />

  {/* Layer polygon */}
  <SiteplanSvg
    className="absolute inset-0 w-full h-full"
  />

  {/* Logic polygon */}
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

                </>
              )}

            </TransformWrapper>

          </div>

        </div>

      </div>

    </section>
  );
}