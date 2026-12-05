// Data fiktif untuk demo template Al-Mizan Terpadu.
import { BookOpenText, Cpu, GraduationCap, Hammer, School, Sprout, type LucideIcon } from "lucide-react";

export const FOUNDATION = {
  name: "Yayasan Pendidikan Islam Al-Mizan",
  short: "Al-Mizan",
  subtitle: "Pendidikan & Pondok Pesantren Terpadu",
  founded: 1998,
  motto: ["Berakhlak Qur'ani", "Berilmu Amaliah", "Berdaya Teknologi"],
  address: "Jl. Pesantren No. 99, Desa Sardonoharjo, Kec. Ngaglik, Kab. Sleman, DI Yogyakarta 55581",
  mapQuery: "Sardonoharjo, Ngaglik, Sleman",
  phone: "(0274) 555-0199",
  email: "info@almizan.sch.id",
  psbWhatsapp: "0813-5550-0199",
};

export const NAV = [
  { id: "beranda", label: "Beranda" },
  { id: "profil", label: "Profil" },
  { id: "unit", label: "Unit" },
  { id: "pengurus", label: "Pengurus" },
  { id: "kegiatan", label: "Kegiatan" },
  { id: "psb", label: "PSB" },
] as const;

export const STATS = [
  { value: "1.248", label: "Santri & siswa" },
  { value: "4", label: "Unit pendidikan" },
  { value: "96", label: "Asatidz & tendik" },
  { value: "28", label: "Tahun berkhidmat" },
];

export const PILLARS: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: BookOpenText, title: "Tarbiyah Islamiyah", body: "Pembiasaan ibadah, adab, dan hafalan Al-Qur'an dalam kehidupan berasrama yang terdampingi." },
  { icon: Cpu, title: "Ilmu & Teknologi", body: "Sekolah formal terakreditasi dengan laboratorium komputer, sains, dan jaringan internet sehat." },
  { icon: Sprout, title: "Kemandirian", body: "Keterampilan kerja dan wirausaha melalui SMK, unit produksi, serta Balai Latihan Kerja Komunitas." },
];

export type Unit = {
  key: string;
  tab: string;
  name: string;
  icon: LucideIcon;
  level: string;
  status: string;
  learners: string;
  head: string;
  description: string;
  programs: string[];
  quota: string;
};

export const UNITS: Unit[] = [
  {
    key: "smp",
    tab: "SMP / MTs Terpadu",
    name: "SMP Islam Terpadu Al-Mizan",
    icon: School,
    level: "Kelas VII–IX · Berasrama (putra & putri terpisah)",
    status: "Terakreditasi A",
    learners: "412 santri",
    head: "Ustadz Fauzan Hakim, S.Pd.I., M.Pd.",
    description: "Memadukan kurikulum nasional dengan kurikulum kepesantrenan. Santri didampingi musyrif dan musyrifah selama 24 jam di asrama.",
    programs: ["Tahfidz target 5 juz", "Kelas bilingual Arab–Inggris", "Sains & robotika dasar", "Kepanduan & panahan"],
    quota: "128 santri (64 putra · 64 putri)",
  },
  {
    key: "smk",
    tab: "SMK / MA Kejuruan",
    name: "SMK Al-Mizan",
    icon: GraduationCap,
    level: "Kelas X–XII · 3 program keahlian",
    status: "Terakreditasi A",
    learners: "386 siswa",
    head: "Ustadz Muhammad Rais, S.T., M.Kom.",
    description: "Sekolah kejuruan berbasis pesantren yang menyiapkan santri siap kerja dan berwirausaha, didukung unit produksi olahan pangan dan layanan jaringan.",
    programs: ["Teknik Jaringan Komputer & Telekomunikasi", "Agribisnis Pengolahan Hasil Pertanian", "Perbankan Syariah", "PKL & sertifikasi BNSP"],
    quota: "108 siswa (3 rombel)",
  },
  {
    key: "diniyah",
    tab: "Diniyah & Tahfidz",
    name: "Madrasah Diniyah & Tahfidz Al-Mizan",
    icon: BookOpenText,
    level: "Diniyah Wustha & Ulya · Tahfidz 30 juz",
    status: "Terdaftar Kemenag",
    learners: "290 santri",
    head: "Ustadz Hamzah Syakir, Lc., M.A.",
    description: "Kajian kitab, bahasa Arab, dan program tahfidz bersanad yang diikuti seluruh santri mukim setiap ba'da Subuh dan ba'da Ashar.",
    programs: ["Kajian fikih, akhlak & tafsir", "Tahfidz 30 juz bersanad", "Muhadharah & latihan khitabah", "Wisuda tahfidz tahunan"],
    quota: "Kelas tahfidz khusus 30 santri",
  },
  {
    key: "blkk",
    tab: "BLK Komunitas",
    name: "Balai Latihan Kerja Komunitas (BLKK) Al-Mizan",
    icon: Hammer,
    level: "Pelatihan 1–3 bulan · Santri, alumni & warga sekitar",
    status: "Izin Kemnaker",
    learners: "160 peserta/tahun",
    head: "Ibu Nurul Aini, S.E.",
    description: "Pelatihan berbasis kompetensi tanpa biaya bagi santri, alumni, dan masyarakat sekitar pesantren, lengkap dengan pendampingan usaha.",
    programs: ["Kejuruan Teknologi Informasi", "Kejuruan menjahit & busana muslim", "Pendampingan usaha alumni", "Sertifikat pelatihan"],
    quota: "32 peserta per angkatan",
  },
];

