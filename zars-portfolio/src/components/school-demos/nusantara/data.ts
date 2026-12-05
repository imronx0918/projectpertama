// Data fiktif untuk demo template Nusantara Akademika.
import { Atom, BookOpen, Calculator, Flag, FlaskConical, Goal, HeartPulse, Music, Tent, Users, type LucideIcon } from "lucide-react";

export const SCHOOL = {
  name: "SMP Negeri 1 Harapan Bangsa",
  short: "SMPN 1 Harapan Bangsa",
  city: "Kota Bandung",
  npsn: "20219876",
  accreditation: "A (Unggul)",
  email: "info@smpn1harapanbangsa.sch.id",
  phone: "(022) 555-0147",
  address: "Jl. Pendidikan No. 17, Kel. Lebakgede, Kec. Coblong, Kota Bandung, Jawa Barat 40132",
  mapQuery: "Lebakgede, Coblong, Kota Bandung",
  motto: "Berkarakter, Berprestasi, Berbudaya Lingkungan",
};

export const NAV = [
  { id: "beranda", label: "Beranda" },
  { id: "profil", label: "Profil" },
  { id: "akademik", label: "Akademik" },
  { id: "berita", label: "Berita" },
  { id: "galeri", label: "Galeri" },
  { id: "kontak", label: "Kontak" },
] as const;

export const TICKER = [
  "Asesmen Sumatif Akhir Semester Ganjil berlangsung 1–6 Desember 2026",
  "Pembagian rapor semester ganjil: Jumat, 18 Desember 2026 pukul 08.00 WIB",
  "Libur semester ganjil: 21 Desember 2026 – 2 Januari 2027",
  "Tim OSN SMPN 1 Harapan Bangsa meraih 2 medali emas tingkat provinsi",
  "Informasi PPDB/SPMB Tahun Ajaran 2027/2028 akan diumumkan melalui website ini",
];

export const PRINCIPAL = {
  name: "Dra. Hj. Sri Wahyuningsih, M.Pd.",
  nip: "19710314 199702 2 003",
  quote: "Setiap anak memiliki potensi untuk tumbuh. Tugas sekolah adalah menyiapkan ruang terbaik agar potensi itu berkembang.",
  paragraphs: [
    "Assalamu'alaikum warahmatullahi wabarakatuh, salam sejahtera bagi kita semua. Puji syukur kita panjatkan ke hadirat Tuhan Yang Maha Esa atas segala nikmat dan kesempatan yang diberikan.",
    "Website resmi ini kami hadirkan sebagai jendela informasi SMP Negeri 1 Harapan Bangsa bagi orang tua, peserta didik, alumni, dan masyarakat. Melalui laman ini, Bapak/Ibu dapat mengikuti kegiatan, prestasi, dan pengumuman sekolah secara cepat dan terbuka.",
    "Kami terus menghadirkan pembelajaran yang bermakna, membiasakan karakter baik, serta membuka ruang seluas-luasnya bagi bakat peserta didik — di kelas, di lapangan, maupun di panggung prestasi. Terima kasih atas kepercayaan dan dukungan seluruh orang tua serta mitra sekolah.",
  ],
};

export const STATS: { icon: LucideIcon; value: number; label: string; note: string }[] = [
  { icon: Users, value: 864, label: "Siswa Aktif", note: "Kelas VII–IX" },
  { icon: BookOpen, value: 58, label: "Guru & Tendik", note: "46 guru · 12 tendik" },
  { icon: Calculator, value: 27, label: "Rombongan Belajar", note: "9 rombel per jenjang" },
  { icon: Atom, value: 42, label: "Prestasi 2026", note: "Kota hingga nasional" },
];

export const VISION = "Terwujudnya peserta didik yang beriman, berkarakter Pancasila, berprestasi, dan berbudaya lingkungan.";
export const MISSIONS = [
  "Menumbuhkan penghayatan dan pengamalan ajaran agama dalam kehidupan sehari-hari.",
  "Menyelenggarakan pembelajaran aktif, kreatif, dan berpusat pada peserta didik.",
  "Mengembangkan potensi akademik dan nonakademik melalui pembinaan yang terarah.",
  "Membiasakan nilai-nilai Pancasila melalui budaya sekolah yang disiplin dan santun.",
  "Mewujudkan lingkungan sekolah yang bersih, hijau, dan sehat.",
];
export const GOALS = [
  "Hasil belajar dan asesmen peserta didik meningkat setiap tahun.",
  "Meraih juara lomba akademik dan nonakademik minimal tingkat kota.",
  "Seluruh peserta didik terbiasa beribadah dan berperilaku santun.",
  "Menjadi Sekolah Adiwiyata tingkat provinsi.",
];

