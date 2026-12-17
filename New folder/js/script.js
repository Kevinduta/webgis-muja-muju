// Tujuan kiriman form Kontak & Masukan
const NOMOR_WA = "6285713199316";
const EMAIL_TUJUAN = "kevinduta93@gmail.com";
const NAMA_WARGA = { "Jalan":"Jalan", "SAH":"Saluran air hujan", "SPAH":"Resapan air hujan", "Fasilitas Umum":"Fasilitas umum", "CCTV":"Kamera CCTV", "PJU":"Lampu jalan", "Kelompok Budaya":"Kelompok budaya", "Bank Sampah":"Bank sampah", "Gapoktan":"Kelompok tani", "PAUD & Posyandu":"PAUD & Posyandu" };
const LABEL_KOLOM = { namobj:"Nama", remark:"Catatan", rw:"RW", ket:"Keterangan", keterangan:"Keterangan", alamat:"Alamat", kondisi:"Kondisi", jenis:"Jenis", nama:"Nama" };
// Kolom pribadi dan teknis tidak ditampilkan
const KOLOM_SEMBUNYI = /nik|telp|telepon|phone|(^|_| )(hp|wa)($|_| )|no_?hp|^(objectid|fid|id|shape.*)$/i;
const WARNA_JALAN = "#e68b15";
const WARNA_JALAN_HOVER = "#fde047";
const ZOOM_AWAL_MAKSIMAL = 17;
const KOORDINAT_AWAL = [-7.8014, 110.3931];
const ZOOM_AWAL = 15;
const LEBAR_PANEL_MIN = 320;
const LEBAR_PANEL_MAX = 780;
const TOLERANSI_KLIK_JALAN_PX = 8;

const WARNA_TEMATIK_ATRIBUT = {
    JNS_JLN: {
        "Jalan Arteri": "#b91c1c",
        "Jalan Kolektor": "#ea580c",
        "Jalan Lokal": "#0284c7",
        "Jalan Lain": "#7c3aed",
        "-": "#64748b"
    },
    KAPASITAS: {
        "Mobil": "#1d4ed8",
        "Motor": "#b45309",
        "Pedestrian": "#15803d"
    },
    ARAH: {
        "0": "#0f766e",
        "1": "#c026d3"
    },
    PERKERASAN: {
        "Aspal": "#334155",
        "Aspal, Corblock": "#475569",
        "Aspal, Pavingblock": "#57534e",
        "Corblock": "#b45309",
        "Corblock, Paving": "#a16207",
        "Pavingblock": "#d97706",
        "Baja": "#0369a1",
        "Tanpa Perkerasan": "#4d7c0f"
    },
    KONDISI: {
        "Baik": "#15803d",
        "Sedang": "#0284c7",
        "Rusak Ringan": "#d97706",
        "Rusak Berat": "#dc2626",
        "-": "#64748b"
    }
};

const NAMA_ATRIBUT = {
    JNS_JLN: "Jenis Jalan",
    KAPASITAS: "Akses Kendaraan",
    ARAH: "Arah",
    PERKERASAN: "Perkerasan",
    KONDISI: "Kondisi Jalan"
};

const LABEL_NILAI = {
    JNS_JLN: { "Jalan Lain": "Jalan Lainnya", "-": "Belum Diklasifikasi" },
    ARAH: { "0": "2 Arah", "1": "1 Arah" },
    PERKERASAN: {
        "Aspal, Corblock": "Aspal & Cor Blok",
        "Aspal, Pavingblock": "Aspal & Paving Block",
        "Corblock": "Cor Blok",
        "Corblock, Paving": "Cor Blok & Paving Block",
        "Pavingblock": "Paving Block"
    },
    KONDISI: {
        "-": "Belum Terdata"
    }
};

function labelNilai(atribut, nilai) {
    return LABEL_NILAI[atribut]?.[nilai] ?? nilai;
}

const PALET_CADANGAN = ["#0284c7", "#16a34a", "#b45309", "#9333ea", "#e11d48", "#0d9488"];

const map = L.map("map", {
    preferCanvas: true,
    maxZoom: 20
}).setView(KOORDINAT_AWAL, ZOOM_AWAL);

const paneBatas = map.createPane("paneBatas");
paneBatas.style.zIndex = 380;

const paneGaris = map.createPane("paneGaris");
paneGaris.style.zIndex = 420;

const paneTitik = map.createPane("paneTitik");
paneTitik.style.zIndex = 460;

// Hanya OSM dan Esri sesuai permintaan
const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap"
});

const esriSatelit = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19,
    attribution: "Tiles &copy; Esri"
});

osm.addTo(map);

// Layer Groups sesuai data input
const layerJalan          = L.layerGroup().addTo(map);
const layerSah            = L.layerGroup().addTo(map);
const layerSpah           = L.layerGroup().addTo(map);
const layerFasum          = L.layerGroup().addTo(map);
const layerCctv           = L.layerGroup().addTo(map);
const layerPju            = L.layerGroup().addTo(map);
const layerKelBudaya      = L.layerGroup().addTo(map);
const layerBankSampah     = L.layerGroup().addTo(map);
const layerGapoktan       = L.layerGroup().addTo(map);
const layerPaud           = L.layerGroup().addTo(map);
const layerBatasRW        = L.layerGroup().addTo(map);
const layerBatasKampung   = L.layerGroup().addTo(map);

L.control.layers(
    {
        "OpenStreetMap": osm,
        "Esri Satelit": esriSatelit
    },
    {
        "Jaringan Jalan": layerJalan,
        "Saluran Air Hujan (SAH)": layerSah,
        "SPAH": layerSpah,
        "Fasilitas Umum": layerFasum,
        "CCTV": layerCctv,
        "PJU": layerPju,
        "Kelompok Budaya": layerKelBudaya,
        "Bank Sampah": layerBankSampah,
        "Gapoktan": layerGapoktan,
        "PAUD & Posyandu": layerPaud,
        "Batas RW": layerBatasRW,
        "Batas Kampung": layerBatasKampung
    }
).addTo(map);

L.control.scale({
    imperial: false,
    metric: true,
    position: "bottomright"
}).addTo(map);

const koordinatControl = L.control({ position: "bottomright" });
koordinatControl.onAdd = function () {
    const div = L.DomUtil.create("div", "koordinat-peta");
    div.textContent = `Lat: ${KOORDINAT_AWAL[0].toFixed(6)} | Lng: ${KOORDINAT_AWAL[1].toFixed(6)}`;
    L.DomEvent.disableClickPropagation(div);
    return div;
};
koordinatControl.addTo(map);

let boundsJalanTerakhir = null;
const mapContainerEl = map.getContainer();

