// lib/constants.js
// Lab services data and configuration

export const SERVICES = {
  biotek: {
    title: "Bioteknologi",
    sub: "Identifikasi Molekuler",
    color: "#0A6847",
    bg: "#E6F2ED",
    desc: "Identifikasi OPT berbasis DNA menggunakan PCR, elektroforesis, dan sekuensing untuk hasil yang akurat dan terstandar.",
    targets: [
      "16s rRNA (~1400bp) — Bakteri",
      "ITS (~700bp) — Cendawan",
      "COI (~700bp) — Serangga",
      "LCO-HCO (~700bp) — Serangga",
    ],
    services: [
      { name: "Ekstraksi DNA", desc: "Zymo Quick-DNA™ Kit", price: 300000, unit: "Sampel" },
      { name: "PCR", desc: "Amplifikasi DNA target", price: 350000, unit: "Sampel" },
      { name: "PCR + Elektroforesis", desc: "Amplifikasi & visualisasi", price: 400000, unit: "Sampel" },
      { name: "PCR + Elektroforesis + Sequencing", desc: "Identifikasi molekuler lengkap", price: 450000, unit: "Sampel" },
      { name: "Analisis Bioinformatik", desc: "Analisis sekuens & BLAST", price: 150000, unit: "Sampel" },
    ],
    mahasiswa: [
      { name: "Registrasi Penelitian", price: 50000, unit: "Judul" },
      { name: "Isolasi DNA Genom", price: 100000, unit: "Judul" },
      { name: "PCR (Termasuk Mini PCR)", price: 25000, unit: "Run" },
      { name: "Elektroforesis Gel", price: 10000, unit: "Run" },
    ],
  },
  konvensional: {
    title: "Konvensional",
    sub: "Identifikasi OPT",
    color: "#5946A2",
    bg: "#EFEDFB",
    desc: "Identifikasi Organisme Pengganggu Tanaman berdasarkan morfologi: serangga, cendawan, dan bakteri.",
    jenisOPT: ["Serangga", "Cendawan", "Bakteri"],
    kondisi: ["Hidup", "Mati", "Kering", "Segar"],
  },
  agenHayati: {
    title: "Agen Hayati",
    sub: "Penyediaan & Produksi",
    color: "#C24D2C",
    bg: "#FDF0EB",
    desc: "Produksi dan perbanyakan agen hayati: Trichoderma, Beauveria, Metarhizium, Bacillus, dan PGPR.",
    mikroba: [
      { cat: "Bakteri", items: ["Bacillus sp.", "PGPR"] },
      { cat: "Cendawan Antagonis", items: ["Trichoderma sp."] },
      { cat: "Cendawan Entomopatogen", items: ["Beauveria bassiana", "Metarhizium anisopliae"] },
    ],
  },
  pestisida: {
    title: "Pestisida Nabati",
    sub: "Penyediaan & Produksi",
    color: "#2563EB",
    bg: "#EFF6FF",
    desc: "Produksi dan formulasi pestisida nabati berbahan tanaman lokal untuk pengendalian OPT yang ramah lingkungan.",
    steps: ["Permohonan", "Verifikasi", "Penyiapan Bahan", "Produksi", "Quality Control", "Pengemasan", "Penyerahan"],
  },
};

export const SOP_LIST = [
  { no: "001", title: "Pendaftaran & Izin Masuk" },
  { no: "002", title: "Tata Tertib" },
  { no: "003", title: "K3 (Keselamatan & Kesehatan Kerja)" },
  { no: "004", title: "Penelitian Mahasiswa" },
  { no: "006", title: "Penelitian Dosen" },
  { no: "007", title: "Jasa Uji Molekuler" },
  { no: "008", title: "Produksi Agen Hayati" },
  { no: "009", title: "Produksi Pestisida Nabati" },
  { no: "010", title: "Pemakaian Alat Laboratorium" },
];

export const KATEGORI_PENGGUNA = [
  "Mahasiswa Proteksi Tanaman",
  "Dosen Proteksi Tanaman UNAND",
  "Pengguna Umum / Eksternal",
];

export const BIDANG_LAYANAN = [
  "Bioteknologi",
  "Konvensional",
  "Agen Hayati",
  "Pestisida Nabati",
];

export const JENIS_KEGIATAN = [
  "Penelitian Skripsi/Tesis",
  "Penelitian Dosen",
  "Jasa Uji Eksternal",
  "Produksi Agen Hayati",
  "Produksi Pestisida Nabati",
  "Lainnya",
];

export const RUANGAN_LAB = [
  "Lab Bioteknologi",
  "Lab Konvensional",
  "Lab Agen Hayati",
  "Lab Pestisida Nabati",
];

export const APD_LIST = [
  "Jas Lab",
  "Masker",
  "Sarung Tangan",
  "Sepatu Tertutup",
];

export const STATUS_MAP = {
  pending:    { label: "Menunggu",  color: "#92400E", bg: "#FEF3C7" },
  approved:   { label: "Disetujui", color: "#065F46", bg: "#D1FAE5" },
  rejected:   { label: "Ditolak",   color: "#991B1B", bg: "#FEE2E2" },
  processing: { label: "Diproses",  color: "#1E40AF", bg: "#DBEAFE" },
  completed:  { label: "Selesai",   color: "#065F46", bg: "#D1FAE5" },
  active:     { label: "Aktif",     color: "#065F46", bg: "#D1FAE5" },
  done:       { label: "Selesai",   color: "#555555", bg: "#F3F3F0" },
};

export function formatRp(n) {
  return "Rp " + Number(n).toLocaleString("id-ID");
}

export function formatDate(d) {
  return new Date(d).toLocaleDateString("id-ID", {
    day: "numeric", month: "short", year: "numeric",
  });
}

export function formatDateLong(d) {
  return new Date(d).toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}

export function formatTime(d) {
  return new Date(d).toLocaleTimeString("id-ID", {
    hour: "2-digit", minute: "2-digit",
  });
}
