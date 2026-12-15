import type { Jenjang, Semester } from "@/lib/types";

/**
 * Katalog daftar isi bawaan untuk tombol "Isi Otomatis dari Referensi Buku Umum".
 * Disusun dari lingkup materi CP Kurikulum Merdeka dan urutan umum buku teks.
 * Format ringkas: satu baris = satu bab → "Judul Bab | Sub-bab; Sub-bab; ...".
 * Bila kombinasi tidak tersedia di katalog, sistem menyusun daftar isi dari elemen CP.
 */
export const JUDUL_KATALOG = "Katalog Referensi Umum SAPP (lingkup materi CP Kurikulum Merdeka)";

interface Raw {
  j: Jenjang;
  k: number;
  m: string; // mapelKey
  ganjil: string;
  genap: string;
}

const RAW: Raw[] = [
  // ───────── MATEMATIKA SD ─────────
  { j: "SD", k: 1, m: "matematika",
    ganjil: `Bilangan sampai 10 | Membilang benda; Membaca dan menulis lambang bilangan; Membandingkan banyak benda
Penjumlahan sampai 10 | Makna penjumlahan; Penjumlahan dengan benda konkret; Kalimat matematika penjumlahan
Pengurangan sampai 10 | Makna pengurangan; Pengurangan dengan benda konkret; Hubungan penjumlahan dan pengurangan
Mengenal Bentuk Bangun | Bangun datar di sekitar kita; Bangun ruang di sekitar kita`,
    genap: `Bilangan sampai 20 | Membilang sampai 20; Nilai tempat puluhan dan satuan; Mengurutkan bilangan
Penjumlahan dan Pengurangan sampai 20 | Penjumlahan bilangan; Pengurangan bilangan; Soal cerita
Pengukuran Panjang dan Berat | Membandingkan panjang; Membandingkan berat; Satuan tidak baku
Data Sederhana | Mengelompokkan benda; Turus dan piktogram` },
  { j: "SD", k: 2, m: "matematika",
    ganjil: `Bilangan sampai 100 | Membilang dan nilai tempat; Membandingkan dan mengurutkan; Bilangan genap dan ganjil
Penjumlahan dan Pengurangan sampai 100 | Penjumlahan bersusun; Pengurangan bersusun; Soal cerita
Pengukuran Panjang | Satuan tidak baku; Satuan baku cm dan m
Bangun Datar | Mengenal ciri bangun datar; Menyusun bangun datar`,
    genap: `Perkalian | Makna perkalian sebagai penjumlahan berulang; Perkalian bilangan 1–5; Soal cerita perkalian
Pembagian | Makna pembagian; Pembagian sebagai pengurangan berulang
Pengukuran Berat dan Waktu | Satuan berat; Membaca jam
Data dan Diagram Gambar | Mengumpulkan data; Menyajikan diagram gambar` },
  { j: "SD", k: 3, m: "matematika",
    ganjil: `Bilangan Cacah sampai 1.000 | Nilai tempat ratusan; Membandingkan dan mengurutkan; Pembulatan
Penjumlahan dan Pengurangan | Penjumlahan bersusun panjang; Pengurangan bersusun; Soal cerita
Perkalian dan Pembagian | Perkalian bilangan satu angka; Pembagian bilangan; Hubungan perkalian dan pembagian
Pecahan Sederhana | Mengenal pecahan setengah, sepertiga, seperempat; Membandingkan pecahan`,
    genap: `Pengukuran Panjang dan Berat | Satuan baku panjang; Satuan baku berat; Konversi satuan
Waktu | Membaca jam; Satuan waktu
Bangun Datar | Ciri-ciri segi banyak; Keliling bangun datar
Diagram Gambar dan Diagram Batang | Menyajikan data; Membaca diagram` },
  { j: "SD", k: 4, m: "matematika",
    ganjil: `Bilangan Cacah sampai 10.000 | Nilai tempat ribuan; Membandingkan dan mengurutkan; Menaksir dan membulatkan
Penjumlahan dan Pengurangan Bilangan Cacah | Strategi penjumlahan; Strategi pengurangan; Pemecahan masalah
Perkalian dan Pembagian | Faktor dan kelipatan; Perkalian bersusun; Pembagian bersusun
Pecahan | Pecahan senilai; Membandingkan pecahan; Pecahan pada garis bilangan`,
    genap: `Pola Bilangan | Pola gambar; Pola bilangan
Pengukuran Luas | Luas dengan satuan persegi; Luas persegi dan persegi panjang
Bangun Datar | Segi banyak beraturan; Menyusun dan mengurai bangun datar
Data | Mengumpulkan data; Diagram batang; Membaca dan menafsirkan data` },
  { j: "SD", k: 5, m: "matematika",
    ganjil: `Bilangan Cacah sampai 100.000 | Nilai tempat; Operasi hitung campuran; Menaksir hasil
Faktor dan Kelipatan | Faktor bilangan; Kelipatan bilangan; KPK dan FPB
Pecahan | Penjumlahan dan pengurangan pecahan; Pecahan campuran; Pecahan desimal
Pengukuran Sudut | Jenis sudut; Mengukur sudut dengan busur`,
    genap: `Perbandingan dan Skala | Perbandingan dua besaran; Skala pada peta
Kecepatan dan Debit | Kecepatan; Debit
Bangun Ruang | Kubus dan balok; Jaring-jaring; Volume kubus dan balok
Penyajian Data | Tabel; Diagram batang dan garis; Modus` },
  { j: "SD", k: 6, m: "matematika",
    ganjil: `Bilangan Bulat | Mengenal bilangan negatif; Operasi bilangan bulat; Garis bilangan
Operasi Hitung Campuran | Urutan operasi; Pecahan, desimal, dan persen
Lingkaran | Unsur-unsur lingkaran; Keliling lingkaran; Luas lingkaran
Bangun Ruang | Prisma dan tabung; Limas dan kerucut; Bola`,
    genap: `Volume Bangun Ruang | Volume prisma dan tabung; Volume gabungan bangun ruang
Koordinat | Sistem koordinat; Letak titik pada denah
Statistika | Rata-rata, median, modus; Diagram lingkaran
Peluang Sederhana | Kejadian pasti, mungkin, mustahil; Percobaan sederhana` },
  // ───────── MATEMATIKA SMP ─────────
  { j: "SMP", k: 7, m: "matematika",
    ganjil: `Bilangan Bulat | Mengenal bilangan bulat; Penjumlahan dan pengurangan; Perkalian dan pembagian; Sifat-sifat operasi
Bilangan Rasional | Pecahan dan desimal; Operasi bilangan rasional; Bilangan berpangkat dan notasi ilmiah
Rasio | Rasio dan perbandingan; Perbandingan senilai; Perbandingan berbalik nilai
Bentuk Aljabar | Unsur-unsur aljabar; Operasi bentuk aljabar`,
    genap: `Persamaan dan Pertidaksamaan Linear Satu Variabel | Kalimat terbuka; Persamaan linear satu variabel; Pertidaksamaan linear satu variabel
Aritmetika Sosial | Untung dan rugi; Diskon, pajak, dan bunga tunggal
Garis dan Sudut | Hubungan antargaris; Jenis dan hubungan sudut
Data dan Diagram | Pengumpulan data; Diagram batang, garis, dan lingkaran` },
  { j: "SMP", k: 8, m: "matematika",
    ganjil: `Bilangan Berpangkat dan Bentuk Akar | Sifat bilangan berpangkat; Bentuk akar; Notasi ilmiah
Teorema Pythagoras | Pembuktian teorema; Tripel Pythagoras; Penerapan dalam masalah nyata
Relasi dan Fungsi | Relasi; Fungsi dan representasinya; Fungsi linear
Persamaan Garis Lurus | Gradien; Persamaan garis; Grafik garis lurus`,
    genap: `Sistem Persamaan Linear Dua Variabel | Metode grafik; Metode substitusi dan eliminasi; Masalah kontekstual
Lingkaran | Unsur-unsur lingkaran; Sudut pusat dan keliling; Panjang busur dan luas juring
Bangun Ruang Sisi Datar | Luas permukaan kubus, balok, prisma, limas; Volume bangun ruang
Statistika | Ukuran pemusatan; Ukuran penyebaran` },
  { j: "SMP", k: 9, m: "matematika",
    ganjil: `Persamaan dan Fungsi Kuadrat | Persamaan kuadrat; Akar-akar persamaan kuadrat; Grafik fungsi kuadrat
Transformasi Geometri | Translasi; Refleksi; Rotasi; Dilatasi
Kesebangunan dan Kekongruenan | Bangun yang sebangun; Bangun yang kongruen; Penerapan`,
    genap: `Bangun Ruang Sisi Lengkung | Tabung; Kerucut; Bola
Peluang | Ruang sampel; Peluang empirik dan teoretik
Statistika dan Analisis Data | Menyajikan data; Menafsirkan data dan menarik kesimpulan` },
  // ───────── MATEMATIKA SMK ─────────
  { j: "SMK", k: 10, m: "matematika",
    ganjil: `Eksponen dan Logaritma | Sifat-sifat eksponen; Bentuk akar; Sifat-sifat logaritma
Barisan dan Deret | Barisan dan deret aritmetika; Barisan dan deret geometri; Bunga, pertumbuhan, dan peluruhan
Vektor | Konsep vektor; Operasi vektor`,
    genap: `Trigonometri | Perbandingan trigonometri segitiga siku-siku; Sudut istimewa; Penerapan trigonometri
Sistem Persamaan dan Pertidaksamaan Linear | SPLTV; Pertidaksamaan linear dua variabel
Fungsi Kuadrat | Grafik fungsi kuadrat; Penerapan fungsi kuadrat
Statistika | Penyajian data; Ukuran pemusatan dan penyebaran` },
  { j: "SMK", k: 11, m: "matematika",
    ganjil: `Matriks | Jenis dan operasi matriks; Determinan dan invers; Penerapan matriks
Program Linear | Model matematika; Nilai optimum fungsi objektif
Fungsi | Fungsi komposisi; Fungsi invers`,
    genap: `Geometri Bidang dan Ruang | Jarak titik, garis, dan bidang; Luas dan volume bangun ruang
Peluang | Kaidah pencacahan; Permutasi dan kombinasi; Peluang kejadian majemuk
Lingkaran | Persamaan lingkaran; Garis singgung lingkaran` },
  // ───────── IPAS SD ─────────
  { j: "SD", k: 3, m: "ilmu pengetahuan alam dan sosial ipas",
    ganjil: `Ciri-Ciri Makhluk Hidup | Makhluk hidup dan benda mati; Kebutuhan makhluk hidup
Wujud Benda dan Perubahannya | Benda padat, cair, gas; Perubahan wujud benda
Energi dan Perubahannya | Sumber energi; Perubahan bentuk energi`,
    genap: `Cuaca dan Musim | Mengenal cuaca; Musim di Indonesia
Lingkungan Sekitarku | Lingkungan rumah dan sekolah; Peta sederhana
Keluarga dan Kerja Sama | Peran anggota keluarga; Kerja sama di sekolah` },
  { j: "SD", k: 4, m: "ilmu pengetahuan alam dan sosial ipas",
    ganjil: `Tumbuhan, Sumber Kehidupan di Bumi | Bagian tubuh tumbuhan dan fungsinya; Fotosintesis; Perkembangbiakan tumbuhan
Wujud Zat dan Perubahannya | Wujud zat; Perubahan wujud zat
Gaya di Sekitar Kita | Jenis-jenis gaya; Pengaruh gaya terhadap benda
Mengubah Bentuk Energi | Sumber energi; Perubahan bentuk energi`,
    genap: `Cerita tentang Daerahku | Kenampakan alam daerahku; Pemanfaatan sumber daya alam
Indonesiaku Kaya Budaya | Keragaman budaya; Kearifan lokal
Kekayaan Sejarah Daerahku | Sejarah daerah; Tokoh dan peninggalan sejarah
Ekonomi di Sekitarku | Kebutuhan dan keinginan; Kegiatan jual beli` },
  { j: "SD", k: 5, m: "ilmu pengetahuan alam dan sosial ipas",
    ganjil: `Melihat karena Cahaya, Mendengar karena Bunyi | Sifat cahaya; Alat optik; Bunyi dan pendengaran
Harmoni dalam Ekosistem | Komponen ekosistem; Rantai dan jaring makanan
Magnet, Listrik, dan Teknologi | Sifat magnet; Rangkaian listrik sederhana; Teknologi di sekitar kita
Bumi Kita | Lapisan bumi; Perubahan permukaan bumi`,
    genap: `Indonesiaku, Negeri Kepulauan | Letak geografis Indonesia; Kenampakan alam Indonesia
Kegiatan Ekonomi Masyarakat | Kegiatan produksi, distribusi, konsumsi; Kegiatan ekonomi berdasarkan wilayah
Keragaman Sosial Budaya Indonesia | Keragaman suku dan budaya; Sikap menghargai keragaman
Kerajaan di Indonesia | Kerajaan Hindu-Buddha; Kerajaan Islam` },
  { j: "SD", k: 6, m: "ilmu pengetahuan alam dan sosial ipas",
    ganjil: `Sistem Organ Tubuh Manusia | Sistem pernapasan; Sistem pencernaan; Sistem peredaran darah
Pertumbuhan dan Perkembangan Manusia | Masa pubertas; Menjaga kesehatan reproduksi
Tata Surya | Matahari dan planet; Rotasi dan revolusi bumi
Listrik dan Energi | Rangkaian seri dan paralel; Hemat energi`,
    genap: `Indonesia dan Negara Tetangga | Negara-negara ASEAN; Kerja sama ASEAN
Perjuangan Bangsa Indonesia | Masa penjajahan; Perjuangan meraih kemerdekaan
Globalisasi | Pengaruh globalisasi; Sikap menghadapi globalisasi
Wirausaha | Peluang usaha; Merencanakan usaha sederhana` },
  // ───────── IPA SMP ─────────
  { j: "SMP", k: 7, m: "ilmu pengetahuan alam ipa",
    ganjil: `Hakikat Ilmu Sains dan Metode Ilmiah | Ruang lingkup IPA; Keselamatan kerja di laboratorium; Metode ilmiah
Zat dan Perubahannya | Wujud zat dan perubahannya; Sifat fisika dan kimia; Unsur, senyawa, campuran
Suhu, Kalor, dan Pemuaian | Suhu dan termometer; Kalor dan perpindahannya; Pemuaian`,
    genap: `Gerak dan Gaya | Gerak lurus; Gaya dan Hukum Newton
Klasifikasi Makhluk Hidup | Ciri makhluk hidup; Sistem klasifikasi
Ekologi dan Keanekaragaman Hayati | Ekosistem dan interaksinya; Keanekaragaman hayati Indonesia
Bumi dan Tata Surya | Sistem tata surya; Gerhana dan pasang surut` },
  { j: "SMP", k: 8, m: "ilmu pengetahuan alam ipa",
    ganjil: `Usaha, Energi, dan Pesawat Sederhana | Usaha dan energi; Pesawat sederhana
Sel dan Organisasi Kehidupan | Struktur dan fungsi sel; Organisasi kehidupan
Sistem Gerak dan Sistem Pencernaan | Rangka dan otot; Organ pencernaan dan zat makanan
Zat Aditif dan Adiktif | Zat aditif pada makanan; Bahaya zat adiktif`,
    genap: `Tekanan Zat | Tekanan zat padat, cair, dan gas; Penerapan dalam kehidupan
Sistem Pernapasan dan Peredaran Darah | Organ pernapasan; Organ peredaran darah
Getaran, Gelombang, dan Bunyi | Getaran dan gelombang; Bunyi
Cahaya dan Alat Optik | Sifat cahaya; Cermin dan lensa; Alat optik` },
  { j: "SMP", k: 9, m: "ilmu pengetahuan alam ipa",
    ganjil: `Sistem Reproduksi dan Pewarisan Sifat | Sistem reproduksi manusia; Pewarisan sifat
Listrik Statis dan Dinamis | Listrik statis; Rangkaian listrik dan hukum Ohm; Energi listrik
Kemagnetan | Medan magnet; Induksi elektromagnetik`,
    genap: `Bioteknologi | Bioteknologi konvensional; Bioteknologi modern
Partikel Penyusun Benda | Atom, ion, molekul; Sifat bahan
Tanah dan Keberlangsungan Kehidupan | Proses pembentukan tanah; Organisme tanah` },
  // ───────── BAHASA INDONESIA ─────────
  { j: "SMP", k: 7, m: "bahasa indonesia",
    ganjil: `Teks Deskripsi | Ciri dan struktur teks deskripsi; Kaidah kebahasaan; Menulis teks deskripsi
Teks Narasi (Cerita Fantasi) | Unsur intrinsik; Struktur cerita fantasi; Menulis cerita fantasi
Teks Prosedur | Tujuan dan struktur; Kalimat perintah dan konjungsi; Menyusun teks prosedur`,
    genap: `Teks Laporan Hasil Observasi | Struktur dan ciri; Kaidah kebahasaan; Menulis laporan observasi
Puisi Rakyat | Pantun, syair, gurindam; Menulis puisi rakyat
Surat Pribadi dan Surat Dinas | Unsur-unsur surat; Menulis surat
Literasi Buku Fiksi dan Nonfiksi | Membaca buku; Menulis tanggapan` },
  { j: "SMP", k: 8, m: "bahasa indonesia",
    ganjil: `Teks Berita | Unsur 5W+1H; Struktur dan kebahasaan; Menulis berita
Teks Iklan | Jenis iklan; Kebahasaan iklan; Membuat iklan
Teks Eksposisi | Struktur eksposisi; Fakta dan opini; Menulis eksposisi`,
    genap: `Puisi | Unsur pembangun puisi; Menulis puisi
Teks Eksplanasi | Struktur dan ciri; Konjungsi kausalitas; Menulis eksplanasi
Teks Ulasan | Struktur ulasan; Menulis ulasan karya
Teks Persuasi dan Drama | Kalimat persuasif; Unsur drama` },
  { j: "SMP", k: 9, m: "bahasa indonesia",
    ganjil: `Laporan Percobaan | Struktur laporan percobaan; Menulis laporan percobaan
Pidato Persuasif | Struktur pidato; Menyampaikan pidato
Cerita Pendek | Unsur intrinsik; Menulis cerpen`,
    genap: `Teks Tanggapan | Struktur teks tanggapan; Menyampaikan tanggapan
Teks Diskusi | Pro dan kontra; Menulis teks diskusi
Cerita Inspiratif | Unsur cerita inspiratif; Menulis cerita inspiratif` },
  { j: "SMK", k: 10, m: "bahasa indonesia",
    ganjil: `Teks Laporan Hasil Observasi | Struktur dan kebahasaan; Menulis laporan hasil observasi
Teks Eksposisi | Struktur dan kebahasaan; Menulis eksposisi
Teks Anekdot | Struktur anekdot; Kritik dalam anekdot`,
    genap: `Hikayat dan Cerita Rakyat | Nilai dalam hikayat; Membandingkan hikayat dan cerpen
Teks Negosiasi | Struktur negosiasi; Bernegosiasi di dunia kerja
Debat | Mosi dan argumen; Praktik debat
Biografi Tokoh | Struktur biografi; Menulis biografi` },
  // ───────── INFORMATIKA ─────────
  { j: "SMP", k: 7, m: "informatika",
    ganjil: `Berpikir Komputasional | Dekomposisi; Pengenalan pola; Abstraksi dan algoritma
Teknologi Informasi dan Komunikasi | Pengolah kata; Peramban dan mesin pencari; Surel
Sistem Komputer | Komponen komputer; Cara kerja komputer`,
    genap: `Jaringan Komputer dan Internet | Konektivitas internet; Keamanan data pribadi
Analisis Data | Mengolah data dengan lembar kerja; Visualisasi data
Algoritma dan Pemrograman | Pemrograman blok; Struktur kontrol
Dampak Sosial Informatika | Etika digital; Hak kekayaan intelektual` },
  { j: "SMK", k: 10, m: "informatika",
    ganjil: `Berpikir Komputasional | Strategi algoritmik; Struktur data dasar
Teknologi Informasi dan Komunikasi | Pencarian dan verifikasi informasi; Pengolah angka lanjut
Sistem Komputer | Interaksi perangkat keras dan lunak; Sistem operasi`,
    genap: `Jaringan Komputer dan Internet | Topologi dan enkripsi; Keamanan jaringan
Analisis Data | Pengumpulan dan pengolahan data; Interpretasi data
Algoritma dan Pemrograman | Pemrograman prosedural; Percabangan dan perulangan
Dampak Sosial Informatika | Etika dan hukum digital; Literasi digital` },
  // ───────── PENDIDIKAN PANCASILA ─────────
  { j: "SMP", k: 7, m: "pendidikan pancasila",
    ganjil: `Sejarah Kelahiran Pancasila | Perumusan Pancasila; Tokoh perumus Pancasila
Norma dan Konstitusi | Macam-macam norma; Sejarah perumusan UUD NRI 1945
Keberagaman dalam Bingkai Bhinneka Tunggal Ika | Keberagaman suku, agama, ras, antargolongan; Sikap toleransi`,
    genap: `Gotong Royong | Makna gotong royong; Praktik gotong royong di masyarakat
Wilayah NKRI | Batas wilayah Indonesia; Karakteristik daerah
Hak dan Kewajiban | Hak dan kewajiban siswa; Penerapan di sekolah` },
  { j: "SMK", k: 10, m: "pendidikan pancasila",
    ganjil: `Pancasila sebagai Dasar Negara | Kedudukan dan fungsi Pancasila; Penerapan nilai Pancasila
UUD NRI 1945 | Kedudukan UUD 1945; Hak dan kewajiban warga negara
Bhinneka Tunggal Ika | Keberagaman budaya; Kebinekaan global`,
    genap: `NKRI | Ancaman terhadap NKRI; Peran pelajar menjaga keutuhan NKRI
Sistem Hukum dan Peradilan | Lembaga peradilan; Kesadaran hukum
Peran Indonesia dalam Hubungan Internasional | Politik luar negeri bebas aktif; Kerja sama internasional` },
  // ───────── PROJEK IPAS SMK ─────────
  { j: "SMK", k: 10, m: "projek ilmu pengetahuan alam dan sosial projek ipas",
    ganjil: `Mengenal Metode Ilmiah | Langkah metode ilmiah; Keselamatan kerja
Zat dan Perubahannya | Sifat zat; Perubahan fisika dan kimia
Energi Alternatif | Sumber energi terbarukan; Projek energi sederhana`,
    genap: `Ekosistem dan Pelestarian Lingkungan | Komponen ekosistem; Pencemaran lingkungan
Kesehatan dan Gaya Hidup | Pola hidup sehat; Bahaya zat adiktif
Ekonomi dan Kewirausahaan | Kegiatan ekonomi; Projek kewirausahaan sederhana` },
];