function escapeHTML(nilai) {
    return String(nilai ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function bersihkanNilai(nilai, fallback = "-") {
    if (nilai === null || nilai === undefined) return fallback;
    const teks = String(nilai).trim();
    if (!teks || teks.toUpperCase() === "NULL") return fallback;
    return teks;
}

function ambilPropertiPertama(props, daftarKunci, fallback = "-") {
    if (!props || typeof props !== "object") return fallback;
    for (const kunci of daftarKunci) {
        if (Object.prototype.hasOwnProperty.call(props, kunci)) {
            const bersih = bersihkanNilai(props[kunci], "");
            if (bersih !== "") return bersih;
        }
    }
    return fallback;
}

function normalisasiUrlFoto(urlMentah) {
    const bersih = bersihkanNilai(urlMentah, "");
    if (!bersih) return "";
    if (/^(https?:\/\/|\/|\.\/|\.\.\/)/i.test(bersih)) {
        return bersih;
    }
    return `foto/${bersih}`;
}

function renderBlokFotoPopup(urlMentah, judulFoto = "Foto lokasi") {
    const srcAman = normalisasiUrlFoto(urlMentah);
    if (!srcAman) {
        return `<div class="popup-foto-kosong">Foto belum tersedia pada atribut data ini.</div>`;
    }
    return (
        `<div class="popup-foto-wrap">` +
            `<img src="${escapeHTML(srcAman)}" alt="${escapeHTML(judulFoto)}" class="popup-foto" loading="lazy" ` +
            `onerror="this.parentElement.outerHTML='<div class=\\'popup-foto-kosong\\'>Foto tidak dapat dimuat.</div>';">` +
        `</div>`
    );
}

function bangunPopupAtributLengkap(categoryLabel, judul, props, fotoUrl) {
    let rows = "";
    const kunciDiabaikan = new Set(["foto", "photo", "gambar", "image", "foto_url", "url_foto"]);

    if (props && typeof props === "object") {
        Object.keys(props).forEach((key) => {
            if (kunciDiabaikan.has(key.toLowerCase()) || KOLOM_SEMBUNYI.test(key)) return;
            const val = bersihkanNilai(props[key], "");
            if (val !== "") {
                rows += `<tr><td><strong>${escapeHTML(LABEL_KOLOM[key.toLowerCase()] || key.replace(/_/g, " "))}</strong></td><td>${escapeHTML(val)}</td></tr>`;
            }
        });
    }

    const tabelHtml = rows
        ? `<table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-top:4px;"><tbody>${rows}</tbody></table>`
        : `<div style="font-size:12.5px;color:#64748b;">Tidak ada atribut tambahan.</div>`;

    return (
        `<div class="popup-fitur">` +
            `<span class="popup-kategori">${escapeHTML(categoryLabel)}</span>` +
            `<strong class="popup-judul">${escapeHTML(judul)}</strong>` +
            tabelHtml +
            renderBlokFotoPopup(fotoUrl, judul) +
        `</div>`
    );
}

function perbaruiCursorPeta(latlng) {
    if (!mapContainerEl || !latlng) return;
    const diAtasJalan = map.hasLayer(layerJalan) &&
        Boolean(cariRuasJalanTerdekat(latlng, TOLERANSI_KLIK_JALAN_PX));
    mapContainerEl.style.cursor = diAtasJalan ? "pointer" : "";
}

map.on("mousemove", (e) => {
    const el = document.querySelector(".koordinat-peta");
    if (el) {
        el.textContent = `Lat: ${e.latlng.lat.toFixed(6)} | Lng: ${e.latlng.lng.toFixed(6)}`;
    }
    perbaruiCursorPeta(e.latlng);
});

map.on("mouseout", () => {
    if (mapContainerEl) mapContainerEl.style.cursor = "";
});

map.on("movestart", () => {
    if (mapContainerEl) mapContainerEl.style.cursor = "";
    semuaDataJalan.forEach((item) => {
        if (item.layer && item.layer !== layerTerpilih) {
            const cocok = dataJalanTersaring.includes(item);
            setStyleNormal(item.layer, cocok, getWarnaDasarItem(item));
        }
    });
});

function zoomKeSeluruhLayer() {
    if (boundsJalanTerakhir && boundsJalanTerakhir.isValid()) {
        map.fitBounds(boundsJalanTerakhir, {
            padding: [20, 20],
            maxZoom: ZOOM_AWAL_MAKSIMAL
        });
        return;
    }

    const semuaLayer = [];
    semuaDataJalan.forEach(({ layer }) => semuaLayer.push(layer));
    layerBatasKampung.eachLayer((l) => semuaLayer.push(l));

    if (semuaLayer.length > 0) {
        const bounds = L.featureGroup(semuaLayer).getBounds();
        if (bounds.isValid()) {
            map.fitBounds(bounds, {
                padding: [20, 20],
                maxZoom: ZOOM_AWAL_MAKSIMAL
            });
            return;
        }
    }
    map.setView(KOORDINAT_AWAL, ZOOM_AWAL);
}

const resetViewControl = L.control({ position: "topleft" });
resetViewControl.onAdd = function () {
    const container = L.DomUtil.create("div", "leaflet-bar leaflet-control");
    const btn = L.DomUtil.create("a", "reset-view-btn", container);
    btn.href = "#";
    btn.title = "Tampilkan seluruh wilayah";
    btn.setAttribute("role", "button");
    btn.setAttribute("aria-label", "Reset tampilan peta");
    btn.innerHTML = "&#8634;";

    L.DomEvent.on(btn, "click", (e) => {
        L.DomEvent.preventDefault(e);
        L.DomEvent.stopPropagation(e);
        zoomKeSeluruhLayer();
    });
    return container;
};
resetViewControl.addTo(map);

// Legenda Dinamis Sesuai Layer Aktif & Kategori (Infrastruktur / Kelompok Masyarakat)
let petaWarnaTematik = new Map();
let atributTematikAktif = null;

const legendaControl = L.control({ position: "bottomleft" });
legendaControl.onAdd = function () {
    const div = L.DomUtil.create("div", "legenda-peta");
    div.id = "legenda-peta";
    L.DomEvent.disableClickPropagation(div);
    return div;
};
legendaControl.addTo(map);

function renderLegendaPeta() {
    const div = document.getElementById("legenda-peta");
    if (!div) return;

    const infraItems = [];
    if (map.hasLayer(layerJalan)) {
        if (atributTematikAktif && petaWarnaTematik.size > 0) {
            petaWarnaTematik.forEach((warna, nilai) => {
                infraItems.push(
                    `<div class="legenda-item"><span class="simbol-tematik" style="background:${escapeHTML(warna)}"></span><span>Jalan: ${escapeHTML(labelNilai(atributTematikAktif, nilai))}</span></div>`
                );
            });
        } else {
            infraItems.push(
                `<div class="legenda-item"><span class="simbol-garis-jalan"></span><span>Jaringan Jalan</span></div>`
            );
        }
    }
    if (map.hasLayer(layerSah)) {
        infraItems.push(
            `<div class="legenda-item"><span class="simbol-garis-sah"></span><span>Saluran Air Hujan (SAH)</span></div>`
        );
    }
    if (map.hasLayer(layerSpah)) {
        infraItems.push(
            `<div class="legenda-item"><span class="simbol-titik" style="background:#0284c7"></span><span>SPAH</span></div>`
        );
    }
    if (map.hasLayer(layerFasum)) {
        infraItems.push(
            `<div class="legenda-item"><span class="simbol-titik" style="background:#ef4444"></span><span>Fasilitas Umum</span></div>`
        );
    }
    if (map.hasLayer(layerCctv)) {
        infraItems.push(
            `<div class="legenda-item"><span class="simbol-titik" style="background:#111827"></span><span>CCTV</span></div>`
        );
    }
    if (map.hasLayer(layerPju)) {
        infraItems.push(
            `<div class="legenda-item"><span class="simbol-titik" style="background:#facc15"></span><span>PJU</span></div>`
        );
    }
    if (map.hasLayer(layerBatasRW)) {
        infraItems.push(
            `<div class="legenda-item"><span class="simbol-area-rw"></span><span>Batas RW</span></div>`
        );
    }
    if (map.hasLayer(layerBatasKampung)) {
        infraItems.push(
            `<div class="legenda-item"><span class="simbol-area-kampung"></span><span>Batas Kampung</span></div>`
        );
    }

    const kelompokItems = [];
    if (map.hasLayer(layerKelBudaya)) {
        kelompokItems.push(
            `<div class="legenda-item"><span class="simbol-titik" style="background:#9333ea"></span><span>Kelompok Budaya</span></div>`
        );
    }
    if (map.hasLayer(layerBankSampah)) {
        kelompokItems.push(
            `<div class="legenda-item"><span class="simbol-titik" style="background:#15803d"></span><span>Bank Sampah</span></div>`
        );
    }
    if (map.hasLayer(layerGapoktan)) {
        kelompokItems.push(
            `<div class="legenda-item"><span class="simbol-titik" style="background:#b45309"></span><span>Gapoktan</span></div>`
        );
    }
    if (map.hasLayer(layerPaud)) {
        kelompokItems.push(
            `<div class="legenda-item"><span class="simbol-titik" style="background:#ec4899"></span><span>PAUD &amp; Posyandu</span></div>`
        );
    }

    let html = `<h3>Legenda Layer Aktif</h3>`;
    if (infraItems.length > 0) {
        html += `<div class="legenda-kelompok">Infrastruktur</div>${infraItems.join("")}`;
    }
    if (kelompokItems.length > 0) {
        html += `<div class="legenda-kelompok">Kelompok Masyarakat</div>${kelompokItems.join("")}`;
    }
    if (infraItems.length === 0 && kelompokItems.length === 0) {
        html += `<div class="text-muted small">Tidak ada layer yang aktif.</div>`;
    }

    div.innerHTML = html;
}
renderLegendaPeta();

map.on("overlayadd", renderLegendaPeta);
map.on("overlayremove", renderLegendaPeta);

// Panel Samping & Resizer
const workspaceEl = document.querySelector(".workspace");
const sidePanelEl = document.getElementById("panel-atribut");
const panelResizerEl = document.getElementById("panel-resizer");
const togglePanelBtn = document.getElementById("toggle-panel-btn");
const tutupPanelBtn = document.getElementById("tutup-panel-btn");
const togglePanelLabel = document.getElementById("toggle-panel-label");
const floatingOpenPanelBtn = document.getElementById("floating-open-panel-btn");

function sinkronkanFloatingOpenPanel() {
    if (!floatingOpenPanelBtn || !workspaceEl) return;
    const panelTertutup = workspaceEl.classList.contains("panel-collapsed");
    const sedangFullscreen = Boolean(document.fullscreenElement);
    floatingOpenPanelBtn.hidden = !(panelTertutup || sedangFullscreen);
}

function setPanelTerbuka(terbuka) {
    if (!workspaceEl) return;
    workspaceEl.classList.toggle("panel-collapsed", !terbuka);

    if (terbuka && sidePanelEl) {
        sidePanelEl.style.display = "flex";
    } else if (!terbuka && sidePanelEl && window.innerWidth > 768) {
        sidePanelEl.style.display = "none";
    } else if (sidePanelEl) {
        sidePanelEl.style.display = "flex";
    }

    if (togglePanelBtn) {
        togglePanelBtn.setAttribute("aria-expanded", String(terbuka));
    }
    if (togglePanelLabel) {
        togglePanelLabel.textContent = terbuka ? "Sembunyikan Panel" : "Tampilkan Panel";
    }

    sinkronkanFloatingOpenPanel();
    setTimeout(() => map.invalidateSize(), 60);
}

togglePanelBtn?.addEventListener("click", () => {
    const sedangTerbuka = !workspaceEl?.classList.contains("panel-collapsed");
    setPanelTerbuka(!sedangTerbuka);
});

tutupPanelBtn?.addEventListener("click", () => setPanelTerbuka(false));

floatingOpenPanelBtn?.addEventListener("click", () => {
    if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
    }
    setPanelTerbuka(true);
});

document.addEventListener("fullscreenchange", () => {
    sinkronkanFloatingOpenPanel();
    setTimeout(() => map.invalidateSize(), 100);
});

window.addEventListener("resize", () => {
    if (!sidePanelEl || !workspaceEl) return;
    const tertutup = workspaceEl.classList.contains("panel-collapsed");
    if (window.innerWidth > 768) {
        sidePanelEl.style.display = tertutup ? "none" : "flex";
    } else {
        sidePanelEl.style.display = "flex";
    }
    sinkronkanFloatingOpenPanel();
    map.invalidateSize();
});

sinkronkanFloatingOpenPanel();

const filterAktifBadge = document.getElementById("filter-aktif-badge");
const resetFilterAtributBtn = document.getElementById("reset-filter-atribut");

if (panelResizerEl && sidePanelEl && workspaceEl) {
    let sedangMenarik = false;

    panelResizerEl.addEventListener("mousedown", (e) => {
        if (window.innerWidth <= 768 || workspaceEl.classList.contains("panel-collapsed")) return;
        e.preventDefault();
        sedangMenarik = true;
        document.body.classList.add("is-resizing");
    });

    window.addEventListener("mousemove", (e) => {
        if (!sedangMenarik) return;
        const rect = workspaceEl.getBoundingClientRect();
        const lebarBaru = Math.min(LEBAR_PANEL_MAX, Math.max(LEBAR_PANEL_MIN, e.clientX - rect.left));
        sidePanelEl.style.width = `${lebarBaru}px`;
        map.invalidateSize();
    });

    window.addEventListener("mouseup", () => {
        if (!sedangMenarik) return;
        sedangMenarik = false;
        document.body.classList.remove("is-resizing");
        map.invalidateSize();
    });
}

// Elemen Tabel Terpadu, Pencarian Global & Filter Jalan (Tanpa Paginasi)
const tabelBody = document.getElementById("tabel-jalan-body");
const statusData = document.getElementById("status-data");
const infoTabel = document.getElementById("info-tabel");
const selectKategoriData = document.getElementById("filter-kategori-data");
const inputCariJalan = document.getElementById("cari-jalan");
const tombolResetCari = document.getElementById("reset-cari-jalan");
const selectJnsJln = document.getElementById("filter-jns-jln");
const selectKapasitas = document.getElementById("filter-kapasitas");
const selectArah = document.getElementById("filter-arah");
const selectPerkerasan = document.getElementById("filter-perkerasan");
const selectKondisi = document.getElementById("filter-kondisi");
const selectWarnai = document.getElementById("warnai-berdasarkan");

let semuaDataJalan = [];
let dataJalanTersaring = [];
let semuaDataUmum = [];
let dataGabunganTersaring = [];
let kunciFiturAktif = null;
let layerTerpilih = null;
let timerFilter = null;

function setStatus(pesan, tipe = "info") {
    if (!statusData) return;
    statusData.textContent = pesan;
    statusData.className = tipe === "sukses"
        ? "meta-dataset sukses"
        : tipe === "error"
            ? "status-peta error"
            : "meta-dataset info";
}

function setInfoTabel(pesan, tipe = "info") {
    if (!infoTabel) return;
    infoTabel.textContent = pesan;
    infoTabel.className = tipe === "peringatan"
        ? "status-peta peringatan"
        : tipe === "error"
            ? "status-peta error"
            : "meta-ringkas";
}

function tentukanAtributTematikAktif() {
    return selectWarnai?.value || null;
}

function ambilNilaiAtributItem(item, namaAtribut) {
    switch (namaAtribut) {
        case "JNS_JLN": return item.jnsJln;
        case "KAPASITAS": return item.kapasitas;
        case "ARAH": return item.arah;
        case "PERKERASAN": return item.perkerasan;
        case "KONDISI": return item.kondisi;
        default: return "-";
    }
}

function bangunPetaTematik(items, namaAtribut) {
    const mapWarna = new Map();
    if (!namaAtribut) return mapWarna;

    const kamusTetap = WARNA_TEMATIK_ATRIBUT[namaAtribut] || {};
    let idxCadangan = 0;

    items.forEach((item) => {
        const nilai = ambilNilaiAtributItem(item, namaAtribut);
        if (!mapWarna.has(nilai)) {
            if (kamusTetap[nilai]) {
                mapWarna.set(nilai, kamusTetap[nilai]);
            } else {
                mapWarna.set(nilai, PALET_CADANGAN[idxCadangan % PALET_CADANGAN.length]);
                idxCadangan += 1;
            }
        }
    });
    return mapWarna;
}

function getWarnaDasarItem(item) {
    if (atributTematikAktif) {
        const nilai = ambilNilaiAtributItem(item, atributTematikAktif);
        return petaWarnaTematik.get(nilai) || WARNA_JALAN;
    }
    return WARNA_JALAN;
}

function setStyleNormal(layer, tampil = true, warnaDasar = WARNA_JALAN) {
    if (layer && layer.setStyle) {
        layer.setStyle({
            color: warnaDasar,
            weight: tampil ? 3 : 0,
            opacity: tampil ? 0.92 : 0
        });
    }
}

function setStyleHighlight(layer) {
    if (layer && layer.setStyle) {
        layer.setStyle({ color: WARNA_JALAN_HOVER, weight: 5, opacity: 1 });
    }
}

function setInteraksiItem(item, aktif) {
    if (item.layer && item.layer._path) {
        item.layer._path.style.pointerEvents = aktif ? "auto" : "none";
    }
    if (!aktif && item.layer?.isPopupOpen && item.layer.isPopupOpen()) {
        item.layer.closePopup();
    }
}

function sinkronkanStyleLayerDenganFilter(setCocok) {
    atributTematikAktif = tentukanAtributTematikAktif();
    petaWarnaTematik = bangunPetaTematik(semuaDataJalan, atributTematikAktif);

    semuaDataJalan.forEach((item) => {
        const cocok = setCocok.has(item);
        const warnaDasar = getWarnaDasarItem(item);

        if (item.layer === layerTerpilih && cocok) {
            setStyleHighlight(item.layer);
        } else {
            setStyleNormal(item.layer, cocok, warnaDasar);
        }
        setInteraksiItem(item, cocok);
    });

    const adaFilter = Boolean(
        selectJnsJln?.value || selectKapasitas?.value || selectArah?.value ||
        selectPerkerasan?.value || selectKondisi?.value
    );
    if (filterAktifBadge) filterAktifBadge.hidden = !adaFilter;

    renderLegendaPeta();
}

function pilihLayerJalan(layer) {
    if (layerTerpilih && layerTerpilih !== layer) {
        const itemSebelumnya = semuaDataJalan.find((d) => d.layer === layerTerpilih);
        if (itemSebelumnya) {
            const cocokSebelumnya = dataJalanTersaring.includes(itemSebelumnya);
            const warnaSebelumnya = getWarnaDasarItem(itemSebelumnya);
            setStyleNormal(layerTerpilih, cocokSebelumnya, warnaSebelumnya);
        }
    }
    layerTerpilih = layer || null;
    if (layerTerpilih && layerTerpilih.setStyle) {
        setStyleHighlight(layerTerpilih);
    }
}

function lepaskanPilihanJalan() {
    if (layerTerpilih) {
        const itemSebelumnya = semuaDataJalan.find((d) => d.layer === layerTerpilih);
        if (itemSebelumnya) {
            const cocokSebelumnya = dataJalanTersaring.includes(itemSebelumnya);
            const warnaSebelumnya = getWarnaDasarItem(itemSebelumnya);
            setStyleNormal(layerTerpilih, cocokSebelumnya, warnaSebelumnya);
        }
        layerTerpilih = null;
    }
    kunciFiturAktif = null;
    tabelBody?.querySelectorAll("tr.aktif-baris").forEach((tr) => tr.classList.remove("aktif-baris"));
}

function jarakTitikKeSegmenPx(titikPx, aPx, bPx) {
    const dx = bPx.x - aPx.x;
    const dy = bPx.y - aPx.y;
    const panjangKuadrat = dx * dx + dy * dy;
    if (panjangKuadrat === 0) return titikPx.distanceTo(aPx);
    let t = ((titikPx.x - aPx.x) * dx + (titikPx.y - aPx.y) * dy) / panjangKuadrat;
    t = Math.max(0, Math.min(1, t));
    const proyeksi = L.point(aPx.x + t * dx, aPx.y + t * dy);
    return titikPx.distanceTo(proyeksi);
}

function jarakLayerGarisKeLatLngPx(layer, latlng) {
    if (!layer || typeof layer.getLatLngs !== "function") return Infinity;
    const titikKlikPx = map.latLngToLayerPoint(latlng);
    let jarakMinimum = Infinity;

    const prosesRantai = (rantai) => {
        if (!Array.isArray(rantai) || rantai.length === 0) return;
        if (Array.isArray(rantai[0])) {
            rantai.forEach(prosesRantai);
            return;
        }
        for (let i = 0; i < rantai.length - 1; i += 1) {
            const p1 = rantai[i];
            const p2 = rantai[i + 1];
            if (!p1 || !p2 || typeof p1.lat !== "number" || typeof p2.lat !== "number") continue;
            const d = jarakTitikKeSegmenPx(
                titikKlikPx,
                map.latLngToLayerPoint(p1),
                map.latLngToLayerPoint(p2)
            );
            if (d < jarakMinimum) jarakMinimum = d;
        }
    };

    prosesRantai(layer.getLatLngs());
    return jarakMinimum;
}

function cariRuasJalanTerdekat(latlng, maksJarakPx = TOLERANSI_KLIK_JALAN_PX) {
    let terbaik = null;
    let jarakTerbaik = maksJarakPx;

    dataJalanTersaring.forEach((item) => {
        if (!item.layer) return;
        if (typeof item.layer.eachLayer === "function") {
            item.layer.eachLayer((subLayer) => {
                const d = jarakLayerGarisKeLatLngPx(subLayer, latlng);
                if (d <= jarakTerbaik) {
                    jarakTerbaik = d;
                    terbaik = item;
                }
            });
        } else {
            const d = jarakLayerGarisKeLatLngPx(item.layer, latlng);
            if (d <= jarakTerbaik) {
                jarakTerbaik = d;
                terbaik = item;
            }
        }
    });
    return terbaik;
}

function pilihDanBukaPopupJalan(itemData, latlng) {
    if (!itemData || !itemData.layer) return;
    pilihLayerJalan(itemData.layer);
    kunciFiturAktif = itemData.rowKey;
    renderTabelGabungan();

    const lokasiPopup = latlng || (itemData.layer.getBounds && itemData.layer.getBounds().isValid()
        ? itemData.layer.getBounds().getCenter()
        : null);
    if (lokasiPopup) {
        itemData.layer.openPopup(lokasiPopup);
    } else {
        itemData.layer.openPopup();
    }
}

map.on("click", (event) => {
    const ruasTerdekat = map.hasLayer(layerJalan)
        ? cariRuasJalanTerdekat(event.latlng, TOLERANSI_KLIK_JALAN_PX)
        : null;

    if (ruasTerdekat) {
        pilihDanBukaPopupJalan(ruasTerdekat, event.latlng);
        return;
    }
    lepaskanPilihanJalan();
});

function fokusKeLayer(layer) {
    if (!layer) return;
    pilihLayerJalan(semuaDataJalan.some((d) => d.layer === layer) ? layer : null);

    if (window.innerWidth <= 768) {
        setPanelTerbuka(false);
    }

    setTimeout(() => {
        map.invalidateSize();
        if (layer.getBounds && layer.getBounds().isValid()) {
            map.fitBounds(layer.getBounds(), { padding: [30, 30], maxZoom: 18 });
        } else if (layer.getLatLng) {
            map.setView(layer.getLatLng(), Math.max(map.getZoom(), 18));
        }
        if (layer.openPopup) {
            layer.openPopup();
        }
    }, 120);
}

function renderTabelGabungan() {
    if (!tabelBody) return;

    const totalCocok = dataGabunganTersaring.length;
    const totalSemua = semuaDataJalan.length + semuaDataUmum.length;
    tabelBody.innerHTML = "";

    if (totalCocok === 0) {
        const trKosong = document.createElement("tr");
        trKosong.innerHTML = `<td colspan="4">Tidak ada data yang cocok. Ubah kata kunci, kategori, atau filter.</td>`;
        tabelBody.appendChild(trKosong);
    } else {
        const fragment = document.createDocumentFragment();
        dataGabunganTersaring.forEach((item) => {
            const tr = document.createElement("tr");
            tr.style.cursor = "pointer";
            tr.dataset.rowKey = item.rowKey;
            if (item.rowKey === kunciFiturAktif) tr.classList.add("aktif-baris");

            const adaFoto = Boolean(normalisasiUrlFoto(item.foto));
            tr.innerHTML = `
                <td class="col-nowrap"><span class="badge-kat">${escapeHTML(NAMA_WARGA[item.kategori] || item.kategori)}</span></td>
                <td class="col-nowrap"><strong>${escapeHTML(item.nama)}</strong></td>
                <td class="col-ket">${escapeHTML(item.keterangan)}</td>
                <td class="col-nowrap">${adaFoto ? `<img src="${escapeHTML(normalisasiUrlFoto(item.foto))}" alt="" loading="lazy" onerror="this.remove()">` : ""}</td>
            `;
            fragment.appendChild(tr);
        });
        tabelBody.appendChild(fragment);
    }

    if (totalCocok === 0) {
        setInfoTabel("Tidak ada data yang cocok.", "peringatan");
    } else {
        const ketFilter = totalCocok !== totalSemua ? ` (dari ${totalSemua} total data)` : "";
        setInfoTabel(`Menampilkan seluruh ${totalCocok} data${ketFilter}.`);
    }
}

function terapkanFilter(kataKunci) {
    const q = String(kataKunci ?? inputCariJalan?.value ?? "").trim().toLowerCase();
    const katDipilih = selectKategoriData?.value || "";
    const valJns = selectJnsJln?.value || "";
    const valKapasitas = selectKapasitas?.value || "";
    const valArah = selectArah?.value || "";
    const valPerkerasan = selectPerkerasan?.value || "";
    const valKondisi = selectKondisi?.value || "";

    const adaFilterJalanKhusus = Boolean(valJns || valKapasitas || valArah || valPerkerasan || valKondisi);

    dataJalanTersaring = semuaDataJalan.filter((item) => {
        if (temaAktif !== "bangun" || (katDipilih && katDipilih !== "Jalan")) return false;
        if (valJns && item.jnsJln !== valJns) return false;
        if (valKapasitas && item.kapasitas !== valKapasitas) return false;
        if (valArah && item.arah !== valArah) return false;
        if (valPerkerasan && item.perkerasan !== valPerkerasan) return false;
        if (valKondisi && item.kondisi !== valKondisi) return false;
        if (q && !item.teksCari.includes(q)) return false;
        return true;
    });

    const umumTersaring = semuaDataUmum.filter((item) => {
        if (adaFilterJalanKhusus || !TEMA[temaAktif].kategori.includes(item.kategori)) return false;
        if (katDipilih && item.kategori !== katDipilih) return false;
        if (q && !item.teksCari.includes(q)) return false;
        return true;
    });

    dataGabunganTersaring = [...dataJalanTersaring, ...umumTersaring];

    const tampil = new Set(umumTersaring);
    semuaDataUmum.forEach((d) => {
        if (!d.induk || d.kategori.startsWith("Batas")) return;
        if (tampil.has(d)) d.induk.addLayer(d.layer); else d.induk.removeLayer(d.layer);
    });
    renderRingkasan();

    sinkronkanStyleLayerDenganFilter(new Set(dataJalanTersaring));
    renderTabelGabungan();
}

function perbaruiStatusRingkas() {
    setStatus(
        `${semuaDataJalan.length} ruas jalan • ${semuaDataUmum.length} titik/area layer lain • Muja Muju`,
        "sukses"
    );
}

[selectKategoriData, selectJnsJln, selectKapasitas, selectArah, selectPerkerasan, selectKondisi, selectWarnai].forEach((sel) => {
    sel?.addEventListener("change", () => terapkanFilter());
});

resetFilterAtributBtn?.addEventListener("click", () => {
    if (selectJnsJln) selectJnsJln.value = "";
    if (selectKapasitas) selectKapasitas.value = "";
    if (selectArah) selectArah.value = "";
    if (selectPerkerasan) selectPerkerasan.value = "";
    if (selectKondisi) selectKondisi.value = "";
    if (selectWarnai) selectWarnai.value = "";
    terapkanFilter();
});

tabelBody?.addEventListener("click", (event) => {
    const baris = event.target.closest("tr");
    if (!baris || !baris.dataset.rowKey) return;
    const kunciDipilih = baris.dataset.rowKey;
    kunciFiturAktif = kunciDipilih;

    tabelBody.querySelectorAll("tr").forEach((tr) => {
        tr.classList.toggle("aktif-baris", tr.dataset.rowKey === kunciDipilih);
    });

    const itemCocok = dataGabunganTersaring.find((d) => d.rowKey === kunciDipilih);
    if (itemCocok) fokusKeLayer(itemCocok.layer);
});

inputCariJalan?.addEventListener("input", (event) => {
    clearTimeout(timerFilter);
    const nilai = event.target.value;
    timerFilter = setTimeout(() => terapkanFilter(nilai), 150);
});

tombolResetCari?.addEventListener("click", () => {
    clearTimeout(timerFilter);
    if (inputCariJalan) inputCariJalan.value = "";
    if (selectKategoriData) selectKategoriData.value = "";
    if (selectJnsJln) selectJnsJln.value = "";
    if (selectKapasitas) selectKapasitas.value = "";
    if (selectArah) selectArah.value = "";
    if (selectPerkerasan) selectPerkerasan.value = "";
    if (selectKondisi) selectKondisi.value = "";
    if (selectWarnai) selectWarnai.value = "";
    lepaskanPilihanJalan();
    terapkanFilter("");
    inputCariJalan?.focus();
});

// Pemuat Layer Umum (SAH, SPAH, Fasum, CCTV, PJU, Kelompok Budaya, Bank Sampah, Gapoktan, PAUD & Posyandu, Batas RW & Kampung)
function muatLayerUmum(url, config) {
    const {
        targetLayer,
        categoryLabel,
        pane = "paneTitik",
        isPoint = false,
        styleFn = null,
        pointColor = "#ef4444",
        sesuaikanBoundsJikaKosong = false
    } = config;

    fetch(url)
        .then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status} pada ${url}`);
            return res.json();
        })
        .then((geojsonData) => {
            targetLayer.clearLayers();
            let urutUmum = 0;

            const layer = L.geoJSON(geojsonData, {
                pane,
                style: styleFn || (() => ({
                    color: pointColor,
                    weight: 3,
                    opacity: 0.9,
                    fillColor: pointColor,
                    fillOpacity: 0.12
                })),
                pointToLayer: (feature, latlng) => {
                    if (!isPoint) return null;
                    return L.circleMarker(latlng, {
                        pane,
                        radius: 8,
                        fillColor: pointColor,
                        color: "#0f172a",
                        weight: 1.5,
                        opacity: 1,
                        fillOpacity: 0.92
                    });
                },
                onEachFeature: (feature, featLayer) => {
                    urutUmum += 1;
                    const props = feature.properties || {};
                    const judul = ambilPropertiPertama(
                        props,
                        ["Nama", "nama", "NAMA", "NAMOBJ", "REMARK", "rw", "RW", "KAMPUNG", "kampung", "ID", "id"],
                        `${categoryLabel} #${urutUmum}`
                    );
                    const ketSingkat = ambilPropertiPertama(
                        props,
                        ["KETERANGAN", "keterangan", "KET", "ket", "RW", "rw", "ALAMAT", "alamat", "KONDISI", "kondisi", "JENIS", "jenis"],
                        categoryLabel
                    );
                    const fotoUrl = ambilPropertiPertama(
                        props,
                        ["foto", "FOTO", "Foto", "foto_url", "FOTO_URL", "photo", "PHOTO", "gambar", "GAMBAR"],
                        ""
                    );

                    featLayer.bindPopup(
                        bangunPopupAtributLengkap(categoryLabel, judul, props, fotoUrl),
                        { maxWidth: 320 }
                    );

                    if (!isPoint && featLayer.setStyle) {
                        const styleAwal = typeof styleFn === "function"
                            ? styleFn(feature)
                            : { color: pointColor, weight: 3, opacity: 0.9, fillOpacity: 0.12 };

                        featLayer.on("mouseover", () => {
                            featLayer.setStyle({ weight: (styleAwal.weight || 3) + 2, opacity: 1 });
                        });
                        featLayer.on("mouseout", () => {
                            featLayer.setStyle(styleAwal);
                        });
                    }

                    const semuaNilaiTeks = Object.values(props)
                        .map((v) => bersihkanNilai(v, ""))
                        .filter(Boolean)
                        .join(" ");

                    semuaDataUmum.push({
                        rowKey: `umum::${categoryLabel}::${urutUmum}`,
                        kategori: categoryLabel,
                        nama: judul,
                        keterangan: ketSingkat,
                        foto: fotoUrl,
                        layer: featLayer,
                        teksCari: `${categoryLabel} ${judul} ${ketSingkat} ${semuaNilaiTeks}`.toLowerCase()
                    });
                }
            });

            layer.addTo(targetLayer);
            semuaDataUmum.forEach((d) => { if (d.kategori === categoryLabel) d.induk = layer; });

            if (sesuaikanBoundsJikaKosong && !boundsJalanTerakhir && layer.getBounds && layer.getBounds().isValid()) {
                map.fitBounds(layer.getBounds(), { padding: [20, 20], maxZoom: ZOOM_AWAL_MAKSIMAL });
            }

            perbaruiStatusRingkas();
            terapkanFilter(inputCariJalan ? inputCariJalan.value : "");
        })
        .catch((err) => {
            console.warn(`Layer ${url} belum dimuat:`, err.message);
        });
}

