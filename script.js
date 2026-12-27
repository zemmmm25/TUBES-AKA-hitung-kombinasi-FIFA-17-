// =====================================================================
// FOOTBALL ANALYZER - Tugas Besar AKA
// Membandingkan algoritma ITERATIF vs REKURSIF untuk menghitung
// kombinasi C(n, r) = n! / (r! (n-r)!) berbasis faktorial.
// Penanda: [BARU] = ditambahkan, [UBAH] = diubah dari kodemu.
// =====================================================================

// ---------------------------------------------------------------------
// 1. ALGORITMA UTAMA (kode asli, tidak diubah)
// ---------------------------------------------------------------------
function faktorialIteratif(n) {
    let hasil = 1;

    for (let i = 1; i <= n; i++) {
        hasil = hasil * i;
    }
    return hasil;
}
function faktorialRekursif(n){
    if (n== 0 || n == 1 ){
        return 1;
    }else{
        return faktorialRekursif(n-1) * n
    }
}
function kombinasiIteratif(n,r){
    if ((n % 1) !== 0 || r % 1 !== 0 || n < 0 || r <  0|| r > n){
        return null;
    }
    let NilaiN = 1;
    let NilaiR= 1;
    let NilaiNR = 1;

    for (let i = 1; i <= n; i++){
        NilaiN = NilaiN * i;
    }
    for (let i = 1; i <= r; i++){
        NilaiR = NilaiR * i;
    }
    let kurangFaktorial = n - r;

    for (let i = 1; i <= kurangFaktorial; i++){
        NilaiNR = NilaiNR * i;
    }
    let hasilKombinasi = NilaiN/(NilaiR*NilaiNR);
    return  hasilKombinasi;
}
function kombinasiRekursif(n,r){
    if ((n % 1) !== 0 || r % 1 !== 0 || n < 0 || r <  0|| r > n){
        return null;
    }
    let NilaiN = faktorialRekursif(n);
    let NilaiR = faktorialRekursif(r);
    let NilaiNR = faktorialRekursif(n-r);

    let hasilKombinasi = NilaiN / (NilaiR * NilaiNR);

    return hasilKombinasi;
}

// ---------------------------------------------------------------------
// 2. PENGHITUNG JUMLAH OPERASI (kode asli, tidak diubah)
//    Sekarang dipakai: hasilnya jadi kolom "Operasi" di tabel benchmark
// ---------------------------------------------------------------------
function hitungOpIteratif(n){
    let jumlahOperasi = 0
    for (let i = 1; i <= n; i++) {
    jumlahOperasi++;
    }
    return jumlahOperasi;
}
function hitungOpRekursif(n, jumlahOperasi = 0) {
    jumlahOperasi++;
    if (n == 0 || n == 1) {
        return jumlahOperasi;
    } else {
        return hitungOpRekursif(n - 1, jumlahOperasi);
    }
}

function hitungOpKombinasiIteratif(n, r) {
    let jumlahOperasi = 0;

    for (let i = 1; i <= n; i++) {
        jumlahOperasi++;
    }

    for (let i = 1; i <= r; i++) {
        jumlahOperasi++;
    }

    for (let i = 1; i <= n-r; i++) {
        jumlahOperasi++;
    }

    return jumlahOperasi;
}
function hitungOpKombinasiRekursif(n, r) {
    let operasiN = hitungOpRekursif(n);
    let operasiR = hitungOpRekursif(r);
    let operasiNR = hitungOpRekursif(n-r);

    let jumlahOperasi = operasiN + operasiR + operasiNR;

    return jumlahOperasi;
}

// ---------------------------------------------------------------------
// 3. PENGUKUR WAKTU
// ---------------------------------------------------------------------
function ukurWaktu(fungsi, n, r) {
    const jumlahPengulangan = 1000;

    const mulai = performance.now();

    for (let i = 0; i < jumlahPengulangan; i++) {
        fungsi(n, r);
    }

    const selesai = performance.now();

    return (selesai - mulai) / jumlahPengulangan;
}

// [BARU] Pembungkus ukurWaktu.
// - pemanasan 1x agar JIT browser tidak mengganggu hasil pengukuran
// - kalau rekursi terlalu dalam (stack overflow) kembalikan null
function ukurWaktuAman(fungsi, n, r) {
    try {
        fungsi(n, r); // pemanasan, tidak dihitung
        return ukurWaktu(fungsi, n, r);
    } catch (error) {
        return null;
    }
}

