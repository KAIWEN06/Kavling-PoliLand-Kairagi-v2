import React from 'react';
import { Link } from 'react-router-dom';
import notFoundImg from '../..//assets/illustrations/NotFound.webp';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B132B] text-center px-4 py-12 selection:bg-emerald-500 selection:text-white">
      
      {/* Kontainer Utama Tanpa Card (Menyatu dengan Background Gelap) */}
      <div className="max-w-2xl w-full flex flex-col items-center space-y-6">
        
        {/* Ilustrasi Gambar 404 */}
        <div className="w-full flex justify-center">
          <img 
            src={notFoundImg} 
            alt="Halaman Tidak Ditemukan" 
            className="w-full max-w-[450px] sm:max-w-[530px] h-auto object-contain"
          />
        </div>

        {/* Teks Utama */}
        <div className="space-y-3 mt-2">
          <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
            Oops! Halaman Tidak Ditemukan
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
            Sepertinya halaman yang Anda cari tidak tersedia, telah dipindahkan, atau alamat URL yang Anda masukkan salah.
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

export default NotFound;