// Pemuat Khusus Jaringan Jalan
function muatJalanGeoJSON(url) {
    fetch(url)
        .then((response) => {
            if (!response.ok) throw new Error(`Gagal memuat ${url} (HTTP ${response.status})`);
            return response.json();
        })
        .then((geojsonData) => {
            layerJalan.clearLayers();
            lepaskanPilihanJalan();
            semuaDataJalan = [];
            let nomorUrut = 0;

            const geoLayer = L.geoJSON(geojsonData, {
                pane: "paneGaris",
                interactive: false,
                style: () => ({
                    color: WARNA_JALAN,
                    weight: 3,
                    opacity: 0.92,
                    interactive: false
                }),
                onEachFeature: (feature, layer) => {
                    nomorUrut += 1;
                    const props = feature.properties || {};

                    const idNilai = ambilPropertiPertama(props, ["ID", "id", "OBJECTID", "fid"], String(nomorUrut));
                    const rowKey = `jalan::${nomorUrut}::${idNilai}`;
                    const namaJln = ambilPropertiPertama(props, ["NAMA_JLN", "nama_jln", "Nama", "nama", "name"]);
                    const jnsJln = ambilPropertiPertama(props, ["JNS_JLN", "jns_jln", "jenis_jalan"]);
                    const panjangM = ambilPropertiPertama(props, ["PANJANG_M", "panjang_m", "panjang"]);
                    const kapasitas = ambilPropertiPertama(props, ["KAPASITAS", "kapasitas", "akses"]);
                    const perkerasan = ambilPropertiPertama(props, ["PERKERASAN", "perkerasan", "jenis_perkerasan"]);
                    const arah = ambilPropertiPertama(props, ["ARAH", "arah"]);
                    const kondisi = ambilPropertiPertama(props, ["KONDISI", "kondisi", "Kondisi"]);
                    const tahunPerbaikan = ambilPropertiPertama(
                        props,
                        ["THN_PERBAIKAN", "thn_perbaikan", "TAHUN_PERBAIKAN", "tahun_perbaikan", "tahun"]
                    );
                    const fotoUrl = ambilPropertiPertama(
                        props,
                        ["FOTO", "foto", "Foto", "FOTO_URL", "foto_url", "photo", "gambar"],
                        ""
                    );

                    const ringkasanHtml =
                        `<div class="popup-fitur">` +
                            `<span class="popup-kategori">Jaringan Jalan</span>` +
                            `<strong class="popup-judul">${escapeHTML(namaJln)}</strong>` +
                            `ID: ${escapeHTML(idNilai)}<br>` +
                            `Jenis Jalan: ${escapeHTML(labelNilai("JNS_JLN", jnsJln))}<br>` +
                            `Panjang: ${escapeHTML(panjangM)}${panjangM === "-" ? "" : " m"}<br>` +
                            `Akses Kendaraan: ${escapeHTML(kapasitas)}<br>` +
                            `Perkerasan: ${escapeHTML(labelNilai("PERKERASAN", perkerasan))}<br>` +
                            `Arah: ${escapeHTML(labelNilai("ARAH", arah))}<br>` +
                            `Kondisi: ${escapeHTML(labelNilai("KONDISI", kondisi))}<br>` +
                            `Tahun Perbaikan: ${escapeHTML(tahunPerbaikan)}` +
                            renderBlokFotoPopup(fotoUrl, namaJln) +
                        `</div>`;

                    layer.bindPopup(ringkasanHtml, { maxWidth: 320 });

                    const ketJalan = [
                        labelNilai("PERKERASAN", perkerasan),
                        panjangM !== "-" ? `${panjangM} m` : "",
                        kondisi !== "-" ? `Kondisi: ${labelNilai("KONDISI", kondisi)}` : ""
                    ].filter(Boolean).join(" • ") || "-";

                    const itemData = {
                        rowKey,
                        kategori: "Jalan",
                        nama: namaJln,
                        keterangan: ketJalan,
                        id: idNilai,
                        namaJln,
                        jnsJln,
                        panjangM,
                        kapasitas,
                        perkerasan,
                        arah,
                        kondisi,
                        tahunPerbaikan,
                        foto: fotoUrl,
                        layer,
                        teksCari: [
                            "jalan", idNilai, namaJln, jnsJln, panjangM, kapasitas,
                            perkerasan, arah, kondisi, tahunPerbaikan, ketJalan,
                            labelNilai("JNS_JLN", jnsJln),
                            labelNilai("PERKERASAN", perkerasan),
                            labelNilai("ARAH", arah),
                            labelNilai("KONDISI", kondisi)
                        ].join(" ").toLowerCase()
                    };

                    layer.on("mouseover", () => setStyleHighlight(layer));
                    layer.on("mouseout", () => {
                        if (layer !== layerTerpilih) {
                            const cocok = dataJalanTersaring.includes(itemData);
                            setStyleNormal(layer, cocok, getWarnaDasarItem(itemData));
                        }
                    });

                    semuaDataJalan.push(itemData);
                }
            });

            geoLayer.addTo(layerJalan);

            if (geoLayer.getBounds && geoLayer.getBounds().isValid()) {
                boundsJalanTerakhir = geoLayer.getBounds();
                map.fitBounds(boundsJalanTerakhir, {
                    padding: [20, 20],
                    maxZoom: ZOOM_AWAL_MAKSIMAL
                });
            }

            perbaruiStatusRingkas();
            terapkanFilter(inputCariJalan ? inputCariJalan.value : "");
        })
        .catch((err) => {
            console.error(err);
            setStatus(`Data jalan gagal dimuat (${err.message}). Pastikan dijalankan lewat local server.`, "error");
            setInfoTabel("Tabel kosong karena data jalan gagal dimuat.", "error");
        });
}

