// Jasa Website Sekolah: tipe, data awal (seed + fallback), skema bayar, dan perangkai pesan WhatsApp.
// Modul murni (tanpa impor server) agar bisa dipakai server, client, seed, dan tes.

/** Slug yang punya halaman demo di src/components/school-demos. Urutan = urutan bawaan. */
export const SCHOOL_DEMO_SLUGS = ["nusantara-akademika", "cendekia-modern", "al-mizan-terpadu", "adiluhung-prestise", "cakrawala-falak"] as const;
export type SchoolDemoSlug = (typeof SCHOOL_DEMO_SLUGS)[number];
export const isSchoolDemoSlug = (v: string): v is SchoolDemoSlug => (SCHOOL_DEMO_SLUGS as readonly string[]).includes(v);

export type SchoolTemplateDTO = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  targetAudience: string;
  themeColor: string;
  oneTimePrice: number;
  annualPrice: number;
  badge: string | null;
  features: string[];
  highlights: string[];
  sortOrder: number;
};

export type PaymentScheme = "ONE_TIME" | "ANNUAL";

export const PAYMENT_SCHEMES: Record<PaymentScheme, { label: string; short: string; unit: string; summary: string; points: string[] }> = {
  ONE_TIME: {
    label: "Beli Putus (Terima Beres)",
    short: "Beli Putus",
    unit: "sekali bayar",
    summary: "Bayar sekali, website beserta kode sumbernya menjadi milik sekolah.",
    points: [
      "Termasuk domain .sch.id, hosting, dan SSL tahun pertama",
      "Kode sumber & akun admin diserahkan penuh ke sekolah",
      "Garansi perbaikan kendala teknis 3 bulan",
      "Tahun berikutnya cukup bayar perpanjangan domain & hosting",
    ],
  },
  ANNUAL: {
    label: "Langganan Tahunan (Hemat Awal)",
    short: "Langganan",
    unit: "per tahun",
    summary: "Biaya awal ringan, dibayar per tahun ajaran dan semuanya kami rawat.",
    points: [
      "Sudah termasuk domain .sch.id, hosting, dan SSL selama berlangganan",
      "Backup berkala, pembaruan keamanan, dan pemantauan server",
      "Dukungan teknis & bantuan operator selama masa langganan",
      "Mudah dianggarkan sebagai biaya rutin tahunan sekolah",
    ],
  },
};

const rupiah = new Intl.NumberFormat("id-ID");
export const formatRupiahID = (n: number) => "Rp" + rupiah.format(n);

/** Rp1.500.000 → "Rp1,5 jt", Rp650.000 → "Rp650 rb" (untuk bar demo yang sempit). */
export function formatRupiahShort(n: number) {
  if (n >= 1_000_000) return `Rp${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt`;
  if (n >= 1_000) return `Rp${Math.round(n / 1_000).toLocaleString("id-ID")} rb`;
  return formatRupiahID(n);
}

export const priceFor = (t: Pick<SchoolTemplateDTO, "oneTimePrice" | "annualPrice">, scheme: PaymentScheme) =>
  scheme === "ONE_TIME" ? t.oneTimePrice : t.annualPrice;

export type SchoolOrderInput = {
  templateName: string;
  scheme: PaymentScheme;
  price: number;
  buyerName: string;
  position: string;
  institution: string;
};

/** Pesan WhatsApp terstruktur untuk admin zars.my.id. */
export function buildSchoolOrderMessage(o: SchoolOrderInput) {
  return [
    "Assalamu'alaikum / Salam sejahtera, Admin zars.my.id.",
    "Saya ingin memesan jasa pembuatan website sekolah dengan rincian berikut:",
    "",
    "*DETAIL PEMESANAN*",
    `• Template: ${o.templateName}`,
    `• Skema bayar: ${PAYMENT_SCHEMES[o.scheme].label}`,
    `• Harga: ${formatRupiahID(o.price)} (${PAYMENT_SCHEMES[o.scheme].unit})`,
    "",
    "*DATA PEMESAN*",
    `• Nama: ${o.buyerName.trim()}`,
    `• Jabatan: ${o.position.trim()}`,
    `• Sekolah/Yayasan: ${o.institution.trim()}`,
    "",
    "Mohon informasi langkah selanjutnya. Terima kasih.",
  ].join("\n");
}

type StarterTemplate = Omit<SchoolTemplateDTO, "id"> & { isActive: boolean };

