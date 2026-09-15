import React, { useState } from 'react';
import { supabase } from '../../config/supabase';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleResetRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;
      setMessage('Tautan reset password telah dikirim ke email Anda. Silakan periksa inbox/spam.');
    } catch (err) {
      setMessage(`Gagal: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-screen h-screen bg-slate-950 flex items-center justify-center p-4">
      <form onSubmit={handleResetRequest} className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl flex flex-col gap-4 text-white">
        <h1 className="text-xl font-bold text-center mb-1">Pemulihan Password</h1>
        <p className="text-xs text-slate-400 text-center mb-2">Masukkan email Anda untuk menerima instruksi reset password.</p>
        
        {message && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs p-3 rounded-xl">
            {message}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-slate-400 font-medium">Email</label>
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            placeholder="nama@email.com"
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="mt-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer disabled:opacity-50"
        >
          {loading ? "Mengirim..." : "Kirim Tautan Reset"}
        </button>

        <div className="text-center mt-2">
          <a href="/login" className="text-xs text-slate-400 hover:text-white transition">Kembali ke halaman Login</a>
        </div>
      </form>
    </div>
  );
}