// Eksekusi Pemuatan Seluruh GeoJSON di Folder data/
muatJalanGeoJSON("data/jalan-muja-muju.geojson");

muatLayerUmum("data/sah.geojson", {
    targetLayer: layerSah,
    categoryLabel: "SAH",
    pane: "paneGaris",
    styleFn: () => ({ color: "#06b6d4", weight: 3, opacity: 0.92 })
});

muatLayerUmum("data/spah.geojson", {
    targetLayer: layerSpah,
    categoryLabel: "SPAH",
    isPoint: true,
    pointColor: "#0284c7"
});

muatLayerUmum("data/fasum.geojson", {
    targetLayer: layerFasum,
    categoryLabel: "Fasilitas Umum",
    isPoint: true,
    pointColor: "#ef4444"
});

muatLayerUmum("data/cctv.geojson", {
    targetLayer: layerCctv,
    categoryLabel: "CCTV",
    isPoint: true,
    pointColor: "#111827"
});

muatLayerUmum("data/pju.geojson", {
    targetLayer: layerPju,
    categoryLabel: "PJU",
    isPoint: true,
    pointColor: "#facc15"
});

muatLayerUmum("data/kelompok_budaya.geojson", {
    targetLayer: layerKelBudaya,
    categoryLabel: "Kelompok Budaya",
    isPoint: true,
    pointColor: "#9333ea"
});