/** Data awal template (seed & fallback saat tabel kosong). Harga/fitur selanjutnya diubah dari /admin. */
export const starterSchoolTemplates: StarterTemplate[] = [
  {
    name: "Nusantara Akademika",
    slug: "nusantara-akademika",
    tagline: "Website profil resmi yang rapi, formal, dan mudah dikelola operator sekolah.",
    targetAudience: "SD / SMP Negeri & Swasta (Profil Resmi Standar)",
    themeColor: "#1E3A8A",
    oneTimePrice: 1_500_000,
    annualPrice: 650_000,
    badge: null,
    features: [
      "Beranda dengan info ticker pengumuman",
      "Profil, sejarah, visi, misi & tujuan sekolah",
      "Sambutan Kepala Sekolah",
      "Statistik siswa, guru & tendik, rombel",
      "Berita & pengumuman dengan kategori",
      "Galeri kegiatan & ekstrakurikuler",
      "Halaman kontak + peta lokasi",
      "Panel admin untuk operator sekolah",
    ],
    highlights: ["Tampilan resmi khas instansi pendidikan", "Ringan dibuka di HP dengan sinyal terbatas", "Cocok untuk kebutuhan akreditasi & keterbukaan informasi"],
    isActive: true,
    sortOrder: 0,
  },
  {
    name: "Cendekia Modern",
    slug: "cendekia-modern",
    tagline: "Website modern berfokus PPDB online dan promosi program keahlian.",
    targetAudience: "SMK / SMA Unggulan & Sekolah Kejuruan (Fokus PPDB & Jurusan)",
    themeColor: "#047857",
    oneTimePrice: 2_800_000,
    annualPrice: 1_100_000,
    badge: "Paling Diminati",
    features: [
      "Semua fitur Nusantara Akademika",
      "Katalog program keahlian / jurusan interaktif",
      "PPDB online: formulir & bukti pendaftaran",
      "Alur, syarat berkas & jadwal gelombang PPDB",
      "Mitra industri (DUDI) & Bursa Kerja Khusus",
      "Testimoni & data keterserapan alumni",
      "Berita prestasi & agenda sekolah",
    ],
    highlights: ["Desain bento grid yang segar dan modern", "Dirancang untuk menaikkan jumlah pendaftar", "Menonjolkan link and match dengan industri"],
    isActive: true,
    sortOrder: 1,
  },
  {
    name: "Al-Mizan Terpadu",
    slug: "al-mizan-terpadu",
    tagline: "Portal yayasan & pondok pesantren yang menaungi banyak unit pendidikan.",
    targetAudience: "Yayasan Pendidikan & Pondok Pesantren Multi-Unit",
    themeColor: "#065F46",
    oneTimePrice: 4_500_000,
    annualPrice: 1_750_000,
    badge: "Paket Lengkap Yayasan",
    features: [
      "Portal multi-unit: SMP/MTs, SMK/MA, Diniyah, BLK",
      "Profil yayasan, pengurus & dewan pengasuh",
      "Penerimaan santri/siswa baru per unit",
      "Jadwal kegiatan harian & agenda tahunan",
      "Konsultasi panitia PSB via WhatsApp",
      "Berita & galeri terpusat lintas unit",
      "Bantuan domain .sch.id untuk setiap unit berizin",
    ],
    highlights: ["Satu portal untuk seluruh unit yayasan", "Nuansa religius-modern yang elegan", "Cocok untuk pesantren dengan sekolah formal"],
    isActive: true,
    sortOrder: 2,
  },
  {
    name: "Adiluhung Prestise",
    slug: "adiluhung-prestise",
    tagline: "Website bergaya majalah arsitektur untuk lembaga yang ingin tampil berkelas dan dipercaya.",
    targetAudience: "Sekolah Swasta Unggulan, Boarding School & Yayasan Premium",
    themeColor: "#5A1226",
    oneTimePrice: 7_500_000,
    annualPrice: 2_900_000,
    badge: "Prestise",
    features: [
      "Halaman pembuka dengan foto layar penuh",
      "Reservasi kunjungan kampus: pilih tanggal & sesi",
      "Jadwal penerimaan siswa baru",
      "Profil tiap jenjang & asrama dengan foto",
      "Data tujuan lulusan yang mudah dibaca",
      "Galeri kampus geser",
      "Jurnal: berita, prestasi & cerita sekolah",
      "Panel admin untuk operator sekolah",
    ],
    highlights: ["Tata letak editorial, bukan template umum", "Mengutamakan foto asli lembaga Anda", "Nyaman dibuka di HP maupun layar lebar"],
    isActive: true,
    sortOrder: 3,
  },
  {
    name: "Cakrawala Falak",
    slug: "cakrawala-falak",
    tagline: "Website bernuansa langit malam untuk pesantren tahfidz dan sekolah Islam berbasis sains.",
    targetAudience: "Pesantren Tahfidz, Boarding School Islam & Sekolah Sains",
    themeColor: "#E0A27A",
    oneTimePrice: 6_500_000,
    annualPrice: 2_500_000,
    badge: null,
    features: [
      "Halaman pembuka dengan ilustrasi astrolab bergerak",
      "Tanggal hijriah & fase bulan harian (perkiraan hisab)",
      "Jadwal kegiatan santri dalam lingkaran 24 jam",
      "Target hafalan 30 juz per kelas",
      "Profil pengasuh & pengajar",
      "Rincian biaya yang terbuka",
      "Formulir pendaftaran santri baru",
      "Panel admin untuk operator pesantren",
    ],
    highlights: ["Ilustrasi khusus, tampil tanpa perlu foto", "Ringan dibuka di HP", "Cocok untuk pesantren tahfidz & sains"],
    isActive: true,
    sortOrder: 4,
  },
];
