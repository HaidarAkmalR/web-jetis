// =========================================================
// DUSUN JETIS — PETA WILAYAH (Leaflet + GeoJSON)
// Baca data/batas-wilayah.geojson, render batas RT + titik rumah perangkat
// =========================================================

const RT_COLORS = {
  "RT 01": "#D32F2F",
  "RT 02": "#1976D2",
  "RT 03": "#2E7D32",
};

// Foto ketua RT/RW untuk popup peta — taruh file di img/ dengan nama persis ini
const FOTO_KETUA = {
  "Ketua RW 01": "img/ketua-rw.jpeg",
  "Ketua RT 01": "img/ketua-rt1.jpeg",
  "Ketua RT 02": "img/ketua-rt2.jpeg",
  "Ketua RT 03": "img/ketua-rt3.jpeg",
};

// Foto fasilitas (mushola dll) — dicocokkan berdasarkan nama titik
const FOTO_FASILITAS = {
  "Mushola RT 02": "img/mushola-rt2.jpeg",
  "Mushola RT 03": "img/mushola-rt3.jpg",
};

function buatIkonRumah() {
  return L.divIcon({
    className: "",
    html: '<div style="width:16px;height:16px;border-radius:50%;background:#2B221C;border:3px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

function buatIkonFasilitas() {
  return L.divIcon({
    className: "",
    html: '<div style="width:20px;height:20px;border-radius:50%;background:#2E7D32;border:3px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;font-size:11px;">🕌</div>',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function styleBatasDusun() {
  return {
    color: "#F9C80E",
    weight: 4,
    dashArray: "8 6",
    fill: false,
  };
}

function styleBatasRT(feature) {
  const warna = RT_COLORS[feature.properties.nama] || "#6F4E37";
  const perluVerifikasi = feature.properties.verifikasi === "perkiraan_perlu_cek_lapangan";
  return {
    color: warna,
    weight: perluVerifikasi ? 3 : 2,
    dashArray: perluVerifikasi ? "4 4" : null,
    fillColor: warna,
    fillOpacity: 0.18,
  };
}

document.addEventListener("DOMContentLoaded", () => {
  const mapEl = document.getElementById("peta-map");
  if (!mapEl) return;

  const map = L.map("peta-map", { scrollWheelZoom: false }).setView([-7.674936, 110.269082], 16);

  // Basemap OSM (peta garis, tanpa citra satelit)
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19,
  }).addTo(map);

  fetch("data/batas-wilayah.geojson")
    .then((res) => {
      if (!res.ok) throw new Error("Gagal memuat data peta");
      return res.json();
    })
    .then((geojson) => {
      const batasDusun = {
        type: "FeatureCollection",
        features: geojson.features.filter((f) => f.properties.tipe === "batas_dusun"),
      };
      const batasRT = {
        type: "FeatureCollection",
        features: geojson.features.filter((f) => f.properties.tipe === "batas_rt"),
      };
      const rumahPerangkat = geojson.features.filter((f) => f.properties.tipe === "rumah_perangkat");
      const fasilitas = geojson.features.filter((f) => f.properties.tipe === "fasilitas");

      L.geoJSON(batasDusun, {
        style: styleBatasDusun,
        onEachFeature: (feature, layer) => {
          layer.bindPopup(`<strong>${feature.properties.nama}</strong>`);
        },
      }).addTo(map);

      L.geoJSON(batasRT, {
        style: styleBatasRT,
        onEachFeature: (feature, layer) => {
          const perluVerifikasi = feature.properties.verifikasi === "perkiraan_perlu_cek_lapangan";
          const catatan = perluVerifikasi
            ? "<br><span style='color:#B33;'>&#9888; Batas perkiraan, belum terverifikasi lapangan</span>"
            : "";
          layer.bindPopup(`<strong>${feature.properties.nama}</strong>${catatan}`);
        },
      }).addTo(map);

      const rumahIcon = buatIkonRumah();
      rumahPerangkat.forEach((feature) => {
        const [lng, lat] = feature.geometry.coordinates;
        const foto = FOTO_KETUA[feature.properties.jabatan];
        const fotoHtml = foto
          ? `<img src="${foto}" alt="${feature.properties.jabatan}" style="width:100%;max-width:180px;border-radius:8px;margin-top:6px;display:block;" onerror="this.style.display='none';">`
          : "";
        L.marker([lat, lng], { icon: rumahIcon })
          .addTo(map)
          .bindPopup(`<strong>${feature.properties.nama}</strong><br>${feature.properties.jabatan}${fotoHtml}`);
      });

      const fasilitasIcon = buatIkonFasilitas();
      fasilitas.forEach((feature) => {
        const [lng, lat] = feature.geometry.coordinates;
        const foto = FOTO_FASILITAS[feature.properties.nama];
        const fotoHtml = foto
          ? `<img src="${foto}" alt="${feature.properties.nama}" style="width:100%;max-width:180px;border-radius:8px;margin-top:6px;display:block;" onerror="this.style.display='none';">`
          : "";
        L.marker([lat, lng], { icon: fasilitasIcon })
          .addTo(map)
          .bindPopup(`<strong>${feature.properties.nama}</strong><br>${feature.properties.jabatan}${fotoHtml}`);
      });
    })
    .catch((err) => {
      console.error(err);
      const note = document.createElement("p");
      note.className = "text-center text-danger small mt-3 px-3 pb-3";
      note.textContent =
        "Gagal memuat data peta. Kalau kamu buka file ini langsung (double-click), coba jalankan lewat Live Server / local server karena browser memblokir fetch() dari file lokal.";
      mapEl.insertAdjacentElement("afterend", note);
    });
});