muatLayerUmum("data/banksampah.geojson", {
    targetLayer: layerBankSampah,
    categoryLabel: "Bank Sampah",
    isPoint: true,
    pointColor: "#15803d"
});

muatLayerUmum("data/gapoktan.geojson", {
    targetLayer: layerGapoktan,
    categoryLabel: "Gapoktan",
    isPoint: true,
    pointColor: "#b45309"
});

muatLayerUmum("data/paud_posyandu.geojson", {
    targetLayer: layerPaud,
    categoryLabel: "PAUD & Posyandu",
    isPoint: true,
    pointColor: "#ec4899"
});

muatLayerUmum("data/batas_rw.geojson", {
    targetLayer: layerBatasRW,
    categoryLabel: "Batas RW",
    pane: "paneBatas",
    styleFn: () => ({
        color: "#2563eb",
        weight: 2,
        fillColor: "#3b82f6",
        fillOpacity: 0.05
    })
});

muatLayerUmum("data/batas_kampung.geojson", {
    targetLayer: layerBatasKampung,
    categoryLabel: "Batas Kampung",
    pane: "paneBatas",
    sesuaikanBoundsJikaKosong: true,
    styleFn: () => ({
        color: "#16a34a",
        weight: 2.5,
        dashArray: "6 4",
        fillColor: "#22c55e",
        fillOpacity: 0.05
    })
});

