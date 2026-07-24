// =========================================================
// DUSUN JETIS — CHART & STATISTIK PENDUDUK
// Baca data/penduduk.json, animasikan counter, render Chart.js
// =========================================================

// Animasi menghitung angka naik dari 0 ke nilai target
function animateCounter(el, target, duration = 1400) {
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target).toLocaleString("id-ID");
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Trigger animasi counter cuma sekali, saat section terlihat di layar
function observeAndAnimate(el, target) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(el, target);
          observer.disconnect();
        }
      });
    },
    { threshold: 0.4 }
  );
  observer.observe(el);
}

// Palet RT (bar chart) tetap 3 warna utama tema dusun
const CHART_COLORS = ["#6F4E37", "#A9825C", "#4A3226", "#D8C3A5", "#8A7C6D"];

// Palet lebih panjang khusus doughnut Pekerjaan (11 kategori), gradasi coklat/krem
// biar tiap kategori punya warna unik, dari gelap ke terang
const PEKERJAAN_COLORS = [
  "#4A3226", "#6F4E37", "#8A5A34", "#A9825C", "#B8946E",
  "#C7A57F", "#D8C3A5", "#8A7C6D", "#6E5E4E", "#5C4A3A", "#D9B98A",
];

document.addEventListener("DOMContentLoaded", () => {
  fetch("data/penduduk.json")
    .then((res) => {
      if (!res.ok) throw new Error("Gagal memuat data penduduk");
      return res.json();
    })
    .then((data) => {
      // --- Isi kartu ringkasan dengan animasi counter ---
      observeAndAnimate(document.getElementById("statKK"), data.ringkasan.totalKK);
      observeAndAnimate(document.getElementById("statJiwa"), data.ringkasan.totalJiwa);
      observeAndAnimate(document.getElementById("statLaki"), data.ringkasan.lakiLaki);
      observeAndAnimate(document.getElementById("statPerempuan"), data.ringkasan.perempuan);

      // Statistik mini di section Profil Dusun (opsional, cek dulu elemennya ada)
      const statKKProfil = document.getElementById("statKKProfil");
      const statJiwaProfil = document.getElementById("statJiwaProfil");
      if (statKKProfil) observeAndAnimate(statKKProfil, data.ringkasan.totalKK);
      if (statJiwaProfil) observeAndAnimate(statJiwaProfil, data.ringkasan.totalJiwa);

      // --- Chart Bar: Jumlah Jiwa per RT ---
      const ctxRT = document.getElementById("chartRT");
      new Chart(ctxRT, {
        type: "bar",
        data: {
          labels: data.perRT.map((item) => item.label),
          datasets: [
            {
              label: "Jumlah Jiwa",
              data: data.perRT.map((item) => item.jumlah),
              backgroundColor: CHART_COLORS,
              borderRadius: 8,
              maxBarThickness: 60,
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.parsed.y.toLocaleString("id-ID")} jiwa`,
              },
            },
          },
          scales: {
            y: { beginAtZero: true, grid: { color: "#2B221C0A" } },
            x: { grid: { display: false } },
          },
        },
      });

      // --- Chart Doughnut: Komposisi Pekerjaan ---
      const ctxPekerjaan = document.getElementById("chartPekerjaan");
      new Chart(ctxPekerjaan, {
        type: "doughnut",
        data: {
          labels: data.perPekerjaan.map((item) => item.label),
          datasets: [
            {
              data: data.perPekerjaan.map((item) => item.jumlah),
              backgroundColor: PEKERJAAN_COLORS,
              borderWidth: 3,
              borderColor: "#FFFFFF",
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              position: "bottom",
              labels: { font: { family: "Open Sans" }, padding: 16 },
            },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.label}: ${ctx.parsed.toLocaleString("id-ID")} jiwa`,
              },
            },
          },
        },
      });
    })
    .catch((err) => {
      console.error(err);
      const chartSection = document.getElementById("penduduk");
      if (chartSection) {
        const note = document.createElement("p");
        note.className = "text-center text-danger small mt-3";
        note.textContent =
          "Gagal memuat data penduduk. Kalau kamu buka file ini langsung (double-click), coba jalankan lewat Live Server / local server karena browser memblokir fetch() dari file lokal.";
        chartSection.querySelector(".container").appendChild(note);
      }
    });
});