export const PROGRAMS = [
  { title: "Kurikulum Merdeka", body: "Pembelajaran berdiferensiasi yang menyesuaikan kebutuhan, minat, dan gaya belajar peserta didik." },
  { title: "Gerakan Literasi Pagi", body: "Membaca 15 menit sebelum pelajaran dimulai, didukung pojok baca di setiap kelas." },
  { title: "Kelas Olimpiade", body: "Pembinaan intensif Matematika, IPA, dan IPS bagi siswa berbakat menuju OSN." },
  { title: "Bimbingan Konseling", body: "Pendampingan studi lanjut, minat bakat, dan kesejahteraan psikologis siswa." },
];

export type Article = {
  id: string;
  category: "Prestasi" | "Pengumuman" | "Kegiatan";
  date: string;
  title: string;
  excerpt: string;
  body: string[];
  icon: LucideIcon;
  colors: [string, string];
};

export const ARTICLES: Article[] = [
  {
    id: "osn-provinsi",
    category: "Prestasi",
    date: "28 November 2026",
    title: "Tim Olimpiade Sains Raih 2 Medali Emas OSN Tingkat Provinsi",
    excerpt: "Raka Pratama (IPA) dan Nabila Putri (Matematika) melaju ke tingkat nasional setelah meraih medali emas.",
    body: [
      "Kabar membanggakan datang dari tim olimpiade SMP Negeri 1 Harapan Bangsa. Pada Olimpiade Sains Nasional (OSN) tingkat provinsi yang berlangsung 24–26 November 2026, dua siswa kami berhasil meraih medali emas.",
      "Raka Pratama (kelas IX-B) meraih emas pada bidang IPA, sementara Nabila Putri (kelas VIII-A) meraih emas pada bidang Matematika. Keduanya berhak mewakili provinsi pada OSN tingkat nasional tahun depan.",
      "Kepala sekolah menyampaikan terima kasih kepada para pembina Kelas Olimpiade dan orang tua yang terus mendampingi. Sekolah akan memberikan pembinaan intensif tambahan menjelang tingkat nasional.",
    ],
    icon: Atom,
    colors: ["#1E3A8A", "#3B82F6"],
  },
  {
    id: "jadwal-asas",
    category: "Pengumuman",
    date: "25 November 2026",
    title: "Jadwal Asesmen Sumatif Akhir Semester Ganjil 2026/2027",
    excerpt: "Asesmen dilaksanakan 1–6 Desember 2026. Peserta didik wajib hadir 15 menit sebelum sesi dimulai.",
    body: [
      "Diberitahukan kepada seluruh peserta didik dan orang tua bahwa Asesmen Sumatif Akhir Semester (ASAS) Ganjil Tahun Ajaran 2026/2027 dilaksanakan pada Senin–Sabtu, 1–6 Desember 2026.",
      "Asesmen dimulai pukul 07.30 WIB dan berlangsung dua sesi per hari. Peserta didik diharapkan hadir 15 menit sebelum sesi dimulai, membawa kartu peserta, serta berseragam sesuai ketentuan.",
      "Jadwal lengkap per mata pelajaran dapat dilihat di papan pengumuman sekolah dan grup wali kelas masing-masing.",
    ],
    icon: Calculator,
    colors: ["#172554", "#1D4ED8"],
  },
  {
    id: "hari-guru",
    category: "Kegiatan",
    date: "25 November 2026",
    title: "Peringatan Hari Guru Nasional Berlangsung Khidmat dan Penuh Haru",
    excerpt: "OSIS menyiapkan upacara, persembahan seni, dan surat terima kasih dari siswa untuk seluruh guru.",
    body: [
      "Bertepatan dengan Hari Guru Nasional, SMP Negeri 1 Harapan Bangsa menggelar upacara bendera yang seluruh petugasnya diisi oleh guru. Suasana terasa khidmat sejak awal hingga akhir.",
      "Setelah upacara, OSIS menampilkan persembahan tari dan paduan suara, dilanjutkan pembacaan surat terima kasih yang ditulis siswa dari setiap kelas.",
      "Kegiatan ditutup dengan ramah tamah antara guru, tenaga kependidikan, dan perwakilan komite sekolah.",
    ],
    icon: Flag,
    colors: ["#1E40AF", "#60A5FA"],
  },
  {
    id: "ecobrick",
    category: "Kegiatan",
    date: "18 November 2026",
    title: "Gelar Karya Siswa: Kelas VIII Olah Sampah Plastik Jadi Ecobrick",
    excerpt: "Lebih dari 1.200 ecobrick dirangkai menjadi bangku taman untuk area literasi sekolah.",
    body: [
      "Peserta didik kelas VIII memamerkan hasil projek pengolahan sampah plastik dalam kegiatan Gelar Karya Siswa di halaman sekolah.",
      "Selama dua bulan, siswa mengumpulkan dan memilah sampah plastik dari rumah dan lingkungan sekolah. Lebih dari 1.200 ecobrick berhasil dibuat lalu dirangkai menjadi bangku taman di area literasi.",
      "Kegiatan ini menjadi bagian dari upaya sekolah menuju Sekolah Adiwiyata tingkat provinsi.",
    ],
    icon: FlaskConical,
    colors: ["#065F46", "#34D399"],
  },
];

