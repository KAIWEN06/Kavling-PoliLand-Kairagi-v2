import { getLots } from "./siteplanService";

export const lotService = {
  // Tabel lots tidak bisa dibaca tanpa login, jadi dihitung dari data denah publik.
  async getLotStats() {
    const lots = await getLots();
    return {
      total: lots.length,
      sold: lots.filter((lot) => lot.status === "Sold").length,
    };
  },
};
