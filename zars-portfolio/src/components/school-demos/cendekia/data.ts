// Data fiktif untuk demo template Cendekia Modern.
import { Award, BadgeCheck, Calculator, Code2, Medal, Network, PenTool, type LucideIcon } from "lucide-react";

export const SCHOOL = {
  name: "SMK Cendekia Teknologi Nusantara",
  short: "SMK Cendekia",
  npsn: "20338512",
  accreditation: "A (Unggul)",
  email: "info@smkcendekia.sch.id",
  phone: "(024) 555-0182",
  whatsapp: "0812-5550-0182",
  address: "Jl. Teknologi Raya No. 8, Kel. Tembalang, Kec. Tembalang, Kota Semarang, Jawa Tengah 50275",
  mapQuery: "Tembalang, Kota Semarang",
};

export const NAV = [
  { id: "beranda", label: "Beranda" },
  { id: "jurusan", label: "Jurusan" },
  { id: "industri", label: "Industri & BKK" },
  { id: "ppdb", label: "PPDB" },
  { id: "berita", label: "Berita" },
  { id: "kontak", label: "Kontak" },
] as const;

export type Major = {
  code: string;
  name: string;
  icon: LucideIcon;
  summary: string;
  competencies: string[];
  careers: string[];
  labs: string[];
  certification: string;
  capacity: string;
};

export const MAJORS: Major[] = [
  {
    code: "RPL",
    name: "Rekayasa Perangkat Lunak",
    icon: Code2,
    summary: "Membangun website, aplikasi Android, dan sistem informasi melalui proyek nyata di Teaching Factory Software House sekolah.",
    competencies: ["Pemrograman web (HTML, CSS, JavaScript, PHP)", "Basis data MySQL", "Aplikasi Android", "UI/UX & Git"],
    careers: ["Web Developer", "Mobile App Developer", "Software Tester (QA)", "Database Administrator"],
    labs: ["2 lab pemrograman (72 PC)", "Ruang Teaching Factory Software House", "Server lokal & akses cloud"],
    certification: "Sertifikasi BNSP — Junior Web Developer",
    capacity: "72 siswa · 2 rombel",
  },
  {
    code: "TJKT",
    name: "Teknik Jaringan Komputer & Telekomunikasi",
    icon: Network,
    summary: "Merancang, memasang, dan merawat jaringan komputer hingga fiber optik — kompetensi yang dibutuhkan penyedia internet di seluruh Indonesia.",
    competencies: ["Instalasi jaringan LAN/WLAN", "Administrasi server Linux", "Fiber optik & splicing", "Keamanan jaringan dasar"],
    careers: ["Network Engineer", "Teknisi Fiber Optik (FTTH)", "IT Support", "System Administrator"],
    labs: ["Lab jaringan & router", "Lab fiber optik (splicer & OTDR)", "Rak server praktik"],
    certification: "Sertifikasi BNSP — Teknisi Jaringan Komputer",
    capacity: "72 siswa · 2 rombel",
  },
  {
    code: "DKV",
    name: "Desain Komunikasi Visual",
    icon: PenTool,
    summary: "Mengolah ide menjadi karya visual: desain grafis, fotografi, video, hingga konten media sosial untuk klien sungguhan.",
    competencies: ["Desain grafis & tipografi", "Fotografi & videografi", "Ilustrasi digital", "Desain konten & kemasan"],
    careers: ["Desainer Grafis", "Video Editor", "Content Creator", "Fotografer"],
    labs: ["Studio foto & video", "Lab desain grafis", "Unit produksi cetak & sablon"],
    certification: "Sertifikasi BNSP — Desainer Grafis Muda",
    capacity: "72 siswa · 2 rombel",
  },
  {
    code: "AKL",
    name: "Akuntansi & Keuangan Lembaga",
    icon: Calculator,
    summary: "Menguasai pembukuan, perpajakan, dan aplikasi akuntansi, dilengkapi praktik langsung di Bank Mini sekolah.",
    competencies: ["Akuntansi perusahaan jasa & dagang", "Aplikasi akuntansi komputer", "Perpajakan & e-Faktur", "Administrasi perbankan"],
    careers: ["Staf Akuntansi", "Admin Keuangan", "Teller / Customer Service Bank", "Staf Perpajakan"],
    labs: ["Lab akuntansi komputer", "Bank Mini sekolah", "Pojok pajak"],
    certification: "Sertifikasi BNSP — Teknisi Akuntansi Junior",
    capacity: "72 siswa · 2 rombel",
  },
];

/** Mitra industri fiktif (bukan merek sungguhan). */
export const PARTNERS = [
  "Arunika Digital Solusi",
  "Nusantara Data Center",
  "Kreasi Visual Studio",
  "KAP Wiratama & Rekan",
  "Jaring Andalan Telekom",
  "BPR Mitra Sejahtera",
  "Semarang Creative Hub",
  "Teknika Prima Infra",
];