export const EXTRAS: { icon: LucideIcon; name: string; schedule: string; coach: string; note: string }[] = [
  { icon: Tent, name: "Pramuka", schedule: "Jumat, 13.30 WIB", coach: "Kak Dadang Supriatna, S.Pd.", note: "Wajib kelas VII" },
  { icon: Flag, name: "Paskibra", schedule: "Selasa & Kamis, 15.00 WIB", coach: "Bapak Asep Hidayat, S.Pd.", note: "Petugas upacara HUT RI" },
  { icon: HeartPulse, name: "PMR", schedule: "Rabu, 15.00 WIB", coach: "Ibu Lilis Kurniasih, S.Kep.", note: "Juara 2 Jumbara kota" },
  { icon: Goal, name: "Futsal", schedule: "Senin & Kamis, 15.30 WIB", coach: "Bapak Rizky Firmansyah, S.Or.", note: "Juara 1 liga pelajar" },
  { icon: Music, name: "Seni Tari", schedule: "Rabu, 14.30 WIB", coach: "Ibu Ratna Dewi, S.Sn.", note: "Tari Jaipong & kreasi" },
  { icon: Atom, name: "Olimpiade Sains", schedule: "Sabtu, 08.00 WIB", coach: "Tim Pembina MIPA", note: "2 emas OSN provinsi" },
];

export const GALLERY: { title: string; tag: "Kegiatan" | "Akademik" | "Ekstrakurikuler"; icon: LucideIcon; colors: [string, string] }[] = [
  { title: "Upacara Hari Guru Nasional", tag: "Kegiatan", icon: Flag, colors: ["#1E3A8A", "#3B82F6"] },
  { title: "Kemah Bakti Pramuka", tag: "Ekstrakurikuler", icon: Tent, colors: ["#166534", "#4ADE80"] },
  { title: "Praktikum IPA di Laboratorium", tag: "Akademik", icon: FlaskConical, colors: ["#0E7490", "#67E8F9"] },
  { title: "Pentas Seni Akhir Semester", tag: "Ekstrakurikuler", icon: Music, colors: ["#9D174D", "#F472B6"] },
  { title: "Gerakan Literasi Pagi", tag: "Akademik", icon: BookOpen, colors: ["#92400E", "#FBBF24"] },
  { title: "Class Meeting Futsal", tag: "Kegiatan", icon: Goal, colors: ["#1E40AF", "#93C5FD"] },
];

export const QUICK_LINKS = [
  { label: "Kemendikdasmen", href: "https://www.kemendikdasmen.go.id" },
  { label: "Dapodik", href: "https://dapo.kemendikdasmen.go.id" },
  { label: "Rapor Pendidikan", href: "https://raporpendidikan.kemendikdasmen.go.id" },
];
