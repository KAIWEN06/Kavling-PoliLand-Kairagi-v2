import { supabase } from "../config/supabase";

export const faqService = {
  async getFaqs() {
    const { data, error } = await supabase
      .from("faqs")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data;
  },

  async createFaq(faqData) {
    const { data, error } = await supabase
      .from("faqs")
      .insert([faqData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateFaq(id, faqData) {
    const { data, error } = await supabase
      .from("faqs")
      .update(faqData)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteFaq(id) {
    const { error } = await supabase.from("faqs").delete().eq("id", id);
    if (error) throw error;
    return true;
  }
};
