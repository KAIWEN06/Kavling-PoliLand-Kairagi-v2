import { useContact } from "./useContact";

// wa.me hanya menerima format internasional, sedangkan admin biasa mengisi 08...
export function toWaNumber(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

export function waLink(value, message) {
  const number = toWaNumber(value);
  if (!number) return "";
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${number}${query}`;
}

/**
 * Tautan WhatsApp dari pengaturan kontak. Kosong selama dimuat atau bila nomornya
 * belum diisi; tombolnya disembunyikan agar pengunjung tidak diarahkan ke nomor lain.
 */
export function useWhatsappLink(message) {
  const { getContactValue } = useContact();
  return waLink(getContactValue("whatsapp"), message);
}