export const JOBS = [
  { title: "Junior Web Developer", company: "PT Arunika Digital Solusi", place: "Semarang", deadline: "20 Des 2026", major: "RPL" },
  { title: "Teknisi FTTH", company: "PT Jaring Andalan Telekom", place: "Semarang & Kendal", deadline: "15 Des 2026", major: "TJKT" },
  { title: "Desainer Grafis (Magang Berbayar)", company: "Kreasi Visual Studio", place: "Semarang", deadline: "31 Des 2026", major: "DKV" },
  { title: "Staf Administrasi Keuangan", company: "BPR Mitra Sejahtera", place: "Ungaran", deadline: "10 Jan 2027", major: "AKL" },
];

export const TESTIMONIALS = [
  {
    name: "Dimas Aryo Wibowo",
    meta: "Alumni RPL 2023",
    role: "Backend Developer · PT Arunika Digital Solusi",
    quote: "Proyek teaching factory di sekolah membuat saya terbiasa bekerja dalam tim dan mengejar tenggat. Saat magang, saya langsung dipercaya memegang modul sendiri.",
    variant: "plain" as const,
  },
  {
    name: "Salsabila Nur Aini",
    meta: "Alumni DKV 2024",
    role: "Desainer Grafis & Content Creator",
    quote: "Portofolio yang saya susun sejak kelas XI menjadi modal utama mendapatkan klien pertama, bahkan sebelum saya lulus.",
    variant: "hijab" as const,
  },
  {
    name: "Rizal Fahmi",
    meta: "Alumni TJKT 2022",
    role: "Teknisi Jaringan sambil kuliah D4 Telekomunikasi",
    quote: "Sertifikasi kompetensi dari SMK membuka jalan kerja paruh waktu. Sekarang saya bisa kuliah dengan biaya sendiri.",
    variant: "plain" as const,
  },
];

export const PPDB_WAVES = [
  { name: "Gelombang 1", date: "1 Feb – 31 Mar 2027", quota: "144 kursi", status: "Segera dibuka" },
  { name: "Gelombang 2", date: "12 Apr – 31 Mei 2027", quota: "108 kursi", status: "Terjadwal" },
  { name: "Gelombang 3", date: "Juni 2027", quota: "Sisa kuota", status: "Bila tersedia" },
];

export const PPDB_STEPS = [
  { title: "Isi Formulir Online", body: "Lengkapi data diri dan pilih program keahlian melalui formulir di website ini." },
  { title: "Unggah Berkas", body: "Unggah scan dokumen persyaratan (PDF/JPG) dari akun pendaftaran." },
  { title: "Tes Minat Bakat", body: "Jadwal tes & wawancara dikirim via WhatsApp. TJKT dan DKV dengan tes buta warna." },
  { title: "Pengumuman & Daftar Ulang", body: "Hasil seleksi diumumkan di website, lalu lakukan daftar ulang di sekolah." },
];

export const REQUIREMENTS = [
  "Scan ijazah / SKL SMP atau MTs",
  "Kartu Keluarga & akta kelahiran",
  "Rapor semester 1–5",
  "Pas foto 3×4 latar merah",
  "Surat keterangan sehat & tidak buta warna (TJKT/DKV)",
  "Sertifikat prestasi atau KIP (bila ada)",
];

export const TRACKS = ["Reguler", "Prestasi Akademik", "Prestasi Non-Akademik", "Afirmasi (KIP/PKH)"];

export const NEWS: { title: string; date: string; tag: string; excerpt: string; icon: LucideIcon; colors: [string, string] }[] = [
  {
    title: "Juara 1 LKS Web Technologies Tingkat Provinsi Jawa Tengah",
    date: "21 November 2026",
    tag: "Prestasi · RPL",
    excerpt: "Fadhil Ramadhan (XII RPL 1) menyelesaikan seluruh modul tercepat dan berhak mewakili provinsi di tingkat nasional.",
    icon: Medal,
    colors: ["#047857", "#10B981"],
  },
  {
    title: "Siswa DKV Raih Medali Perak Lomba Desain Poster Nasional",
    date: "12 November 2026",
    tag: "Prestasi · DKV",
    excerpt: "Poster bertema literasi digital karya Aulia Rahma bersaing dengan lebih dari 600 peserta dari seluruh Indonesia.",
    icon: Award,
    colors: ["#B45309", "#F59E0B"],
  },
  {
    title: "42 Siswa Kelas XII Lulus Sertifikasi Kompetensi BNSP",
    date: "4 November 2026",
    tag: "Akademik",
    excerpt: "Uji kompetensi diselenggarakan bersama LSP mitra di Tempat Uji Kompetensi (TUK) sekolah.",
    icon: BadgeCheck,
    colors: ["#065F46", "#34D399"],
  },
];

export const AGENDA = [
  { day: "08", month: "Des", title: "Asesmen Sumatif Akhir Semester", note: "8–12 Desember 2026" },
  { day: "15", month: "Des", title: "Job Fair BKK & Temu Alumni", note: "Aula utama · 08.00 WIB" },
  { day: "19", month: "Des", title: "Pembagian Rapor Semester Ganjil", note: "Didampingi orang tua/wali" },
  { day: "04", month: "Jan", title: "Awal Semester Genap & PKL Kelas XI", note: "Penempatan di 42 mitra industri" },
  { day: "01", month: "Feb", title: "Pembukaan PPDB Gelombang 1", note: "Tahun Ajaran 2027/2028" },
];