// Fitur Timbal Balik: Kontak, Masukan & Usulan Data
const openKontakBtn = document.getElementById("open-kontak-btn");
const modalKontakEl = document.getElementById("modalKontak");
const formKontak = document.getElementById("form-kontak");
const kontakNama = document.getElementById("kontak-nama");
const kontakEmail = document.getElementById("kontak-email");
const kontakTopik = document.getElementById("kontak-topik");
const kontakLokasi = document.getElementById("kontak-lokasi");
const kontakPesan = document.getElementById("kontak-pesan");
const kontakFeedback = document.getElementById("kontak-feedback");
const kirimEmailBtn = document.getElementById("kirim-email-btn");

const modalKontakInstance = modalKontakEl && window.bootstrap?.Modal
    ? new window.bootstrap.Modal(modalKontakEl)
    : null;

openKontakBtn?.addEventListener("click", () => {
    kontakFeedback?.classList.add("d-none");
    modalKontakInstance?.show();
});

// Mengembalikan isi pesan, atau null bila form belum lengkap
function susunPesan() {
    formKontak.classList.add("was-validated");
    if (!formKontak.checkValidity()) return null;
    return `Nama: ${kontakNama.value}\nEmail: ${kontakEmail.value || "-"}\nBidang: ${kontakTopik.value}\nLokasi: ${kontakLokasi.value || "-"}\n\nPesan:\n${kontakPesan.value}`;
}