// [BARU] Pembungkus hitung operasi: null kalau stack overflow
function hitungOpAman(fungsi, n, r) {
    try {
        return fungsi(n, r);
    } catch (error) {
        return null;
    }
}

// ---------------------------------------------------------------------
// 4. ELEMEN HTML
// ---------------------------------------------------------------------
const tombolMuatData = document.getElementById("tombolMuatData");
const statusDataset = document.getElementById("statusDataset");
const daftarPemain = document.getElementById("daftarPemain");

const tombolHitung = document.getElementById("tombolHitung");
const inputPemain = document.getElementById("jumlahPemain");
const inputPilihan = document.getElementById("jumlahPilihan");
const metode = document.getElementById("metode");
const areaHasil = document.getElementById("hasil");

const tombolBenchmark = document.getElementById("tombolBenchmark");
const tabelWaktu = document.getElementById("tabelWaktu");
const grafikWaktu = document.getElementById("grafikWaktu");
const inputUkuran = document.getElementById("ukuranInput");                  // [BARU]
const statusBenchmark = document.getElementById("statusBenchmark");          // [BARU]
const pilihanR = document.getElementById("pilihanR");                        // [BARU]
const skalaLog = document.getElementById("skalaLog");                        // [BARU]
const tombolSkalaDataset = document.getElementById("tombolSkalaDataset");    // [BARU]

let chart = null;

let dataIteratif = [];
let dataRekursif = [];
let labelInput = [];

let dataPemain = [];     // baris 0 = header, baris 1 dst = data pemain
let totalPemain = 0;
let headerCSV = [];      // [BARU]
let indeksNama = -1;     // [BARU]
let indeksKlub = -1;     // [BARU]

// ---------------------------------------------------------------------
// 5. DATASET FIFA
// ---------------------------------------------------------------------

// [BARU] Memecah satu baris CSV, aman untuk nama yang mengandung koma ("Nama, Panjang")
function parseBarisCSV(baris) {
    const kolom = [];
    let sekarang = "";
    let dalamKutip = false;

    for (let i = 0; i < baris.length; i++) {
        const c = baris[i];
        if (c === '"') {
            if (dalamKutip && baris[i + 1] === '"') {
                sekarang += '"';
                i++;
            } else {
                dalamKutip = !dalamKutip;
            }
        } else if (c === "," && !dalamKutip) {
            kolom.push(sekarang);
            sekarang = "";
        } else {
            sekarang += c;
        }
    }
    kolom.push(sekarang);
    return kolom;
}

// [BARU] Cari nomor kolom dari nama kolom di header (tidak lagi pakai angka tebakan [1], [2], [14])
function cariIndeksKolom(nama) {
    return headerCSV.findIndex(h => h.trim().toLowerCase() === nama.toLowerCase());
}

// [BARU] Nama pemain ke-i (i mulai dari 0)
function ambilNamaPemain(i) {
    const kolom = parseBarisCSV(dataPemain[i + 1]);
    return indeksNama !== -1 ? kolom[indeksNama] : "Pemain " + (i + 1);
}

