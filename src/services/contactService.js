import { supabase } from "../config/supabase";

export const contactService = {
  async getContacts() {
    const { data, error } = await supabase.from("contacts").select("*");
    if (error) throw error;
    return data;
  },

  async updateContact(id, value) {
    const { data, error } = await supabase
      .from("contacts")
      .update({ value, updated_at: new Date() })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async upsertContact(contactData) {
    const { data, error } = await supabase
      .from("contacts")
      .upsert(contactData, { onConflict: "key" })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
};
