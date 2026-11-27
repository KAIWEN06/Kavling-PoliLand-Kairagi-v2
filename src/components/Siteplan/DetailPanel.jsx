import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../config/supabase";

export default function DetailPanel({ selectedLot, onClose }) {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);
  const [activeTab, setActiveTab] = useState("cash");
  const [installments, setInstallments] = useState([]);
  const [loadingInstallments, setLoadingInstallments] = useState(false);
  
  const [displayLot, setDisplayLot] = useState(null);

  useEffect(() => {
    if (selectedLot) {
      setDisplayLot(selectedLot);
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
      fetchInstallments();
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => {
        setDisplayLot(null);
        setInstallments([]);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [selectedLot]);

  const fetchInstallments = async () => {
    setLoadingInstallments(true);
    try {
      const { data, error } = await supabase
        .from("payment_plans")
        .select("id, plan_name, months, margin_percent")
        .order("months", { ascending: true });

      if (error) {
        console.error("Gagal mengambil skema cicilan:", error);
      } else {
        setInstallments((data || []).filter((plan) => plan.months > 0));
      }
    } catch (err) {
      console.error("Error fetching installments:", err);
    } finally {
      setLoadingInstallments(false);
    }
  };

  if (!displayLot) return null;

  // Harga yang berlaku: promo bila ada dan lebih murah, selain itu harga tunai.
  const promoPrice = Number(displayLot.promo_price || 0);
  const cashPrice = Number(displayLot.cash_price || 0);
  const effectivePrice =
    promoPrice > 0 && (!cashPrice || promoPrice < cashPrice) ? promoPrice : cashPrice;

  // Rumus harus sama dengan aplikasi mobile (estimateInstallment), tanpa uang muka.
  const monthlyEstimate = ({ months, margin_percent }) => {
    const margin = Math.round(
      (effectivePrice * Math.max(0, Number(margin_percent) || 0)) / 100
    );
    return Math.floor((effectivePrice + margin) / months);
  };

  // Pastikan identifier konsisten mengambil lot_number atau polygon_id
  const lotIdentifier = displayLot.lot_number || displayLot.polygon_id;

  const formatPrice = (price) => {
    if (!price && price !== 0) return "-";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getStatusBadge = (status) => {
    const normalizedStatus = status?.toLowerCase();

    switch (normalizedStatus) {
      case "tersedia":
      case "available":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
            TERSEDIA
          </span>
        );
      case "booking":
      case "dibooking":
      case "dipesan":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700 border border-yellow-200">
            DIPESAN
          </span>
        );
      case "terjual":
      case "sold":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
            TERJUAL
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">
            {status || "-"}
          </span>
        );
    }
  };

  return (
    <div 
      onClick={onClose}
      className={`fixed inset-0 z-[1100] overflow-hidden bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
        isVisible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-screen max-w-md bg-white shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col ${
            isVisible ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div>
              <span className="text-xs font-semibold text-[#355a2c] uppercase tracking-wider">
                Detail Kavling
              </span>
              <h3 className="text-xl font-bold text-gray-900">
                {lotIdentifier}
              </h3>
            </div>
            <button
              onClick={onClose}
              aria-label="Tutup panel"
              className="w-11 h-11 shrink-0 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">

            {/* 360° Media Preview Container */}
            <div className="relative w-full h-56 bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-lg flex flex-col items-center justify-center p-4 text-center group">
              {displayLot.panorama_url ? (
                <>
                  {/* Background Blur Overlay Preview */}
                  <img
                    src={displayLot.panorama_url}
                    alt="Preview 360"
                    className="absolute inset-0 w-full h-full object-cover opacity-35 blur-[2px] scale-105 group-hover:scale-110 transition-transform duration-700"
                  />
                  
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center mb-2 shadow-inner group-hover:bg-white/20 transition-all">
                      <span className="text-lg font-bold">360°</span>
                    </div>

                    <button
                      onClick={() => navigate(`/lot/${lotIdentifier}/360`)}
                      className="px-5 py-2.5 bg-[#355a2c] hover:bg-[#2b4824] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2 active:scale-95"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      Lihat Lingkungan 360°
                    </button>
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 gap-2 bg-slate-900/50">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 font-bold text-xs">
                    360°
                  </div>
                  <span className="text-xs font-medium text-gray-300">
                    Foto 360° belum tersedia
                  </span>
                </div>
              )}
            </div>

            {/* Status & Block Row */}
            <div className="flex items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-100">
              <div>
                <span className="text-xs text-gray-500 block mb-1">Blok / Area</span>
                <span className="font-bold text-gray-800 text-base">
                  {displayLot.blocks?.name || "-"}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 block mb-1">Status Unit</span>
                <div>{getStatusBadge(displayLot.status)}</div>
              </div>
            </div>

            {/* Specifications */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                Spesifikasi Kavling
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                  <span className="text-xs text-[#5f5f66] block">Luas Tanah</span>
                  <span className="font-bold text-gray-800 text-sm">
                    {displayLot.area ? `${displayLot.area} m²` : "-"}
                  </span>
                </div>
                <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                  <span className="text-xs text-[#5f5f66] block">Dimensi</span>
                  <span className="font-bold text-gray-800 text-sm">
                    {displayLot.dimension || "-"}
                  </span>
                </div>
              </div>
            </div>

            {/* Skenario Pembayaran */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                Skenario Pembayaran
              </h4>

              {/* Tab Navigation */}
              <div className="flex bg-gray-100 p-1 rounded-xl mb-3">
                <button
                  onClick={() => setActiveTab("cash")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    activeTab === "cash"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  Pembayaran Cash
                </button>
                <button
                  onClick={() => setActiveTab("installment")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    activeTab === "installment"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  Simulasi Cicilan
                </button>
              </div>

              {/* Tab Content: Cash */}
              {activeTab === "cash" && (
                <div className="bg-[#e8eee4] p-4 rounded-xl border border-[#cfddc8] space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-gray-600">
                      Harga Cash Promo
                    </span>
                    <span className="font-bold text-lg text-red-600">
                      {formatPrice(displayLot.promo_price || displayLot.cash_price)}
                    </span>
                  </div>

                  {displayLot.promo_price && displayLot.cash_price && (
                    <div className="flex justify-between items-center text-xs border-t border-[#cfddc8] pt-2">
                      <span className="text-gray-500">Harga Cash Normal</span>
                      <span className="text-[#5f5f66] line-through">
                        {formatPrice(displayLot.cash_price)}
                      </span>
                    </div>
                  )}

                  <div className="text-[11px] text-[#355a2c] bg-[#e8eee4] p-2.5 rounded-lg leading-relaxed">
                    Pembayaran cash keras berlaku untuk lunas seketika atau sesuai kesepakatan akad jual beli.
                  </div>
                </div>
              )}

              {/* Tab Content: Cicilan */}
              {activeTab === "installment" && (
                <div className="space-y-3">
                  {loadingInstallments ? (
                    <div className="p-4 text-center text-xs text-gray-500 bg-gray-50 rounded-xl border border-gray-100">
                      Memuat skema cicilan...
                    </div>
                  ) : installments.length > 0 && effectivePrice > 0 ? (
                    <div className="overflow-hidden border border-gray-200 rounded-xl shadow-sm">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200 text-gray-600">
                            <th className="p-3 font-semibold">Paket / Tenor</th>
                            <th className="p-3 font-semibold text-right">
                              Angsuran / Bulan
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-gray-700">
                          {installments.map((plan) => (
                            <tr key={plan.id} className="hover:bg-gray-50/80">
                              <td className="p-3">
                                <div className="font-bold text-gray-800">
                                  {plan.plan_name || `${plan.months} Bulan`}
                                </div>
                                <div className="text-[10px] text-gray-500">
                                  Durasi {plan.months} Bulan
                                </div>
                              </td>
                              <td className="p-3 text-right font-bold text-[#355a2c] text-sm">
                                {formatPrice(monthlyEstimate(plan))}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <p className="px-3 py-2 text-[11px] text-gray-500 border-t border-gray-100">
                        Perkiraan tanpa uang muka. Nilai akhir mengikuti SPK.
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-xs text-gray-500 bg-gray-50 rounded-xl border border-gray-100">
                      Belum ada skema cicilan.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Transaction Details */}
            {displayLot.status?.toLowerCase() !== "available" && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                  Informasi Transaksi
                </h4>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Jenis Pembayaran</span>
                    <span className="font-semibold text-gray-800 uppercase">
                      {displayLot.payment_type || "-"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Tanggal Booking</span>
                    <span className="font-semibold text-gray-800">
                      {formatDate(displayLot.booking_date)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Tanggal Sold</span>
                    <span className="font-semibold text-gray-800">
                      {formatDate(displayLot.sold_date)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Description */}
            {displayLot.description && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Deskripsi / Catatan
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">
                  {displayLot.description}
                </p>
              </div>
            )}
          </div>

          {/* Footer Action */}
          <div className="p-4 border-t border-gray-100 bg-gray-50 flex gap-3">
            <button
              onClick={onClose}
              className="w-full py-2.5 px-4 bg-gray-900 text-white rounded-xl font-medium text-sm hover:bg-gray-800 transition-colors shadow-sm"
            >
              Tutup Panel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}