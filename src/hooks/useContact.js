import { useState, useEffect } from "react";
import { contactService } from "../services/contactService";

export function useContact() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const data = await contactService.getContacts();
      setContacts(data || []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // Helper untuk mengambil nilai spesifik berdasarkan key (Single Source of Truth)
  const getContactValue = (key, defaultValue = "") => {
    const found = contacts.find(c => c.key === key);
    return found && found.value ? found.value : defaultValue;
  };

  return {
    contacts,
    loading,
    error,
    getContactValue,
    refetch: fetchContacts, // Alias untuk memudahkan pemanggilan refresh data
    refreshContacts: fetchContacts, // Tetap dipertahankan untuk kompatibilitas
    updateContact: contactService.updateContact,
    upsertContact: contactService.upsertContact // Ditambahkan agar komponen bisa langsung panggil jika diperlukan
  };
}