// [BARU] Escape teks agar aman dimasukkan ke innerHTML
function amanHTML(teks) {
    return String(teks).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

// [BARU] Validasi dataset: satu kali baca semua baris, lalu isi kartu Dashboard dan halaman Dataset
function tampilkanStatistikDataset() {
    const iOverall = cariIndeksKolom("Overall");
    const iID = cariIndeksKolom("ID");

    let min = Infinity;
    let max = -Infinity;
    let ditolak = 0;
    const idUnik = new Set();

    for (let i = 1; i < dataPemain.length; i++) {
        const kolom = parseBarisCSV(dataPemain[i]);

        // baris dianggap valid kalau nama ada dan Overall berupa angka (bila kolomnya ada)
        const namaAda = indeksNama === -1 || (kolom[indeksNama] || "").trim() !== "";
        const overall = Number(kolom[iOverall]);
        const overallValid = iOverall === -1 || Number.isFinite(overall);

        if (!namaAda || !overallValid) {
            ditolak++;
            continue;
        }
        if (iOverall !== -1) {
            if (overall < min) min = overall;
            if (overall > max) max = overall;
        }
        if (iID !== -1) idUnik.add(kolom[iID]);
    }

    const valid = totalPemain - ditolak;
    const rentang = (iOverall !== -1 && min !== Infinity) ? min + "-" + max : "-";
    const angka = x => x.toLocaleString("id-ID");
    const isi = (id, teks) => { document.getElementById(id).textContent = teks; };

    // Kartu di Dashboard
    isi("statPemain", angka(valid));
    isi("statPemainSub", "dari " + angka(totalPemain) + " baris dibaca");
    isi("statOverall", rentang);
    const badge = document.getElementById("statStatus");
    badge.textContent = "Valid";
    badge.className = "badge ok";
    isi("statStatusSub", ditolak + " baris ditolak");

    // Halaman Dataset: kartu ringkasan
    isi("dsBaris", angka(totalPemain));
    isi("dsValid", angka(valid));
    isi("dsIdUnik", iID !== -1 ? angka(idUnik.size) : "-");
    isi("dsDitolak", angka(ditolak));

    // Halaman Dataset: sumber dan berkas
    isi("dsKolom", headerCSV.length + " kolom");
    isi("dsRentang", rentang === "-" ? "-" : "Overall " + rentang);
    const dsStatus = document.getElementById("dsStatus");
    dsStatus.textContent = ditolak === 0 ? "Valid" : "Ada baris ditolak";
    dsStatus.className = ditolak === 0 ? "badge ok" : "badge gagal";
    isi("dsCatatanDitolak", ditolak === 0
        ? "Tidak ada baris yang ditolak. Semua baris punya nama dan nilai Overall yang valid."
        : ditolak + " baris ditolak karena nama kosong atau nilai Overall bukan angka.");

    // Halaman Dataset: tabel kolom yang dipakai
    const kolomDipakai = [
        ["ID", "Identitas unik pemain (dicek duplikasi)"],
        ["Name", "Nama pemain pada contoh susunan di kalkulator"],
        ["Club", "Klub pemain pada daftar contoh data"],
        ["Overall", "Rating pemain (rentang pada kartu Dashboard)"]
    ];
    document.getElementById("dsTabelKolom").innerHTML = kolomDipakai.map(k => {
        const ada = cariIndeksKolom(k[0]) !== -1;
        return "<tr><td>" + k[0] + "</td><td>" + k[1] + "</td><td>" +
            (ada ? "Ditemukan" : "Tidak ada") + "</td></tr>";
    }).join("");

    // Halaman Dataset: seluruh nama kolom
    isi("dsHeader", headerCSV.join(", "));
}

// [UBAH] isi handler tombol dipindah ke fungsi ini supaya bisa dipanggil otomatis saat halaman dibuka
async function muatDataset() {
    try {
        statusDataset.textContent = "Memuat dataset...";
        const response = await fetch("data/FIFA17_official_data.csv");
        const isiCSV = await response.text();

        dataPemain = isiCSV.split(/\r?\n/).filter(baris => baris.trim() !== "");
        totalPemain = dataPemain.length - 1;

        // [BARU] baca header supaya kolom Name dan Club bisa dicari berdasarkan namanya
        headerCSV = parseBarisCSV(dataPemain[0]);
        indeksNama = cariIndeksKolom("Name");
        indeksKlub = cariIndeksKolom("Club");
        console.log("Header dataset:", headerCSV);

        inputPemain.max = totalPemain;
        inputPemain.placeholder = "Maksimal " + totalPemain;

        // [UBAH] baris status yang dobel dihapus, console.log(dataPemain) dihapus
        statusDataset.textContent = "Dataset berhasil dimuat! Total pemain: " + totalPemain;

        // [UBAH] contoh data: 5 pemain pertama dalam bentuk tabel (nama, klub, Overall)
        const iOverallContoh = cariIndeksKolom("Overall");
        const barisContoh = dataPemain.slice(1, 6).map(baris => {
            const kolom = parseBarisCSV(baris);
            const nama = indeksNama !== -1 ? kolom[indeksNama] : kolom[1];
            const klub = indeksKlub !== -1 ? kolom[indeksKlub] : "-";
            const overall = iOverallContoh !== -1 ? kolom[iOverallContoh] : "-";
            return "<tr><td>" + amanHTML(nama) + "</td><td>" + amanHTML(klub) + "</td><td>" + amanHTML(overall) + "</td></tr>";
        }).join("");
        daftarPemain.innerHTML =
            "<table><thead><tr><th>Nama</th><th>Klub</th><th>Overall</th></tr></thead><tbody>" +
            barisContoh + "</tbody></table>";

        tampilkanStatistikDataset(); // [BARU]

    } catch (error) {
        statusDataset.textContent =
            "Gagal memuat dataset. Jalankan lewat Live Server (bukan klik dua kali file HTML).";
        const badge = document.getElementById("statStatus");
        badge.textContent = "Gagal";
        badge.className = "badge gagal";
        console.error(error);
    }
}

tombolMuatData.addEventListener("click", muatDataset);
muatDataset(); // [BARU] muat otomatis saat halaman dibuka

// ---------------------------------------------------------------------
// 6. KALKULATOR KOMBINASI
// ---------------------------------------------------------------------
tombolHitung.addEventListener("click", function() {
    const n = Number(inputPemain.value);
    const r = Number(inputPilihan.value);

    if (inputPemain.value === "" || inputPilihan.value === "") {
        areaHasil.textContent = "Silakan isi kedua kolom terlebih dahulu.";
        return;
    }
    if (dataPemain.length === 0) {
        areaHasil.textContent = "Muat dataset terlebih dahulu.";
        return;
    }

    if (n > totalPemain) {
        areaHasil.textContent = "Jumlah pemain melebihi data yang tersedia.";
        return;
    }

    let hasil;
    const mulai = performance.now(); // [BARU] ukur waktu satu kali hitung

    // [UBAH] dibungkus try/catch agar stack overflow rekursif tidak error
    try {
        if (metode.value === "rekursif") {
            hasil = kombinasiRekursif(n, r);
        } else {
            hasil = kombinasiIteratif(n, r);
        }
    } catch (error) {
        areaHasil.textContent = "Stack overflow: n terlalu besar untuk metode rekursif. Coba metode iteratif.";
        return;
    }

    const waktu = performance.now() - mulai; // [BARU]

    if (hasil === null) {
        areaHasil.textContent = "Input tidak valid. Periksa kembali angka yang dimasukkan.";
        return;
    }

    // [BARU] n > 170 membuat faktorial menjadi Infinity (batas tipe Number JavaScript)
    if (!isFinite(hasil)) {
        areaHasil.textContent = "Hasil terlalu besar untuk dihitung (batas n sekitar 170).";
        return;
    }

    // [BARU] bulatkan supaya 155117519.99999997 tampil sebagai 155117520
    hasil = Math.round(hasil);

    // [BARU] contoh pemain dari dataset (r pemain pertama, maksimal 11 ditampilkan)
    const jumlahTampil = Math.min(r, 11);
    const contoh = [];
    for (let i = 0; i < jumlahTampil; i++) {
        contoh.push(ambilNamaPemain(i));
    }
    const teksContoh = jumlahTampil > 0
        ? `<p>Contoh satu susunan (dari dataset): ${contoh.join("; ")}${r > 11 ? "; ..." : ""}</p>`
        : "";

    areaHasil.innerHTML = `
        <p>Metode: ${metode.value}</p>
        <p>Jumlah pemain tersedia: ${n}</p>
        <p>Jumlah pemain dipilih: ${r}</p>
        <p>Hasil kombinasi: ${hasil}</p>
        <p>Waktu eksekusi: ${waktu.toFixed(4)} ms</p>
        ${teksContoh}
    `;

    // [BARU] catat ke kartu "Analisis terakhir" di Dashboard
    document.getElementById("lastHitung").textContent = "C(" + n + ", " + r + ") metode " + metode.value;
    document.getElementById("lastHasil").textContent = hasil;
    document.getElementById("lastWaktu").textContent = waktu.toFixed(4) + " ms";
    document.getElementById("lastCatat").textContent = new Date().toLocaleString("id-ID");
});

// ---------------------------------------------------------------------
// 7. BENCHMARK: TABEL DAN GRAFIK
// ---------------------------------------------------------------------

// [BARU] nilai r untuk tiap n, sesuai pilihan user
function tentukanR(n) {
    if (pilihanR.value === "satu") return Math.min(1, n);
    if (pilihanR.value === "penuh") return n;
    return Math.floor(n / 2);
}

// [BARU] isi otomatis ukuran input memakai skala dataset
tombolSkalaDataset.addEventListener("click", function() {
    if (totalPemain === 0) {
        statusBenchmark.textContent = "Muat dataset terlebih dahulu.";
        return;
    }
    inputUkuran.value = "1, 10, 100, 1000, 5000, 10000, " + totalPemain;
    statusBenchmark.textContent = "Ukuran input diisi sampai skala dataset (" + totalPemain + " pemain).";
});

// [BARU] gambar grafik dipisah jadi fungsi supaya bisa digambar ulang saat skala log diganti
function buatGrafik() {
    if (chart !== null) {
        chart.destroy();
    }

    const log = skalaLog.checked;
    // skala log tidak bisa menampilkan nilai 0 atau null
    const bersih = nilai => (nilai === null || (log && nilai <= 0)) ? null : nilai;

    // [BARU] warna dan font grafik mengikuti tema pixel pink
    Chart.defaults.color = "#ffd1ec";
    Chart.defaults.font.family = "'Pixelify Sans', monospace";
    Chart.defaults.font.size = 14;
    const warnaGaris = "rgba(255, 143, 207, 0.22)";

    chart = new Chart(grafikWaktu, {
        type: "line",
        data: {
            labels: labelInput,
            datasets: [
                {
                    label: "Iteratif",
                    data: dataIteratif.map(bersih),
                    borderWidth: 3,
                    borderColor: "#ff4fa3",
                    backgroundColor: "#ff4fa3",
                    pointStyle: "rect",
                    pointRadius: 5
                },
                {
                    label: "Rekursif",
                    data: dataRekursif.map(bersih),
                    borderWidth: 3,
                    borderColor: "#ffd1ec",
                    backgroundColor: "#ffd1ec",
                    borderDash: [8, 6],
                    pointStyle: "rect",
                    pointRadius: 5
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: { display: true, text: "Running Time Kombinasi: Iteratif vs Rekursif" },
                legend: { labels: { usePointStyle: true, pointStyle: "rect" } }
            },
            scales: {
                x: {
                    title: { display: true, text: "Ukuran input (n)" },
                    ticks: { font: { family: "'VT323', monospace", size: 18 } },
                    grid: { color: warnaGaris }
                },
                y: {
                    type: log ? "logarithmic" : "linear",
                    title: { display: true, text: "Waktu eksekusi rata-rata (ms)" },
                    ticks: { font: { family: "'VT323', monospace", size: 18 } },
                    grid: { color: warnaGaris }
                }
            }
        }
    });
}

skalaLog.addEventListener("change", function() {
    if (labelInput.length > 0) buatGrafik();
});

// [UBAH] handler dibuat async agar status "Mengukur..." sempat tampil
tombolBenchmark.addEventListener("click", async function() {
    tabelWaktu.innerHTML = "";

    dataIteratif = [];
    dataRekursif = [];
    labelInput = [];

    // [UBAH] sebelumnya: const ukuranInput = [5, 10, 15, 20, 25, 30];
    // sekarang ukuran input diisi user (dipisah koma), dibersihkan, tanpa duplikat, diurutkan
    const ukuranInput = [...new Set(
        inputUkuran.value
            .split(",")
            .map(Number)
            .filter(x => Number.isInteger(x) && x >= 0)
    )].sort((a, b) => a - b);

    if (ukuranInput.length === 0) {
        statusBenchmark.textContent = "Isi ukuran input dulu, contoh: 5, 10, 100, 1000";
        return;
    }
    if (ukuranInput.some(x => x > 50000)) {
        statusBenchmark.textContent = "Ukuran input maksimal 50000 agar browser tidak hang.";
        return;
    }

    tombolBenchmark.disabled = true;

    for (const n of ukuranInput) {
        statusBenchmark.textContent = "Mengukur n = " + n + " ...";
        await new Promise(selesai => setTimeout(selesai, 0)); // beri waktu browser memperbarui tampilan

        const r = tentukanR(n); // [UBAH] sebelumnya: Math.floor(n / 2)

        const waktuIteratif = ukurWaktuAman(kombinasiIteratif, n, r);
        const waktuRekursif = ukurWaktuAman(kombinasiRekursif, n, r);

        // [BARU] jumlah operasi, memakai fungsi hitungOp yang tadinya belum terpakai
        const opIteratif = hitungOpAman(hitungOpKombinasiIteratif, n, r);
        const opRekursif = hitungOpAman(hitungOpKombinasiRekursif, n, r);

        labelInput.push(n);
        dataIteratif.push(waktuIteratif);
        dataRekursif.push(waktuRekursif);

        // [BARU] rasio waktu rekursif : iteratif
        const rasio = (waktuIteratif !== null && waktuRekursif !== null && waktuIteratif > 0)
            ? (waktuRekursif / waktuIteratif).toFixed(2) + "x"
            : "-";

        const baris = document.createElement("tr");

        baris.innerHTML = `
            <td>${n}</td>
            <td>${r}</td>
            <td>${waktuIteratif === null ? "Stack overflow" : waktuIteratif.toFixed(6)}</td>
            <td>${waktuRekursif === null ? "Stack overflow" : waktuRekursif.toFixed(6)}</td>
            <td>${rasio}</td>
            <td>${opIteratif === null ? "-" : opIteratif}</td>
            <td>${opRekursif === null ? "-" : opRekursif}</td>
        `;

        tabelWaktu.appendChild(baris);
    }

    buatGrafik();
    statusBenchmark.textContent = "Selesai. Waktu adalah rata-rata dari 1000 kali eksekusi.";

    // [BARU] catat ringkasan benchmark ke Dashboard
    const rasioValid = [];
    let jumlahOverflow = 0;
    for (let i = 0; i < labelInput.length; i++) {
        if (dataIteratif[i] !== null && dataRekursif[i] !== null && dataIteratif[i] > 0) {
            rasioValid.push(dataRekursif[i] / dataIteratif[i]);
        }
        if (dataRekursif[i] === null) jumlahOverflow++;
    }
    let ringkasan = "n = " + labelInput[0] + " sampai " + labelInput[labelInput.length - 1];
    if (rasioValid.length > 0) {
        const rata = rasioValid.reduce((a, b) => a + b, 0) / rasioValid.length;
        ringkasan += ", rata-rata rasio rekursif/iteratif " + rata.toFixed(2) + "x";
    }
    if (jumlahOverflow > 0) ringkasan += ", " + jumlahOverflow + " ukuran stack overflow";
    document.getElementById("lastBenchmark").textContent = ringkasan;
    document.getElementById("lastCatat").textContent = new Date().toLocaleString("id-ID");
    tombolBenchmark.disabled = false;
});

// ---------------------------------------------------------------------
// 8. TAMPILAN: TAB, BINTANG, DAN BOLA PIXEL  [BARU]
// ---------------------------------------------------------------------

// Pindah tab (tombol di navbar dan tombol aksi di kartu)
function bukaTab(nama) {
    document.querySelectorAll(".tab").forEach(panel => {
        panel.classList.toggle("aktif", panel.id === "tab-" + nama);
    });
    document.querySelectorAll(".nav-pill [data-tab]").forEach(tombol => {
        tombol.classList.toggle("aktif", tombol.dataset.tab === nama);
    });
    window.scrollTo({ top: 0 });
    // grafik perlu menyesuaikan ukuran setelah tab muncul kembali
    if (nama === "benchmark" && chart !== null) chart.resize();
}

document.querySelectorAll("[data-tab]").forEach(tombol => {
    tombol.addEventListener("click", function() {
        bukaTab(tombol.dataset.tab);
    });
});

// Bintang pixel di latar
(function buatBintang() {
    const wadah = document.getElementById("bintang");
    for (let i = 0; i < 70; i++) {
        const bintang = document.createElement("i");
        const ukuran = Math.random() < 0.8 ? 4 : 8;
        bintang.style.width = ukuran + "px";
        bintang.style.height = ukuran + "px";
        bintang.style.left = Math.floor(Math.random() * 100) + "%";
        bintang.style.top = Math.floor(Math.random() * 100) + "%";
        bintang.style.animationDelay = (Math.random() * 3).toFixed(2) + "s";
        wadah.appendChild(bintang);
    }
})();

// Bola sepak pixel (digambar dari kotak-kotak kecil pada grid 22 x 22)
(function buatBola() {
    const ukuran = 22;
    const tengah = (ukuran - 1) / 2;
    const jari = ukuran / 2 - 0.5;
    const bercak = [[tengah, tengah, 2.6]];
    for (let k = 0; k < 5; k++) {
        const sudut = (k / 5) * Math.PI * 2 - Math.PI / 2;
        bercak.push([tengah + Math.cos(sudut) * 7.6, tengah + Math.sin(sudut) * 7.6, 1.9]);
    }

    let kotak = "";
    for (let y = 0; y < ukuran; y++) {
        for (let x = 0; x < ukuran; x++) {
            const d = Math.hypot(x - tengah, y - tengah);
            if (d > jari) continue;
            let warna = "#ffeaf6"; // badan bola
            if (d > jari - 1.2) warna = "#ff8fcf"; // garis tepi
            else if (bercak.some(b => Math.hypot(x - b[0], y - b[1]) < b[2])) warna = "#ff4fa3"; // bercak
            kotak += `<rect x="${x}" y="${y}" width="1" height="1" fill="${warna}"/>`;
        }
    }
    document.getElementById("bola").innerHTML =
        `<svg viewBox="0 0 ${ukuran} ${ukuran}" xmlns="http://www.w3.org/2000/svg">${kotak}</svg>`;
})();
