import { supabase } from "../config/supabase";

export async function getLots() {
  // Tabel lots tidak bisa dibaca tanpa login. Fungsi ini sama dengan yang dipakai
  // aplikasi mobile; data pembeli dikosongkan untuk pengunjung.
  const { data, error } = await supabase.rpc("get_siteplan_lots");

  if (error) throw error;

  return [...(data || [])].sort((a, b) =>
    String(a.lot_number).localeCompare(String(b.lot_number), "id", { numeric: true })
  );
}