/** Katalog DDPK (Fase E) per konsentrasi. Kunci mapel: "dasar dasar program keahlian|<kode>". */
const DDPK: Record<string, { ganjil: string; genap: string }> = {
  tkj: {
    ganjil: `Proses Bisnis Bidang TJKT | Alur bisnis jaringan dan telekomunikasi; Manajemen layanan pelanggan
Perkembangan Teknologi Jaringan dan Telekomunikasi | Industri 4.0 dan IoT; Teknologi 5G dan fiber optik
K3LH dan Budaya Kerja | Prosedur K3LH; Budaya kerja 5R
Dasar-Dasar Sistem Komputer | Komponen perangkat keras; Perakitan komputer; Instalasi sistem operasi`,
    genap: `Dasar Jaringan Komputer | Model OSI dan TCP/IP; Media transmisi; Pengalamatan IP dasar
Media dan Jaringan Telekomunikasi | Sistem telekomunikasi; Jaringan kabel dan nirkabel
Penggunaan Alat Ukur | Multimeter dan LAN tester; Pengukuran kabel jaringan
Profesi dan Kewirausahaan TJKT | Profil profesi; Peluang usaha bidang TJKT`,
  },
  rpl: {
    ganjil: `Proses Bisnis Pengembangan Perangkat Lunak dan Gim | Siklus hidup pengembangan perangkat lunak; Peran tim pengembang
Perkembangan Teknologi PPLG | Tren teknologi perangkat lunak dan gim; Etika profesi pengembang
K3LH dan Budaya Kerja | Ergonomi kerja; Budaya kerja industri perangkat lunak
Berpikir Komputasional | Dekomposisi dan abstraksi; Algoritma dan flowchart`,
    genap: `Dasar Pemrograman Terstruktur | Variabel dan tipe data; Percabangan; Perulangan
Pemrograman Berorientasi Objek Dasar | Kelas dan objek; Enkapsulasi
Dasar Desain Antarmuka dan Gim | Prinsip UI/UX; Konsep dasar desain gim
Profesi dan Kewirausahaan PPLG | Profil profesi; Technopreneurship digital`,
  },
  dkv: {
    ganjil: `Proses Bisnis Industri Kreatif DKV | Alur kerja studio desain; Brief klien
Perkembangan Teknologi dan Tren Desain | Teknologi desain digital; Hak kekayaan intelektual
Elemen dan Prinsip Desain | Titik, garis, bidang, warna; Prinsip keseimbangan dan kesatuan
Sketsa dan Ilustrasi | Teknik sketsa; Ilustrasi manual dan digital`,
    genap: `Tipografi | Anatomi huruf; Pemilihan dan kombinasi font
Fotografi Dasar | Kamera dan komposisi; Pencahayaan
Perangkat Lunak Desain | Desain vektor; Desain bitmap
Profesi dan Kewirausahaan DKV | Profil profesi; Portofolio dan peluang usaha`,
  },
  tkr: {
    ganjil: `Proses Bisnis Bidang Otomotif | Alur layanan bengkel; Manajemen suku cadang
Perkembangan Teknologi Otomotif | Kendaraan listrik dan hybrid; Teknologi injeksi
K3LH dan Budaya Kerja Bengkel | APD dan prosedur K3; Budaya kerja 5R
Alat Tangan dan Alat Ukur | Penggunaan alat tangan; Jangka sorong dan mikrometer`,
    genap: `Teknik Dasar Otomotif | Dasar motor bakar; Sistem pemindah tenaga; Kelistrikan dasar
Gambar Teknik Otomotif | Proyeksi; Membaca gambar kerja
Pemeliharaan Kendaraan Dasar | Servis berkala; Pemeriksaan harian
Profesi dan Kewirausahaan Otomotif | Profil profesi; Peluang usaha bengkel`,
  },
  akl: {
    ganjil: `Proses Bisnis Akuntansi dan Keuangan | Lembaga keuangan; Alur transaksi bisnis
Perkembangan Teknologi Akuntansi | Aplikasi akuntansi; Fintech
Etika Profesi dan K3LH | Kode etik akuntan; K3LH di kantor
Akuntansi Dasar | Persamaan dasar akuntansi; Bukti transaksi; Jurnal umum`,
    genap: `Siklus Akuntansi Perusahaan Jasa | Buku besar; Neraca saldo; Jurnal penyesuaian; Laporan keuangan
Pengelolaan Kas | Kas kecil; Rekonsiliasi bank
Profesi dan Kewirausahaan AKL | Profil profesi; Peluang usaha jasa keuangan` ,
  },
  mplb: {
    ganjil: `Proses Bisnis Manajemen Perkantoran | Fungsi manajemen perkantoran; Alur layanan bisnis
Perkembangan Teknologi Perkantoran | Kantor digital; Aplikasi perkantoran
K3LH dan Budaya Kerja | K3LH di kantor; Budaya kerja 5R
Komunikasi di Tempat Kerja | Komunikasi lisan dan tertulis; Etika berkomunikasi`,
    genap: `Pengelolaan Administrasi Umum | Surat-menyurat; Pengelolaan agenda
Teknologi Kantor | Peralatan kantor; Pengolahan dokumen digital
Pengelolaan Arsip Dasar | Sistem kearsipan; Penyimpanan arsip
Profesi dan Kewirausahaan MPLB | Profil profesi; Peluang usaha layanan bisnis`,
  },
};

