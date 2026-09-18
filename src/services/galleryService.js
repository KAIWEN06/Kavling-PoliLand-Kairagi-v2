import { supabase } from "../config/supabase";

const BUCKET_NAME = "gallery";

export const galleryService = {
  // =========================
  // GET GALLERY
  // =========================
  async getGallery(includeInactive = false) {
    let query = supabase
      .from("gallery")
      .select("*")
      .order("sort_order", { ascending: true });

    if (!includeInactive) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;

    if (error) throw error;

    return data;
  },

  // =========================
  // UPLOAD IMAGE
  // =========================
  async uploadImage(file) {
    if (!file) {
      throw new Error("File gambar belum dipilih.");
    }

    // Validasi tipe file
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      throw new Error(
        "Format gambar harus JPG, JPEG, PNG, atau WEBP."
      );
    }

    // Maksimal 5 MB
    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      throw new Error("Ukuran gambar maksimal 5 MB.");
    }

    const fileExt = file.name.split(".").pop().toLowerCase();

    const fileName = `${crypto.randomUUID()}.${fileExt}`;

    const filePath = fileName;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    if (!data?.publicUrl) {
      throw new Error("Gagal mendapatkan URL gambar.");
    }

    return {
      url: data.publicUrl,
      path: filePath,
    };
  },

  // =========================
  // DELETE STORAGE IMAGE
  // =========================
  async deleteImage(imageUrl) {
    if (!imageUrl) return;

    try {
      const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;

      const index = imageUrl.indexOf(marker);

      if (index === -1) {
        console.warn("Path Storage tidak ditemukan:", imageUrl);
        return;
      }

      const filePath = decodeURIComponent(
        imageUrl.substring(index + marker.length)
      );

      if (!filePath) return;

      const { error } = await supabase.storage
        .from(BUCKET_NAME)
        .remove([filePath]);

      if (error) {
        console.error("Gagal menghapus file Storage:", error);
      }
    } catch (error) {
      console.error("Error deleteImage:", error);
    }
  },

  // =========================
  // CREATE GALLERY
  // =========================
  async createGallery(item) {
    const { data, error } = await supabase
      .from("gallery")
      .insert([item])
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  // =========================
  // UPDATE GALLERY
  // =========================
  async updateGallery(id, item) {
    const { data, error } = await supabase
      .from("gallery")
      .update({
        ...item,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  // =========================
  // DELETE GALLERY
  // =========================
  async deleteGallery(id, imageUrl) {
    // Hapus record database
    const { error } = await supabase
      .from("gallery")
      .delete()
      .eq("id", id);

    if (error) throw error;

    // Hapus file Storage
    if (imageUrl) {
      await this.deleteImage(imageUrl);
    }

    return true;
  },
};