function tampilkanInfo(teks) {
    kontakFeedback.textContent = teks;
    kontakFeedback.classList.remove("d-none");
}

formKontak?.addEventListener("submit", (e) => {
    e.preventDefault();
    const isi = susunPesan();
    if (!isi) return;
    window.open(`https://wa.me/${NOMOR_WA}?text=${encodeURIComponent("[Tuwanggana Muja Muju]\n" + isi)}`, "_blank", "noopener");
    tampilkanInfo("WhatsApp dibuka. Tekan tombol kirim di sana untuk menyelesaikan.");
});

kirimEmailBtn?.addEventListener("click", () => {
    const isi = susunPesan();
    if (!isi) return;
    const subjek = encodeURIComponent(`[Tuwanggana Muja Muju] ${kontakTopik.value}`);
    window.location.href = `mailto:${EMAIL_TUJUAN}?subject=${subjek}&body=${encodeURIComponent(isi)}`;
    tampilkanInfo(`Aplikasi email dibuka. Tekan kirim di sana. Jika tidak terbuka, kirim manual ke ${EMAIL_TUJUAN}.`);
});

// ===== Tema & ringkasan =====
var TEMA = {
    bangun: { judul: "Pembangunan", warna: "#33383d", kategori: ["Jalan","SAH","SPAH","Fasilitas Umum","CCTV","PJU"], layer: [layerJalan,layerSah,layerSpah,layerFasum,layerCctv,layerPju] },
    budaya: { judul: "Sosial Budaya", warna: "#33383d", kategori: ["Kelompok Budaya"], layer: [layerKelBudaya] },
    daya: { judul: "Pemberdayaan", warna: "#33383d", kategori: ["Bank Sampah","Gapoktan","PAUD & Posyandu"], layer: [layerBankSampah,layerGapoktan,layerPaud] }
};
var temaAktif = "bangun";

