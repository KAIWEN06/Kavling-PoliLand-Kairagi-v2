import React from 'react';
import { Link } from 'react-router-dom';
import maintenanceImg from '../../assets/illustrations/perbaikan.png'; 

const Maintenance = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B132B] text-center px-4 py-12 selection:bg-emerald-500 selection:text-white">
      
      {/* Kontainer Utama Tanpa Card (Langsung Menyatu dengan Background) */}
      <div className="max-w-2xl w-full flex flex-col items-center space-y-6">
        
        {/* Ilustrasi Gambar */}
        <div className="w-full flex justify-center">
          <img 
            src={maintenanceImg} 
            alt="Sedang Dalam Perbaikan" 
            className="w-full max-w-[550px] sm:max-w-[630px] h-auto object-contain"
          />
        </div>

        {/* Teks Utama */}
        <div className="space-y-3 mt-2">
          <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
            Halaman Sedang Dalam Perbaikan
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
            Kami sedang melakukan pemeliharaan untuk memberikan pengalaman lebih baik kepada Anda. Mohon tunggu sebentar dan coba kembali nanti.
          </p>
        </div>

        {/* Tombol Aksi (Hijau dengan Panah di Kanan) */}
        <div className="pt-2 w-full max-w-xs">
          <Link 
            to="/" 
            className="inline-flex items-center justify-center gap-2 w-full bg-[#00A86B] hover:bg-[#00925d] text-white font-medium text-xs sm:text-sm px-6 py-3.5 rounded-xl transition-all duration-300 shadow-lg shadow-emerald-900/30 active:scale-95"
          >
            <span>Kembali ke Beranda</span>
          </Link>
        </div>


      </div>
    </div>
  );
};

export default Maintenance;