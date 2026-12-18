window.APP_CONFIG = {
  // Ubah ke true saat sudah menghubungkan backend API & database
  USE_API: false,
  API_BASE_URL: "http://localhost:3000/api",
  STORAGE_KEY: "kaos_produksi_v2",

  // Saran nama cepat untuk mempercepat pengisian operator (tetap bisa diketik bebas)
  namaOperatorCepat: ["Budi", "Sari", "Andi", "Rina"],

  // Pilihan dropdown (scroll down)
  artikel: [
    "Artikel K-01 Combed 30s",
    "Artikel K-02 Oversize 24s",
    "Artikel K-03 Raglan Polos"
  ],
  jenis: [
    "Reguler",
    "Oversize",
    "Raglan"
  ],
  ukuran: ["S", "M", "L", "XL", "XXL"],

  // 4 Tahapan proses wajib
  proses: [
    "Proses 1",
    "Proses 2",
    "Proses 3",
    "Proses 4"
  ]
};
