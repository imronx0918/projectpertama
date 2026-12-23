// Data fiktif untuk demo template Adiluhung Prestise. Foto: Unsplash (lisensi bebas pakai komersial).
const img = (name: string) => `/school-demos/adiluhung/${name}.webp`;

export const HERO_IMAGE = img("hero");

export const SCHOOL = {
  name: "Perguruan Adiluhung",
  address: "Jl. Taman Wiyata No. 8, Kota Malang, Jawa Timur",
  phone: "(0341) 555-0188",
  email: "sekretariat@adiluhung.sch.id",
};

export const NAV = [
  { id: "perguruan", label: "Perguruan" },
  { id: "jenjang", label: "Jenjang" },
  { id: "lulusan", label: "Lulusan" },
  { id: "kampus", label: "Kampus" },
  { id: "jurnal", label: "Jurnal" },
] as const;

export const LEVELS = [
  { name: "Sekolah Dasar", age: "6–12 tahun", seats: "2 kelas, 24 siswa per kelas", body: "Membaca, berhitung, dan bertanya. Setiap kelas didampingi dua guru, dan pekerjaan rumah tidak diberikan sampai kelas tiga.", image: img("perpustakaan"), alt: "Rak buku melengkung di perpustakaan" },
  { name: "Sekolah Menengah Pertama", age: "12–15 tahun", seats: "3 kelas, 26 siswa per kelas", body: "Siswa mulai memilih: satu cabang seni, satu cabang olahraga, dan satu proyek penelitian kecil setiap tahun.", image: img("olahraga"), alt: "Bola basket melewati ring" },
  { name: "Sekolah Menengah Atas", age: "15–18 tahun", seats: "4 kelas, 26 siswa per kelas", body: "Peminatan sains, sosial, dan bahasa, dengan pembimbing karier yang sama sejak kelas sepuluh hingga pengumuman kampus.", image: img("laboratorium"), alt: "Gelas kimia di meja laboratorium" },
  { name: "Asrama", age: "Mulai kelas tujuh", seats: "160 tempat, putra dan putri terpisah", body: "Dua siswa per kamar, wali asrama yang tinggal di lantai yang sama, dan jam belajar malam bersama guru.", image: img("asrama"), alt: "Gedung asrama berwarna putih" },
];

/** Persentase berjumlah 100. */
export const DESTINATIONS = [
  { label: "Perguruan tinggi negeri", value: 61 },
  { label: "Perguruan tinggi swasta", value: 22 },
  { label: "Kampus luar negeri", value: 11 },
  { label: "Jalur lain", value: 6 },
];

export const CAMPUS = [
  { title: "Gedung Utama", body: "Ruang kelas, aula 600 kursi, dan kantor perguruan.", image: img("gedung"), wide: true },
  { title: "Perpustakaan Lingkar", body: "38.000 judul, buka hingga pukul 21.00.", image: img("ruang-baca"), wide: false },
  { title: "Halaman Barat", body: "Lapangan terbuka dan jalur pagi menuju asrama.", image: img("halaman"), wide: false },
  { title: "Sayap Timur", body: "Studio seni, ruang musik, dan kantin.", image: img("kampus"), wide: true },
];

export const JOURNAL = [
  { date: "12 Desember 2026", kind: "Prestasi", title: "Tim riset SMA meneliti air sungai Brantas selama sembilan bulan. Hasilnya kini dipakai warga." },
  { date: "4 Desember 2026", kind: "Seni", title: "Orkes siswa membuka musim konser dengan karya komponis Indonesia" },
  { date: "26 November 2026", kind: "Kampus", title: "Perpustakaan Lingkar memperpanjang jam buka selama pekan ujian" },
  { date: "15 November 2026", kind: "Asrama", title: "Catatan seorang wali asrama tentang tahun pertama jauh dari rumah" },
];

export const VISIT_DATES = [
  { id: "2027-01-16", day: "16", month: "Januari", weekday: "Sabtu" },
  { id: "2027-01-23", day: "23", month: "Januari", weekday: "Sabtu" },
  { id: "2027-02-06", day: "6", month: "Februari", weekday: "Sabtu" },
  { id: "2027-02-20", day: "20", month: "Februari", weekday: "Sabtu" },
];
export const VISIT_SESSIONS = ["08.30", "10.30", "13.30"];
