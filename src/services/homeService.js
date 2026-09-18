import { supabase } from "../config/supabase";

// Mengambil video/banner profil utama (untuk halaman publik/FeatureSection)
export const getHomeVideo = async () => {
  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .limit(1)
    .single();

  if (error && error.code !== "PGRST116") {
    console.error("Error fetching video:", error);
    return null;
  }
  return data;
};

// Mengambil semua daftar video (untuk halaman admin)
export const getAllVideos = async () => {
  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching videos:", error);
    return [];
  }
  return data;
};

// Menambah video baru
export const addVideo = async videoData => {
  const { data, error } = await supabase
    .from("videos")
    .insert([videoData])
    .select();

  if (error) throw error;
  return data;
};

// Memperbarui video berdasarkan ID
export const updateVideo = async (id, updatedData) => {
  const { data, error } = await supabase
    .from("videos")
    .update({ ...updatedData, updated_at: new Date() })
    .eq("id", id)
    .select();

  if (error) throw error;
  return data;
};

// Menghapus video berdasarkan ID
export const deleteVideo = async id => {
  const { error } = await supabase.from("videos").delete().eq("id", id);

  if (error) throw error;
  return true;
};