export const BOARD = {
  patrons: [{ name: "H. Ahmad Syarifuddin, S.H.", role: "Ketua Dewan Pembina", variant: "peci" as const }],
  caretakers: [
    { name: "KH. Abdurrahman Hasyim, Lc., M.A.", role: "Pengasuh Pondok Pesantren", variant: "peci" as const },
    { name: "Nyai Hj. Siti Maryam, S.Ag.", role: "Pengasuh Santri Putri", variant: "hijab" as const },
  ],
  officers: [
    { name: "Dr. H. Muhammad Ilham Fauzi, M.Pd.I.", role: "Ketua Yayasan", variant: "peci" as const },
    { name: "Arif Rahman Hakim, S.Kom.", role: "Sekretaris", variant: "peci" as const },
    { name: "Hj. Fatimah Az-Zahra, S.E., Ak.", role: "Bendahara", variant: "hijab" as const },
  ],
};

/** Jadwal harian santri mukim; `start` dalam menit sejak 00.00 WIB. */
export const DAILY = [
  { time: "03.30", start: 210, title: "Qiyamul lail & tahajud", place: "Masjid Jami'" },
  { time: "04.15", start: 255, title: "Shalat Subuh berjamaah & dzikir pagi", place: "Masjid Jami'" },
  { time: "05.00", start: 300, title: "Halaqah tahfidz & muraja'ah", place: "Serambi masjid" },
  { time: "06.15", start: 375, title: "Mandi, sarapan & persiapan sekolah", place: "Asrama" },
  { time: "07.00", start: 420, title: "Pembelajaran sekolah formal", place: "Gedung SMP & SMK" },
  { time: "12.00", start: 720, title: "Shalat Dzuhur berjamaah & makan siang", place: "Masjid & dapur umum" },
  { time: "13.00", start: 780, title: "Pembelajaran sekolah formal (lanjutan)", place: "Gedung SMP & SMK" },
  { time: "15.15", start: 915, title: "Shalat Ashar & Madrasah Diniyah", place: "Gedung Diniyah" },
  { time: "16.45", start: 1005, title: "Olahraga, ekstrakurikuler & piket", place: "Lapangan & asrama" },
  { time: "18.00", start: 1080, title: "Shalat Maghrib & tilawah Al-Qur'an", place: "Masjid Jami'" },
  { time: "19.30", start: 1170, title: "Shalat Isya & belajar malam (takrar)", place: "Asrama" },
  { time: "21.30", start: 1290, title: "Istirahat malam", place: "Asrama" },
];

export const ANNUAL = [
  { hijri: "Rajab 1448 H", month: "Januari 2027", title: "Peringatan Isra Mi'raj & lomba santri" },
  { hijri: "Sya'ban 1448 H", month: "Februari 2027", title: "Ujian semester & tasmi' Al-Qur'an" },
  { hijri: "Ramadhan 1448 H", month: "Feb – Mar 2027", title: "Pesantren Ramadhan & i'tikaf" },
  { hijri: "Syawal 1448 H", month: "Maret 2027", title: "Halal bihalal keluarga besar yayasan" },
  { hijri: "Dzulhijjah 1448 H", month: "Mei 2027", title: "Idul Adha & penyembelihan hewan qurban" },
  { hijri: "Akhir tahun ajaran", month: "Juni 2027", title: "Haflah akhirussanah & wisuda tahfidz" },
  { hijri: "Awal tahun ajaran", month: "Juli 2027", title: "Masa ta'aruf santri baru (MATSAMA)" },
  { hijri: "22 Oktober", month: "Oktober 2027", title: "Peringatan Hari Santri Nasional" },
];

export const PSB = {
  year: "2027/2028",
  waves: [
    { name: "Gelombang 1", date: "1 Desember 2026 – 28 Februari 2027", open: true },
    { name: "Gelombang 2", date: "1 Maret – 30 April 2027", open: false },
  ],
  tracks: [
    { name: "Reguler", body: "Seleksi tes baca Al-Qur'an, potensi akademik, dan wawancara." },
    { name: "Prestasi Tahfidz", body: "Hafal minimal 3 juz — beasiswa hingga 50% biaya pendidikan." },
    { name: "Yatim & Dhuafa", body: "Beasiswa penuh dari dana sosial yayasan, kuota terbatas." },
  ],
  requirements: ["Rapor/ijazah terakhir", "Kartu Keluarga & akta kelahiran", "Pas foto 3×4 (4 lembar)", "Surat keterangan sehat", "Surat pernyataan wali santri"],
};
