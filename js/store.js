// Lapisan penyimpanan data (localStorage untuk uji web, siap diganti ke API backend)
window.DataStore = {
  getAllLocal() {
    const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  saveAllLocal(logs) {
    localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(logs));
  },

  async addLaporan(entry) {
    const newItem = {
      id: Date.now(),
      tanggal: new Date().toISOString().slice(0, 10),
      timestamp: new Date().toISOString(),
      ...entry
    };

    if (APP_CONFIG.USE_API) {
      const res = await fetch(`${APP_CONFIG.API_BASE_URL}/laporan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newItem)
      });
      if (!res.ok) throw new Error("Gagal menyimpan laporan ke server.");
      return await res.json();
    }

    const logs = this.getAllLocal();
    logs.unshift(newItem);
    this.saveAllLocal(logs);
    return newItem;
  },

  async getLogs() {
    if (APP_CONFIG.USE_API) {
      const res = await fetch(`${APP_CONFIG.API_BASE_URL}/laporan`);
      if (!res.ok) throw new Error("Gagal memuat data dari server.");
      return await res.json();
    }
    return this.getAllLocal();
  },

  resetLocal() {
    localStorage.removeItem(APP_CONFIG.STORAGE_KEY);
  }
};