function renderRingkasan() {
    const el = document.getElementById("ringkasan");
    const t = TEMA[temaAktif];
    const jumlah = (k) => k === "Jalan" ? semuaDataJalan.length : semuaDataUmum.filter((d) => d.kategori === k).length;
    let catatan = "";
    if (temaAktif === "bangun" && semuaDataJalan.length) {
        const rusak = semuaDataJalan.filter((d) => d.kondisi.startsWith("Rusak")).length;
        const kosong = semuaDataJalan.filter((d) => d.kondisi === "-").length;
        catatan = `<p>${rusak} dari ${semuaDataJalan.length} ruas jalan tercatat rusak. ${kosong} ruas belum ada data kondisi.</p>`;
    }
    el.innerHTML = `<h3>${t.judul}</h3><div class="angka">` + t.kategori.map((k) =>
        `<button type="button" data-kat="${escapeHTML(k)}" aria-pressed="${selectKategoriData.value === k}"><b>${jumlah(k)}</b>${escapeHTML(NAMA_WARGA[k])}</button>`
    ).join("") + `</div>${catatan}`;
}

function setTema(kunci) {
    temaAktif = kunci;
    Object.entries(TEMA).forEach(([k, t]) => t.layer.forEach((l) => k === kunci ? map.addLayer(l) : map.removeLayer(l)));
    map.closePopup();
    lepaskanPilihanJalan();
    [selectKategoriData, selectJnsJln, selectKapasitas, selectArah, selectPerkerasan, selectKondisi, selectWarnai, inputCariJalan].forEach((s) => { s.value = ""; });
    Array.from(selectKategoriData.options).forEach((o) => { o.hidden = Boolean(o.value) && !TEMA[kunci].kategori.includes(o.value); });
    document.querySelector(".panel-filter").hidden = kunci !== "bangun";
    document.body.style.setProperty("--tema", TEMA[kunci].warna);
    document.querySelectorAll("[data-tema]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tema === kunci)));
    terapkanFilter("");
}

document.querySelectorAll("[data-tema]").forEach((b) => b.addEventListener("click", () => { setTema(b.dataset.tema); setPanelTerbuka(true); }));
document.getElementById("ringkasan").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kat]");
    if (!b) return;
    selectKategoriData.value = selectKategoriData.value === b.dataset.kat ? "" : b.dataset.kat;
    terapkanFilter();
});
map.removeLayer(layerBatasRW);
setTema("bangun");
