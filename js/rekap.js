// Logika penggabungan operator, ceklis proses 1-4, & akumulasi
window.RekapEngine = {
  hitung(rows, prosesList) {
    const map = {};

    for (const r of rows) {
      const key = `${r.artikel}||${r.jenis}||${r.ukuran}`;
      if (!map[key]) {
        map[key] = {
          artikel: r.artikel,
          jenis: r.jenis,
          ukuran: r.ukuran,
          prosesStatus: {},
          prosesJumlah: {}
        };
      }
      map[key].prosesStatus[r.tugas] = true;
      map[key].prosesJumlah[r.tugas] = (map[key].prosesJumlah[r.tugas] || 0) + Number(r.jumlah);
    }

    const tahapanGabungan = Object.values(map).map((item) => {
      const selesaiCount = prosesList.filter((p) => item.prosesStatus[p]).length;
      const lengkapSemuaProses = selesaiCount === prosesList.length;

      const jumlahAkumulasi = lengkapSemuaProses
        ? Math.min(...prosesList.map((p) => item.prosesJumlah[p] || 0))
        : 0;

      return {
        ...item,
        selesaiCount,
        totalProses: prosesList.length,
        lengkapSemuaProses,
        jumlahAkumulasi
      };
    });

    const rekapSelesai = tahapanGabungan.filter((x) => x.lengkapSemuaProses);
    return { tahapanGabungan, rekapSelesai };
  }
};
