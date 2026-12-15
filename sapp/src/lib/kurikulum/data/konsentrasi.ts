export interface KonsentrasiSeed {
  kode: string;
  nama: string;
  programKeahlian: string;
  bidang: string;
  /** Elemen teknis CP Dasar-Dasar Program Keahlian (Fase E), selain elemen umum. */
  elemenTeknisDDPK: string[];
  /** Elemen CP Konsentrasi Keahlian (Fase F). */
  elemenKK: string[];
}

export const KONSENTRASI_SEED: KonsentrasiSeed[] = [
  {
    kode: "TKJ",
    nama: "Teknik Komputer dan Jaringan (TKJ)",
    programKeahlian: "Teknik Jaringan Komputer dan Telekomunikasi (TJKT)",
    bidang: "Teknologi Informasi",
    elemenTeknisDDPK: ["Dasar-dasar sistem komputer dan jaringan", "Media dan jaringan telekomunikasi", "Penggunaan alat ukur jaringan"],
    elemenKK: ["Perencanaan dan pengalamatan jaringan", "Teknologi jaringan kabel dan nirkabel", "Keamanan jaringan", "Pemasangan dan konfigurasi perangkat jaringan", "Administrasi sistem jaringan"],
  },
  {
    kode: "RPL",
    nama: "Rekayasa Perangkat Lunak (RPL)",
    programKeahlian: "Pengembangan Perangkat Lunak dan Gim (PPLG)",
    bidang: "Teknologi Informasi",
    elemenTeknisDDPK: ["Orientasi dasar pengembangan perangkat lunak dan gim", "Berpikir komputasional", "Pemrograman terstruktur dan berorientasi objek dasar"],
    elemenKK: ["Analisis dan desain perangkat lunak", "Pemrograman berorientasi objek", "Basis data", "Pemrograman web", "Pemrograman perangkat bergerak"],
  },
  {
    kode: "DKV",
    nama: "Desain Komunikasi Visual (DKV)",
    programKeahlian: "Desain Komunikasi Visual (DKV)",
    bidang: "Seni dan Ekonomi Kreatif",
    elemenTeknisDDPK: ["Elemen dan prinsip desain", "Sketsa dan ilustrasi", "Tipografi dan fotografi dasar", "Perangkat lunak desain"],
    elemenKK: ["Perancangan identitas visual", "Desain publikasi dan kemasan", "Fotografi dan videografi komersial", "Desain media digital dan antarmuka", "Manajemen proyek desain"],
  },
  {
    kode: "TKR",
    nama: "Teknik Kendaraan Ringan (TKR)",
    programKeahlian: "Teknik Otomotif (TO)",
    bidang: "Teknologi Manufaktur dan Rekayasa",
    elemenTeknisDDPK: ["Teknik dasar otomotif", "Alat ukur dan alat tangan otomotif", "Gambar teknik otomotif"],
    elemenKK: ["Pemeliharaan mesin kendaraan ringan", "Pemeliharaan sasis dan pemindah tenaga", "Pemeliharaan kelistrikan kendaraan ringan", "Sistem injeksi dan diagnosis kendaraan", "Manajemen bengkel otomotif"],
  },
  {
    kode: "TBSM",
    nama: "Teknik dan Bisnis Sepeda Motor (TBSM)",
    programKeahlian: "Teknik Otomotif (TO)",
    bidang: "Teknologi Manufaktur dan Rekayasa",
    elemenTeknisDDPK: ["Teknik dasar otomotif", "Alat ukur dan alat tangan otomotif", "Gambar teknik otomotif"],
    elemenKK: ["Pemeliharaan mesin sepeda motor", "Pemeliharaan sasis sepeda motor", "Pemeliharaan kelistrikan sepeda motor", "Sistem injeksi sepeda motor", "Pengelolaan bisnis bengkel sepeda motor"],
  },
  {
    kode: "TITL",
    nama: "Teknik Instalasi Tenaga Listrik (TITL)",
    programKeahlian: "Teknik Ketenagalistrikan",
    bidang: "Teknologi Manufaktur dan Rekayasa",
    elemenTeknisDDPK: ["Dasar-dasar listrik dan elektronika", "Alat ukur listrik", "Gambar teknik listrik"],
    elemenKK: ["Instalasi penerangan listrik", "Instalasi tenaga listrik", "Instalasi motor listrik dan kendali", "Perbaikan peralatan listrik", "Instalasi PLTS dan energi terbarukan"],
  },
  {
    kode: "AKL",
    nama: "Akuntansi Keuangan Lembaga (AKL)",
    programKeahlian: "Akuntansi dan Keuangan Lembaga (AKL)",
    bidang: "Bisnis dan Manajemen",
    elemenTeknisDDPK: ["Akuntansi dasar dan siklus akuntansi", "Pengelolaan kas", "Etika profesi akuntansi"],
    elemenKK: ["Akuntansi keuangan", "Akuntansi biaya manufaktur", "Komputer akuntansi", "Perpajakan", "Akuntansi lembaga/instansi pemerintah"],
  },
  {
    kode: "PBS",
    nama: "Layanan Perbankan Syariah (PBS)",
    programKeahlian: "Akuntansi dan Keuangan Lembaga (AKL)",
    bidang: "Bisnis dan Manajemen",
    elemenTeknisDDPK: ["Akuntansi dasar dan siklus akuntansi", "Prinsip dasar keuangan dan perbankan syariah", "Etika profesi"],
    elemenKK: ["Layanan produk penghimpunan dana syariah", "Layanan produk pembiayaan syariah", "Layanan jasa perbankan syariah", "Akuntansi perbankan syariah", "Pelayanan nasabah (customer service & teller)"],
  },
  {
    kode: "MPLB",
    nama: "Manajemen Perkantoran (MP)",
    programKeahlian: "Manajemen Perkantoran dan Layanan Bisnis (MPLB)",
    bidang: "Bisnis dan Manajemen",
    elemenTeknisDDPK: ["Pengelolaan administrasi umum", "Komunikasi di tempat kerja", "Teknologi kantor"],
    elemenKK: ["Pengelolaan kearsipan", "Pengelolaan rapat dan pertemuan", "Pengelolaan sarana dan prasarana kantor", "Pengelolaan keuangan sederhana", "Layanan bisnis dan humas"],
  },
  {
    kode: "BD",
    nama: "Bisnis Digital (BD)",
    programKeahlian: "Pemasaran",
    bidang: "Bisnis dan Manajemen",
    elemenTeknisDDPK: ["Dasar-dasar pemasaran", "Perilaku konsumen", "Komunikasi bisnis"],
    elemenKK: ["Riset pasar digital", "Marketplace dan toko daring", "Konten pemasaran digital", "Pengelolaan media sosial bisnis", "Analisis data penjualan"],
  },
  {
    kode: "KUL",
    nama: "Kuliner",
    programKeahlian: "Kuliner",
    bidang: "Pariwisata",
    elemenTeknisDDPK: ["Pengetahuan bahan makanan", "Sanitasi, higiene, dan keamanan pangan", "Teknik dasar pengolahan makanan"],
    elemenKK: ["Pengolahan dan penyajian makanan Indonesia", "Pengolahan makanan kontinental", "Pastry dan bakery", "Manajemen dapur", "Kewirausahaan boga"],
  },
  {
    kode: "FKK",
    nama: "Farmasi Klinis dan Komunitas",
    programKeahlian: "Farmasi",
    bidang: "Kesehatan dan Pekerjaan Sosial",
    elemenTeknisDDPK: ["Dasar-dasar kefarmasian", "Anatomi fisiologi dan farmakologi dasar", "Pelayanan kefarmasian dasar"],
    elemenKK: ["Farmakognosi", "Farmasetika dan peracikan", "Administrasi dan pelayanan farmasi", "Kimia farmasi", "Farmakologi"],
  },
];
