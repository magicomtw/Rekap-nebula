function fillSelect(id, items) {
  const el = document.getElementById(id);
  el.innerHTML = items.map((item) => `<option value="${item}">${item}</option>`).join("");
}

function initUI() {
  fillSelect("select-artikel", APP_CONFIG.artikel);
  fillSelect("select-jenis", APP_CONFIG.jenis);
  fillSelect("select-ukuran", APP_CONFIG.ukuran);
  fillSelect("select-tugas", APP_CONFIG.proses);

  const thead = document.getElementById("harian-gabungan-head");
  const prosesCols = APP_CONFIG.proses.map((p) => `<th class="center">${p}</th>`).join("");
  thead.innerHTML = `
    <tr>
      <th>Nama Artikel</th>
      <th>Jenis</th>
      <th>Ukuran</th>
      ${prosesCols}
      <th>Status</th>
    </tr>
  `;
}

function switchView(viewName) {
  document.querySelectorAll(".menu-card").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });
  document.querySelectorAll(".view-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `view-${viewName}`);
  });

  if (viewName === "operator") renderLogTerbaru();
  if (viewName === "harian") renderRekapHarian();
  if (viewName === "mingguan") renderRekapMingguan();
}

async function handleSimpanLaporan() {
  const nama_operator = document.getElementById("input-nama-operator").value.trim();
  const artikel = document.getElementById("select-artikel").value;
  const jenis = document.getElementById("select-jenis").value;
  const ukuran = document.getElementById("select-ukuran").value;
  const tugas = document.getElementById("select-tugas").value;
  const jumlah = Number(document.getElementById("input-jumlah").value);
  const statusEl = document.getElementById("status-pesan");

  if (!nama_operator) {
    statusEl.textContent = "Isi nama operator terlebih dahulu.";
    return;
  }
  if (!jumlah || jumlah <= 0) {
    statusEl.textContent = "Masukkan jumlah yang valid.";
    return;
  }

  await DataStore.addLaporan({ nama_operator, artikel, jenis, ukuran, tugas, jumlah });
  document.getElementById("input-jumlah").value = "";
  statusEl.textContent = `Tersimpan: ${nama_operator} — ${artikel} (${jenis}, ${ukuran}) | ${tugas}: ${jumlah}`;
  renderLogTerbaru();
}

async function renderLogTerbaru() {
  const logs = await DataStore.getLogs();
  const tbody = document.getElementById("log-terbaru-body");

  if (!logs.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-row">Belum ada data laporan.</td></tr>`;
    return;
  }

  tbody.innerHTML = logs.slice(0, 15).map((r) => {
    const jam = new Date(r.timestamp).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    return `
      <tr>
        <td>${jam}</td>
        <td>${r.nama_operator}</td>
        <td>${r.artikel}</td>
        <td>${r.jenis}</td>
        <td>${r.ukuran}</td>
        <td>${r.tugas}</td>
        <td>${r.jumlah}</td>
      </tr>
    `;
  }).join("");
}

async function renderRekapHarian() {
  const today = new Date().toISOString().slice(0, 10);
  const logs = (await DataStore.getLogs()).filter((r) => r.tanggal === today);
  const { tahapanGabungan, rekapSelesai } = RekapEngine.hitung(logs, APP_CONFIG.proses);

  const gabunganBody = document.getElementById("harian-gabungan-body");
  const akumulasiBody = document.getElementById("harian-akumulasi-body");

  if (!tahapanGabungan.length) {
    gabunganBody.innerHTML = `<tr><td colspan="${APP_CONFIG.proses.length + 4}" class="empty-row">Belum ada laporan hari ini.</td></tr>`;
  } else {
    gabunganBody.innerHTML = tahapanGabungan.map((item) => {
      const checks = APP_CONFIG.proses.map((p) => {
        const ada = Boolean(item.prosesStatus[p]);
        return `<td class="center ${ada ? "check-ok" : "check-no"}">${ada ? "✓" : "-"}</td>`;
      }).join("");

      return `
        <tr>
          <td>${item.artikel}</td>
          <td>${item.jenis}</td>
          <td>${item.ukuran}</td>
          ${checks}
          <td>
            <span class="badge ${item.lengkapSemuaProses ? "badge-ok" : "badge-warn"}">
              ${item.lengkapSemuaProses ? "Lengkap" : `${item.selesaiCount}/${item.totalProses} Proses`}
            </span>
          </td>
        </tr>
      `;
    }).join("");
  }

  if (!rekapSelesai.length) {
    akumulasiBody.innerHTML = `<tr><td colspan="5" class="empty-row">Belum ada item yang menyelesaikan semua proses (1–4).</td></tr>`;
  } else {
    akumulasiBody.innerHTML = rekapSelesai.map((item) => `
      <tr>
        <td>${item.artikel}</td>
        <td>${item.jenis}</td>
        <td>${item.ukuran}</td>
        <td><span class="badge badge-ok">${item.selesaiCount}/${item.totalProses} Selesai</span></td>
        <td><strong>${item.jumlahAkumulasi}</strong></td>
      </tr>
    `).join("");
  }
}

async function renderRekapMingguan() {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const logs = (await DataStore.getLogs()).filter((r) => new Date(r.timestamp).getTime() >= weekAgo);
  const { rekapSelesai } = RekapEngine.hitung(logs, APP_CONFIG.proses);

  const tbody = document.getElementById("mingguan-body");
  if (!rekapSelesai.length) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-row">Belum ada item selesai minggu ini.</td></tr>`;
    return;
  }

  tbody.innerHTML = rekapSelesai.map((item) => `
    <tr>
      <td>${item.artikel}</td>
      <td>${item.jenis}</td>
      <td>${item.ukuran}</td>
      <td><strong>${item.jumlahAkumulasi}</strong></td>
    </tr>
  `).join("");
}

document.querySelectorAll(".menu-card").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});
document.getElementById("btn-kirim-laporan").addEventListener("click", handleSimpanLaporan);
document.getElementById("btn-refresh-harian").addEventListener("click", renderRekapHarian);
document.getElementById("btn-refresh-mingguan").addEventListener("click", renderRekapMingguan);
document.getElementById("btn-reset-data").addEventListener("click", () => {
  if (!confirm("Hapus semua data uji di browser?")) return;
  DataStore.resetLocal();
  renderLogTerbaru();
  document.getElementById("status-pesan").textContent = "Data uji berhasil direset.";
});

initUI();
renderLogTerbaru();
