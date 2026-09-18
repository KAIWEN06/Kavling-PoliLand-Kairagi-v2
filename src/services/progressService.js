import { supabase } from "../config/supabase";

export const progressService = {
  async getProgress(includeInactive = false) {
    let query = supabase
      .from("progress")
      .select("*")
      .order("progress_date", { ascending: true });
    if (!includeInactive) {
      query = query.eq("is_active", true);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async uploadImage(file) {
    const fileExt = file.name.split(".").pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("progress")
      .upload(filePath, file);
    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from("progress").getPublicUrl(filePath);
    return data.publicUrl;
  },

  async deleteImageFile(imageUrl) {
    if (!imageUrl) return;
    try {
      // Ambil nama file dari public URL Supabase Storage
      const urlParts = imageUrl.split("/progress/");
      if (urlParts.length > 1) {
        const filePath = urlParts[1];
        await supabase.storage.from("progress").remove([filePath]);
      }
    } catch (err) {
      console.error("Gagal menghapus file lama dari storage:", err);
    }
  },

  async createProgress(item) {
    const { data, error } = await supabase
      .from("progress")
      .insert([item])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateProgress(id, item) {
    const { data, error } = await supabase
      .from("progress")
      .update({ ...item, updated_at: new Date() })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteProgress(id, imageUrl) {
    if (imageUrl) {
      await this.deleteImageFile(imageUrl);
    }
    const { error } = await supabase.from("progress").delete().eq("id", id);
    if (error) throw error;
    return true;
  }
};
