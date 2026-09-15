import { supabase } from "../config/supabase";

export async function getLots() {
  const { data, error } = await supabase
    .from("lots")
    .select(
      `
      *,
      blocks(id,name),
      customers(id,full_name)
    `
    )
    .order("lot_number", { ascending: true });

  if (error) throw error;

  return data;
}
