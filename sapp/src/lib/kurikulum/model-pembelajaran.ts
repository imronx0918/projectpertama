import type { Jenjang } from "@/lib/types";
import { normalisasiMapel } from "./fase";

export interface ModelPembelajaran {
  key: string;
  nama: string;
  pendekatan: string;
  ringkas: string;
  /** Sintaks resmi beserta bobot porsi waktu kegiatan inti (jumlah bobot = 1). */
  sintaks: { tahap: string; bobot: number; aktivitas: string }[];
}

export const MODEL_PEMBELAJARAN: ModelPembelajaran[] = [
  {
    key: "discovery",
    nama: "Discovery Learning",
    pendekatan: "Saintifik – berpusat pada peserta didik",
    ringkas: "Peserta didik menemukan konsep melalui stimulus, pengumpulan dan pengolahan data.",
    sintaks: [
      { tahap: "Stimulation (Pemberian Rangsangan)", bobot: 0.12, aktivitas: "Guru menyajikan gambar/video/benda konkret terkait {topik} dari {buku} untuk membangkitkan rasa ingin tahu." },
      { tahap: "Problem Statement (Identifikasi Masalah)", bobot: 0.13, aktivitas: "Peserta didik merumuskan pertanyaan atau dugaan sementara tentang {topik}." },
      { tahap: "Data Collection (Pengumpulan Data)", bobot: 0.25, aktivitas: "Peserta didik membaca uraian {topik} pada buku pegangan, mengamati contoh, dan mencatat informasi penting di LKPD." },
      { tahap: "Data Processing (Pengolahan Data)", bobot: 0.22, aktivitas: "Secara berkelompok peserta didik mengolah informasi, mengerjakan tabel/latihan LKPD tentang {topik}." },
      { tahap: "Verification (Pembuktian)", bobot: 0.15, aktivitas: "Kelompok mempresentasikan temuan dan membandingkannya dengan konsep di buku; guru memberi umpan balik." },
      { tahap: "Generalization (Menarik Kesimpulan)", bobot: 0.13, aktivitas: "Peserta didik bersama guru menyimpulkan konsep kunci {topik}." },
    ],
  },
  {
    key: "pbl",
    nama: "Problem Based Learning (PBL)",
    pendekatan: "Pembelajaran berbasis masalah kontekstual",
    ringkas: "Peserta didik memecahkan masalah autentik sehari-hari yang berkaitan dengan materi.",
    sintaks: [
      { tahap: "Orientasi Peserta Didik pada Masalah", bobot: 0.15, aktivitas: "Guru menyajikan masalah kontekstual terkait {topik} dan menjelaskan tujuan pembelajaran." },
      { tahap: "Mengorganisasikan Peserta Didik untuk Belajar", bobot: 0.12, aktivitas: "Peserta didik dibentuk dalam kelompok heterogen, membagi peran, dan memahami LKPD." },
      { tahap: "Membimbing Penyelidikan Individu dan Kelompok", bobot: 0.33, aktivitas: "Peserta didik mengumpulkan informasi dari buku pegangan bagian {topik} dan sumber lain untuk menyelesaikan masalah." },
      { tahap: "Mengembangkan dan Menyajikan Hasil Karya", bobot: 0.22, aktivitas: "Kelompok menyusun solusi dan mempresentasikan hasil pemecahan masalah {topik}." },
      { tahap: "Menganalisis dan Mengevaluasi Proses Pemecahan Masalah", bobot: 0.18, aktivitas: "Guru dan peserta didik mengevaluasi solusi, meluruskan miskonsepsi, dan merefleksikan proses." },
    ],
  },
  {
    key: "pjbl",
    nama: "Project Based Learning (PjBL)",
    pendekatan: "Pembelajaran berbasis proyek",
    ringkas: "Peserta didik menghasilkan produk/proyek nyata sebagai wujud pemahaman materi.",
    sintaks: [
      { tahap: "Penentuan Pertanyaan Mendasar", bobot: 0.12, aktivitas: "Guru mengajukan pertanyaan esensial tentang {topik} yang memicu ide proyek." },
      { tahap: "Mendesain Perencanaan Proyek", bobot: 0.15, aktivitas: "Kelompok merancang proyek, menentukan alat/bahan, dan pembagian tugas berdasarkan materi {topik}." },
      { tahap: "Menyusun Jadwal", bobot: 0.08, aktivitas: "Peserta didik menyusun linimasa pengerjaan proyek dan tenggat tiap tahap." },
      { tahap: "Memonitor Peserta Didik dan Kemajuan Proyek", bobot: 0.35, aktivitas: "Peserta didik mengerjakan proyek dengan merujuk buku pegangan; guru memantau dengan lembar observasi." },
      { tahap: "Menguji Hasil", bobot: 0.17, aktivitas: "Kelompok mempresentasikan/menguji produk proyek {topik} dan menerima umpan balik." },
      { tahap: "Mengevaluasi Pengalaman", bobot: 0.13, aktivitas: "Peserta didik merefleksikan proses proyek, kendala, dan perbaikan." },
    ],
  },
  {
    key: "inquiry",
    nama: "Inquiry Learning",
    pendekatan: "Saintifik – inkuiri terbimbing",
    ringkas: "Peserta didik melakukan penyelidikan untuk menguji hipotesis.",
    sintaks: [
      { tahap: "Orientasi", bobot: 0.1, aktivitas: "Guru mengondisikan kelas dan menyajikan fenomena terkait {topik}." },
      { tahap: "Merumuskan Masalah", bobot: 0.12, aktivitas: "Peserta didik merumuskan pertanyaan penyelidikan tentang {topik}." },
      { tahap: "Merumuskan Hipotesis", bobot: 0.12, aktivitas: "Peserta didik menyusun dugaan jawaban berdasarkan pengetahuan awal." },
      { tahap: "Mengumpulkan Data", bobot: 0.3, aktivitas: "Peserta didik melakukan pengamatan/percobaan/studi buku pegangan sesuai LKPD." },
      { tahap: "Menguji Hipotesis", bobot: 0.2, aktivitas: "Peserta didik menganalisis data dan membandingkan dengan hipotesis." },
      { tahap: "Merumuskan Kesimpulan", bobot: 0.16, aktivitas: "Peserta didik menyimpulkan dan mengomunikasikan hasil penyelidikan {topik}." },
    ],
  },
  {
    key: "tefa",
    nama: "Teaching Factory (TEFA)",
    pendekatan: "Pembelajaran berbasis produksi/jasa standar industri",
    ringkas: "Peserta didik mengerjakan order/pekerjaan nyata sesuai standar dunia kerja (model 6M).",
    sintaks: [
      { tahap: "Menerima Pemberi Order", bobot: 0.1, aktivitas: "Guru berperan sebagai klien/supervisor industri yang memberikan order pekerjaan terkait {topik}." },
      { tahap: "Menganalisis Pesanan", bobot: 0.15, aktivitas: "Peserta didik menganalisis spesifikasi order, SOP, dan standar K3 yang relevan dengan {topik}." },
      { tahap: "Menyatakan Kesiapan Mengerjakan Pesanan", bobot: 0.08, aktivitas: "Tim menyiapkan alat, bahan, jadwal kerja, dan pembagian peran seperti di industri." },
      { tahap: "Mengerjakan Pesanan", bobot: 0.4, aktivitas: "Peserta didik melaksanakan pekerjaan {topik} sesuai job sheet dan SOP industri." },
      { tahap: "Melakukan Quality Control", bobot: 0.15, aktivitas: "Hasil kerja diperiksa menggunakan checklist mutu/standar industri." },
      { tahap: "Menyerahkan Pesanan", bobot: 0.12, aktivitas: "Tim menyerahkan dan mempresentasikan hasil kerja kepada 'klien', lalu menerima umpan balik." },
    ],
  },
  {
    key: "kooperatif",
    nama: "Kooperatif Tipe STAD",
    pendekatan: "Pembelajaran kooperatif",
    ringkas: "Peserta didik belajar dalam tim heterogen dengan kuis dan penghargaan tim.",
    sintaks: [
      { tahap: "Menyampaikan Tujuan dan Memotivasi", bobot: 0.1, aktivitas: "Guru menyampaikan tujuan pembelajaran {topik} dan memotivasi peserta didik." },
      { tahap: "Menyajikan Informasi", bobot: 0.2, aktivitas: "Guru menjelaskan konsep kunci {topik} merujuk buku pegangan." },
      { tahap: "Mengorganisasikan Peserta Didik dalam Tim", bobot: 0.1, aktivitas: "Peserta didik dibagi ke dalam tim heterogen 4–5 orang." },
      { tahap: "Membimbing Kelompok Belajar", bobot: 0.3, aktivitas: "Tim mengerjakan LKPD {topik}, saling menjelaskan, dan memastikan semua anggota paham." },
      { tahap: "Evaluasi (Kuis)", bobot: 0.2, aktivitas: "Peserta didik mengerjakan kuis individu tentang {topik}." },
      { tahap: "Memberikan Penghargaan", bobot: 0.1, aktivitas: "Guru menghitung skor perkembangan dan memberi penghargaan tim." },
    ],
  },
  {
    key: "mendalam",
    nama: "Pembelajaran Mendalam (Memahami–Mengaplikasi–Merefleksi)",
    pendekatan: "Pembelajaran berkesadaran, bermakna, dan menggembirakan",
    ringkas: "Pengalaman belajar memahami, mengaplikasi, dan merefleksi (Kemendikdasmen 2025).",
    sintaks: [
      { tahap: "Memahami (Berkesadaran)", bobot: 0.35, aktivitas: "Peserta didik mengeksplorasi konsep {topik} dari buku pegangan dan sumber kontekstual melalui diskusi terarah." },
      { tahap: "Mengaplikasi (Bermakna)", bobot: 0.45, aktivitas: "Peserta didik menerapkan konsep {topik} untuk menyelesaikan tugas/masalah nyata di LKPD." },
      { tahap: "Merefleksi (Menggembirakan)", bobot: 0.2, aktivitas: "Peserta didik mengevaluasi proses dan hasil belajar {topik} serta menetapkan tindak lanjut." },
    ],
  },
];

export function getModel(key: string): ModelPembelajaran {
  return MODEL_PEMBELAJARAN.find((m) => m.key === key) ?? MODEL_PEMBELAJARAN[0];
}

export function isMapelKejuruan(mapel: string): boolean {
  return /dasar dasar|konsentrasi keahlian|kreatif dan kewirausahaan|kejuruan|produktif|praktik/.test(normalisasiMapel(mapel));
}

/** Strategi otomatis: Discovery/PBL untuk SD & SMP, PjBL/TEFA untuk mapel kejuruan SMK. */
export function pilihModelOtomatis(jenjang: Jenjang, kelas: number, mapel: string): string {
  const m = normalisasiMapel(mapel);
  if (jenjang === "SMK") {
    if (isMapelKejuruan(mapel)) return kelas >= 11 && /konsentrasi/.test(m) ? "tefa" : "pjbl";
    if (/projek|ipas|informatika|seni/.test(m)) return "pjbl";
    return "pbl";
  }
  if (jenjang === "SMP") {
    if (/matematika|ipa|informatika|prakarya|koding/.test(m)) return "discovery";
    return "pbl";
  }
  if (/ipas|pancasila|bahasa indonesia/.test(m) && kelas >= 4) return "pbl";
  return "discovery";
}