export interface KatalogEntry {
  jenjang: Jenjang;
  kelas: number;
  mapelKey: string;
  semester: Semester;
  judulBuku: string;
  daftarIsi: string;
}

function expand(block: string, startNo: number): string {
  return block
    .trim()
    .split("\n")
    .map((line, i) => {
      const [judul, subs = ""] = line.split("|").map((s) => s.trim());
      const subLines = subs
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s, j) => `${String.fromCharCode(65 + j)}. ${s}`);
      return [`Bab ${startNo + i}: ${judul}`, ...subLines].join("\n");
    })
    .join("\n");
}

export function buildKatalog(): KatalogEntry[] {
  const out: KatalogEntry[] = [];
  const push = (j: Jenjang, k: number, m: string, ganjil: string, genap: string) => {
    const nGanjil = ganjil.trim().split("\n").length;
    out.push({ jenjang: j, kelas: k, mapelKey: m, semester: "Ganjil", judulBuku: JUDUL_KATALOG, daftarIsi: expand(ganjil, 1) });
    out.push({ jenjang: j, kelas: k, mapelKey: m, semester: "Genap", judulBuku: JUDUL_KATALOG, daftarIsi: expand(genap, nGanjil + 1) });
  };
  for (const r of RAW) push(r.j, r.k, r.m, r.ganjil, r.genap);
  for (const [kode, v] of Object.entries(DDPK)) push("SMK", 10, `dasar dasar program keahlian|${kode}`, v.ganjil, v.genap);
  return out;
}
