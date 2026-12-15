import type { Fase } from "@/lib/types";
import { KONSENTRASI_SEED } from "./konsentrasi";

/**
 * Ringkasan Capaian Pembelajaran per mapel–fase–elemen (parafrase ringkas dari
 * Keputusan Kepala BSKAP No. 032/H/KR/2024 tentang CP Kurikulum Merdeka).
 * Dipakai untuk pemetaan bab daftar isi → CP. Admin dapat menambah/mengubah
 * melalui tabel sapp_ref_capaian.
 */
export interface CPSeed {
  mapelKey: string; // normalisasi nama mapel (lihat normalisasiMapel)
  mapel: string;
  fase: Fase;
  capaianUmum: string;
  elemen: { nama: string; deskripsi: string }[];
}

type PerFase = Partial<Record<Fase, string>>;
const build = (mapelKey: string, mapel: string, umum: PerFase, elemen: { nama: string; per: PerFase }[]): CPSeed[] =>
  (Object.keys(umum) as Fase[]).map((fase) => ({
    mapelKey,
    mapel,
    fase,
    capaianUmum: umum[fase]!,
    elemen: elemen.filter((e) => e.per[fase]).map((e) => ({ nama: e.nama, deskripsi: e.per[fase]! })),
  }));

const MATEMATIKA = build(
  "matematika",
  "Matematika",
  {
    A: "Peserta didik menunjukkan pemahaman dan intuisi bilangan (number sense) pada bilangan cacah sampai 100, mengenal bangun datar dan bangun ruang sederhana, serta membandingkan panjang dan berat benda secara langsung.",
    B: "Peserta didik menunjukkan pemahaman dan intuisi bilangan pada bilangan cacah sampai 10.000, pecahan sederhana, mengukur dengan satuan baku, serta menyajikan data dalam tabel dan diagram gambar.",
    C: "Peserta didik menunjukkan pemahaman bilangan cacah sampai 1.000.000, pecahan dan desimal, operasi hitung, pola bilangan, pengukuran luas dan volume, serta mengolah dan menyajikan data.",
    D: "Peserta didik mampu mengoperasikan bilangan real, menyelesaikan persamaan dan pertidaksamaan linear, memahami relasi dan fungsi, sistem persamaan linear, geometri bangun datar dan ruang, transformasi, serta analisis data dan peluang.",
    E: "Peserta didik mampu menggeneralisasi sifat operasi bilangan berpangkat dan logaritma, menyelesaikan masalah barisan dan deret, sistem persamaan dan pertidaksamaan linear, fungsi kuadrat, trigonometri, serta statistika.",
    F: "Peserta didik mampu memodelkan dan menyelesaikan masalah menggunakan fungsi, matriks, geometri, peluang, dan statistika yang relevan dengan bidang keahlian.",
  },
  [
    { nama: "Bilangan", per: {
      A: "Membaca, menulis, membandingkan, dan mengurutkan bilangan cacah sampai 100; melakukan penjumlahan dan pengurangan sampai 20 menggunakan benda konkret.",
      B: "Membaca, menulis, dan membandingkan bilangan cacah sampai 10.000; penjumlahan, pengurangan, perkalian, dan pembagian bilangan cacah; mengenal pecahan sederhana.",
      C: "Mengoperasikan bilangan cacah sampai 1.000.000, membandingkan dan mengurutkan pecahan dan desimal, melakukan operasi pecahan, serta menyelesaikan masalah KPK dan FPB.",
      D: "Membaca, menulis, membandingkan, dan mengoperasikan bilangan bulat, rasional, irasional, dan bilangan berpangkat; menggunakan rasio, proporsi, dan aritmetika sosial.",
      E: "Menggeneralisasi sifat bilangan berpangkat (termasuk pangkat pecahan), bentuk akar, dan logaritma; menerapkan barisan dan deret dalam bunga, pertumbuhan, dan peluruhan.",
      F: "Menerapkan konsep bilangan pada masalah keuangan dan teknik di bidang keahlian.",
    } },
    { nama: "Aljabar", per: {
      A: "Menunjukkan pemahaman makna simbol matematika '=' dan mengenali, meniru, serta melanjutkan pola bukan bilangan.",
      B: "Mengisi nilai yang belum diketahui dalam sebuah kalimat matematika dan mengidentifikasi, meniru, serta mengembangkan pola gambar atau bilangan.",
      C: "Menemukan nilai yang belum diketahui dalam kalimat matematika dan menganalisis pola bilangan membesar dan mengecil.",
      D: "Mengenali, memprediksi, dan menggeneralisasi pola; menyelesaikan persamaan dan pertidaksamaan linear satu variabel, sistem persamaan linear dua variabel, serta memahami relasi dan fungsi linear.",
      E: "Menyelesaikan masalah sistem persamaan dan pertidaksamaan linear tiga variabel, fungsi kuadrat, serta fungsi eksponensial.",
      F: "Menerapkan matriks, fungsi, dan program linear untuk memodelkan masalah di bidang keahlian.",
    } },
    { nama: "Pengukuran", per: {
      A: "Membandingkan panjang dan berat benda secara langsung serta mengukur dengan satuan tidak baku.",
      B: "Mengukur panjang dan berat benda menggunakan satuan baku, menentukan hubungan antarsatuan baku panjang, serta mengukur dan mengestimasi luas dan volume dengan satuan tidak baku.",
      C: "Menghitung keliling dan luas bangun datar, menentukan besar sudut, serta menghitung volume kubus dan balok.",
    } },
    { nama: "Geometri", per: {
      A: "Mengenal berbagai bangun datar dan bangun ruang, menyusun dan mengurai bangun datar, serta menentukan posisi benda.",
      B: "Mendeskripsikan ciri berbagai bentuk bangun datar serta menyusun dan mengurai bangun datar dengan lebih dari satu cara.",
      C: "Mengonstruksi dan mengurai bangun ruang, mengenali visualisasi spasial, serta menentukan lokasi pada peta berpetak.",
      D: "Membuat jaring-jaring bangun ruang, menentukan luas permukaan dan volume, menjelaskan sifat sudut dan garis, teorema Pythagoras, serta transformasi geometri.",
      E: "Menyelesaikan masalah perbandingan trigonometri pada segitiga siku-siku dan menerapkan sifat kesebangunan.",
      F: "Menerapkan geometri bidang dan ruang serta trigonometri pada masalah kontekstual bidang keahlian.",
    } },
    { nama: "Analisis Data dan Peluang", per: {
      A: "Mengurutkan, menyortir, mengelompokkan, membandingkan, dan menyajikan data dari banyak benda dengan turus dan piktogram.",
      B: "Mengurutkan, membandingkan, menyajikan, dan menganalisis data banyak benda dan data hasil pengukuran dalam bentuk gambar, piktogram, dan diagram batang.",
      C: "Mengurutkan, membandingkan, menyajikan, menganalisis, dan menginterpretasi data dalam tabel, diagram batang, dan diagram lingkaran serta menentukan modus.",
      D: "Merumuskan pertanyaan, mengumpulkan, menyajikan, dan menganalisis data; menggunakan ukuran pemusatan dan penyebaran; menjelaskan peluang dan frekuensi relatif.",
      E: "Merepresentasikan dan menginterpretasi data dengan diagram pencar, menyelidiki hubungan dua variabel, serta menerapkan konsep peluang.",
      F: "Mengolah data statistik dan menerapkan peluang kejadian majemuk pada konteks dunia kerja.",
    } },
  ],
);

const BAHASA_INDONESIA = build(
  "bahasa indonesia",
  "Bahasa Indonesia",
  {
    A: "Peserta didik memiliki kemampuan berbahasa untuk berkomunikasi dan bernalar, membaca permulaan, serta menulis permulaan dengan rapi sesuai tujuan, konteks sosial, dan akademis.",
    B: "Peserta didik memahami, mengolah, dan menginterpretasi informasi dari teks narasi dan informatif, serta menyampaikan gagasan secara lisan dan tulis dengan runtut.",
    C: "Peserta didik memahami dan menyampaikan pesan, mengekspresikan perasaan dan gagasan, serta menulis berbagai tipe teks secara logis, kritis, dan kreatif.",
    D: "Peserta didik menggunakan bahasa Indonesia untuk menyimak, membaca, memirsa, berbicara, dan menulis teks deskripsi, narasi, prosedur, eksplanasi, eksposisi, argumentasi, dan sastra secara kritis.",
    E: "Peserta didik mengevaluasi informasi, mengolah dan menyajikan gagasan dalam teks laporan, negosiasi, eksposisi, anekdot, dan sastra sesuai kaidah kebahasaan.",
    F: "Peserta didik menggunakan bahasa Indonesia secara akademis dan profesional untuk menulis teks laporan, surat lamaran kerja, presentasi, serta mengapresiasi karya sastra.",
  },
  ["Menyimak", "Membaca dan Memirsa", "Berbicara dan Mempresentasikan", "Menulis"].map((nama, i) => ({
    nama,
    per: Object.fromEntries(
      (["A", "B", "C", "D", "E", "F"] as Fase[]).map((f) => [
        f,
        [
          `Menyimak dengan saksama dan memahami informasi dari teks aural (dibacakan/didengar) sesuai jenjang fase ${f}, serta menanggapi secara relevan.`,
          `Memahami, memaknai, dan mengevaluasi informasi dari teks tulis, visual, dan multimodal sesuai jenjang fase ${f}, serta membaca kosakata baru dari konteks.`,
          `Menyampaikan gagasan, perasaan, dan informasi secara lisan dengan santun, runtut, dan sesuai konteks pada jenjang fase ${f}.`,
          `Menulis berbagai tipe teks dengan struktur, kaidah kebahasaan, dan ejaan yang tepat sesuai jenjang fase ${f}.`,
        ][i],
      ]),
    ) as PerFase,
  })),
);

const IPAS = build(
  "ilmu pengetahuan alam dan sosial ipas",
  "Ilmu Pengetahuan Alam dan Sosial (IPAS)",
  {
    B: "Peserta didik mengidentifikasi proses perubahan wujud zat, gaya, sumber energi, bagian tubuh tumbuhan, ekosistem, serta keragaman budaya, kearifan lokal, dan sejarah daerahnya.",
    C: "Peserta didik melakukan simulasi dan menganalisis sistem organ tubuh, cahaya dan bunyi, magnet dan listrik, bumi dan tata surya, serta keragaman budaya, sejarah, dan ekonomi Indonesia.",
  },
  [
    { nama: "Pemahaman IPAS (Sains dan Sosial)", per: {
      B: "Mendeskripsikan siklus hidup makhluk hidup, bagian tubuh tumbuhan, wujud zat dan perubahannya, gaya dan energi, serta lingkungan sosial, kearifan lokal, dan sejarah daerah.",
      C: "Menganalisis sistem organ manusia, ekosistem, sifat cahaya dan bunyi, kemagnetan dan kelistrikan, sistem tata surya, serta interaksi sosial, keragaman budaya, dan aktivitas ekonomi.",
    } },
    { nama: "Keterampilan Proses", per: {
      B: "Mengamati, mempertanyakan dan memprediksi, merencanakan dan melakukan penyelidikan, memproses dan menganalisis data, mengevaluasi dan merefleksi, serta mengomunikasikan hasil.",
      C: "Merancang dan melakukan penyelidikan sederhana, menganalisis data dengan tabel/grafik, menyimpulkan berdasarkan bukti, dan mengomunikasikan hasil secara lisan maupun tulis.",
    } },
  ],
);

const IPA = build(
  "ilmu pengetahuan alam ipa",
  "Ilmu Pengetahuan Alam (IPA)",
  {
    D: "Peserta didik mampu melakukan klasifikasi makhluk hidup dan benda, mengidentifikasi sifat dan karakteristik zat, gerak dan gaya, usaha dan energi, sistem organ, ekologi, kelistrikan dan kemagnetan, serta bumi dan tata surya.",
  },
  [
    { nama: "Pemahaman IPA", per: { D: "Mendeskripsikan klasifikasi makhluk hidup, zat dan perubahannya, suhu dan kalor, gerak dan gaya, usaha dan energi, getaran-gelombang-cahaya, sistem organ manusia, ekologi, listrik dan magnet, serta tata surya." } },
    { nama: "Keterampilan Proses", per: { D: "Mengamati, mempertanyakan dan memprediksi, merencanakan dan melakukan penyelidikan ilmiah, memproses dan menganalisis data, mengevaluasi, serta mengomunikasikan hasil penyelidikan." } },
  ],
);

const IPS = build(
  "ilmu pengetahuan sosial ips",
  "Ilmu Pengetahuan Sosial (IPS)",
  { D: "Peserta didik memahami dan memiliki kesadaran akan keberadaan diri dan lingkungan sosial, interaksi sosial, kondisi geografis Indonesia, sejarah, kegiatan ekonomi, serta perubahan sosial budaya." },
  [
    { nama: "Pemahaman Konsep", per: { D: "Memahami konsep ruang dan interaksi antarruang, interaksi sosial dan lembaga sosial, aktivitas ekonomi, serta perkembangan sejarah Indonesia dari masa praaksara hingga kemerdekaan." } },
    { nama: "Keterampilan Proses", per: { D: "Mengamati, menanya, mengumpulkan informasi, mengorganisasikan, menarik kesimpulan, mengomunikasikan, serta merefleksi dan merencanakan proyek lanjutan." } },
  ],
);

const PANCASILA = build(
  "pendidikan pancasila",
  "Pendidikan Pancasila",
  {
    A: "Peserta didik mengenal simbol dan sila Pancasila, aturan di keluarga dan sekolah, keberagaman identitas diri, serta lingkungan sekitar sebagai bagian dari NKRI.",
    B: "Peserta didik memahami makna sila Pancasila, aturan di lingkungan sekitar, keberagaman budaya, serta sikap kerja sama di lingkungan sekolah dan masyarakat.",
    C: "Peserta didik menganalisis sejarah kelahiran Pancasila, hak dan kewajiban, keberagaman budaya, serta bentuk partisipasi menjaga keutuhan wilayah NKRI.",
    D: "Peserta didik memahami sejarah perumusan Pancasila, norma dan UUD NRI 1945, keberagaman dalam bingkai Bhinneka Tunggal Ika, serta peran dalam menjaga keutuhan NKRI.",
    E: "Peserta didik menganalisis cara pandang dan penerapan Pancasila, hak dan kewajiban warga negara, kebinekaan global, serta peran Indonesia dalam pergaulan internasional.",
    F: "Peserta didik mengevaluasi praktik ketatanegaraan berdasarkan UUD NRI 1945, menyelesaikan kasus pelanggaran hak dan pengingkaran kewajiban, serta berkontribusi menjaga NKRI.",
  },
  ["Pancasila", "Undang-Undang Dasar Negara Republik Indonesia Tahun 1945", "Bhinneka Tunggal Ika", "Negara Kesatuan Republik Indonesia"].map((nama, i) => ({
    nama,
    per: Object.fromEntries(
      (["A", "B", "C", "D", "E", "F"] as Fase[]).map((f) => [
        f,
        [
          `Memahami dan menerapkan nilai-nilai Pancasila dalam kehidupan sehari-hari sesuai tingkat perkembangan fase ${f}.`,
          `Memahami aturan, norma, hak, dan kewajiban sebagaimana diatur dalam UUD NRI 1945 sesuai konteks fase ${f}.`,
          `Menghargai dan merayakan keberagaman suku, agama, ras, budaya, dan gender dalam bingkai Bhinneka Tunggal Ika pada fase ${f}.`,
          `Memahami wilayah NKRI dan berpartisipasi menjaga persatuan serta keutuhan bangsa sesuai fase ${f}.`,
        ][i],
      ]),
    ) as PerFase,
  })),
);

const PAI = build(
  "pendidikan agama islam dan budi pekerti",
  "Pendidikan Agama Islam dan Budi Pekerti",
  {
    A: "Peserta didik mengenal huruf hijaiah, surah pendek, rukun Islam dan iman, akhlak terpuji sehari-hari, tata cara bersuci, serta kisah nabi.",
    B: "Peserta didik membaca surah pendek dengan tartil, memahami asmaul husna, mempraktikkan salat dan zikir, serta meneladani kisah nabi dan rasul.",
    C: "Peserta didik membaca dan memahami pesan surah pilihan, mengenal kitab dan rasul Allah, mempraktikkan puasa dan zakat, serta meneladani sejarah dakwah Nabi Muhammad saw.",
    D: "Peserta didik memahami ayat Al-Qur'an dan hadis tentang ilmu, toleransi, dan kebersihan; mengamalkan iman kepada Allah, malaikat, kitab, dan rasul; serta memahami sejarah peradaban Islam.",
    E: "Peserta didik menganalisis ayat Al-Qur'an dan hadis tentang kontrol diri, prasangka baik, dan persaudaraan; memahami cabang iman; muamalah; serta sejarah peradaban Islam.",
    F: "Peserta didik menganalisis ayat dan hadis tentang berpikir kritis, moderasi, dan etos kerja; memahami fikih muamalah, munakahat, mawaris; serta peran tokoh Islam dalam peradaban.",
  },
  ["Al-Qur'an dan Hadis", "Akidah", "Akhlak", "Fikih", "Sejarah Peradaban Islam"].map((nama, i) => ({
    nama,
    per: Object.fromEntries(
      (["A", "B", "C", "D", "E", "F"] as Fase[]).map((f) => [
        f,
        [
          `Membaca, menghafal, dan memahami pesan ayat Al-Qur'an dan hadis pilihan sesuai fase ${f}.`,
          `Memahami dan meyakini rukun iman serta mengimplementasikannya dalam kehidupan sesuai fase ${f}.`,
          `Membiasakan akhlak terpuji kepada Allah, diri sendiri, sesama, dan lingkungan sesuai fase ${f}.`,
          `Memahami dan mempraktikkan ketentuan ibadah dan muamalah sesuai fase ${f}.`,
          `Meneladani kisah nabi, sahabat, dan tokoh dalam sejarah peradaban Islam sesuai fase ${f}.`,
        ][i],
      ]),
    ) as PerFase,
  })),
);

const BAHASA_INGGRIS = build(
  "bahasa inggris",
  "Bahasa Inggris",
  {
    A: "Peserta didik menggunakan bahasa Inggris lisan sederhana untuk berinteraksi dalam situasi sosial dan kelas, serta memahami kosakata dasar.",
    B: "Peserta didik menggunakan bahasa Inggris lisan dan tulis sederhana untuk berinteraksi dan memahami teks pendek dengan bantuan visual.",
    C: "Peserta didik menggunakan bahasa Inggris untuk berinteraksi, memahami teks deskripsi dan prosedur sederhana, serta menulis teks pendek.",
    D: "Peserta didik menggunakan teks lisan, tulis, dan visual dalam bahasa Inggris untuk berinteraksi dan berkomunikasi dalam konteks yang lebih beragam (descriptive, procedural, recount, narrative).",
    E: "Peserta didik menggunakan bahasa Inggris untuk berkomunikasi tentang diri, lingkungan, dan dunia kerja dalam teks naratif, deskriptif, eksposisi, prosedur, dan transaksional.",
    F: "Peserta didik menggunakan bahasa Inggris untuk berkomunikasi secara efektif dalam konteks akademik dan dunia kerja sesuai bidang keahlian.",
  },
  ["Menyimak – Berbicara", "Membaca – Memirsa", "Menulis – Mempresentasikan"].map((nama, i) => ({
    nama,
    per: Object.fromEntries(
      (["A", "B", "C", "D", "E", "F"] as Fase[]).map((f) => [
        f,
        [
          `Memahami dan merespons teks lisan serta berinteraksi menggunakan ungkapan yang sesuai pada fase ${f}.`,
          `Memahami gagasan utama dan informasi rinci dari teks tulis dan visual pada fase ${f}.`,
          `Menulis dan mempresentasikan gagasan dalam berbagai jenis teks pada fase ${f}.`,
        ][i],
      ]),
    ) as PerFase,
  })),
);

const INFORMATIKA_ELEMEN = [
  ["Berpikir Komputasional", "Menerapkan berpikir komputasional (dekomposisi, pengenalan pola, abstraksi, algoritma) untuk menyelesaikan persoalan."],
  ["Teknologi Informasi dan Komunikasi", "Memanfaatkan aplikasi perkantoran, peramban, dan surel untuk menghasilkan serta mengomunikasikan karya digital."],
  ["Sistem Komputer", "Memahami komponen perangkat keras, perangkat lunak, dan sistem operasi serta cara kerjanya."],
  ["Jaringan Komputer dan Internet", "Memahami konektivitas jaringan, internet, dan keamanan data pribadi."],
  ["Analisis Data", "Mengumpulkan, mengolah, memvisualisasikan, dan menginterpretasi data menggunakan aplikasi."],
  ["Algoritma dan Pemrograman", "Menuliskan algoritma dan program menggunakan struktur kontrol dasar dalam bahasa pemrograman."],
  ["Dampak Sosial Informatika", "Memahami dampak sosial, etika, dan hukum pemanfaatan teknologi informasi."],
  ["Praktik Lintas Bidang", "Merancang, mengembangkan, dan mempresentasikan artefak komputasional secara berkelompok."],
] as const;
const INFORMATIKA = build(
  "informatika",
  "Informatika",
  {
    D: "Peserta didik mampu menerapkan berpikir komputasional, memanfaatkan TIK, memahami sistem komputer dan jaringan, mengolah data, membuat program visual/blok, serta memahami dampak sosial informatika.",
    E: "Peserta didik mampu menerapkan berpikir komputasional pada persoalan nyata, memanfaatkan TIK untuk karya digital, memahami sistem komputer, jaringan, analisis data, pemrograman prosedural, dan etika digital.",
  },
  INFORMATIKA_ELEMEN.map(([nama, d]) => ({ nama, per: { D: d, E: d + " (tingkat lanjut sesuai fase E)" } })),
);

const PJOK = build(
  "pendidikan jasmani olahraga dan kesehatan pjok",
  "Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)",
  {
    A: "Peserta didik melakukan gerak dasar lokomotor, nonlokomotor, dan manipulatif melalui permainan, serta menerapkan pola hidup bersih dan sehat.",
    B: "Peserta didik mempraktikkan variasi dan kombinasi gerak dasar dalam permainan, aktivitas senam, dan kebugaran, serta memahami pemeliharaan kebersihan diri.",
    C: "Peserta didik menerapkan kombinasi gerak dasar dalam permainan bola besar dan kecil, atletik, senam, aktivitas air, serta memahami pertumbuhan dan perkembangan tubuh.",
    D: "Peserta didik mempraktikkan keterampilan gerak spesifik permainan dan olahraga, aktivitas kebugaran jasmani, serta menjaga kesehatan reproduksi dan menghindari NAPZA.",
    E: "Peserta didik mengevaluasi keterampilan gerak permainan dan olahraga, merancang program kebugaran, serta menerapkan pola hidup sehat dan aman.",
    F: "Peserta didik merancang dan mengevaluasi aktivitas jasmani dan kebugaran untuk kesehatan dan dunia kerja.",
  },
  ["Keterampilan Gerak", "Pengetahuan Gerak", "Pemanfaatan Gerak", "Pengembangan Karakter dan Internalisasi Nilai-Nilai Gerak"].map((nama, i) => ({
    nama,
    per: Object.fromEntries(
      (["A", "B", "C", "D", "E", "F"] as Fase[]).map((f) => [
        f,
        [
          `Mempraktikkan keterampilan gerak dalam permainan, olahraga, dan aktivitas jasmani sesuai fase ${f}.`,
          `Memahami prosedur dan konsep gerak dalam aktivitas jasmani sesuai fase ${f}.`,
          `Memanfaatkan aktivitas gerak untuk kebugaran dan kesehatan sesuai fase ${f}.`,
          `Menunjukkan sportivitas, tanggung jawab, kerja sama, dan disiplin dalam aktivitas jasmani sesuai fase ${f}.`,
        ][i],
      ]),
    ) as PerFase,
  })),
);

const SEJARAH = build(
  "sejarah",
  "Sejarah",
  { E: "Peserta didik memahami konsep dasar ilmu sejarah, menganalisis sejarah Indonesia dari masa praaksara, Hindu-Buddha, Islam, hingga pergerakan kebangsaan dan kemerdekaan." },
  [
    { nama: "Pemahaman Konsep Sejarah", per: { E: "Memahami konsep manusia, ruang, waktu, diakronik, sinkronik, dan sumber sejarah dalam peristiwa sejarah Indonesia." } },
    { nama: "Keterampilan Proses Sejarah", per: { E: "Mengamati, menanya, mengumpulkan dan mengolah informasi sejarah, menarik kesimpulan, serta mengomunikasikan dan merefleksikan peristiwa sejarah." } },
  ],
);

const PROJEK_IPAS = build(
  "projek ilmu pengetahuan alam dan sosial projek ipas",
  "Projek Ilmu Pengetahuan Alam dan Sosial (Projek IPAS)",
  { E: "Peserta didik mampu menerapkan pemahaman sains dan sosial untuk menyelesaikan masalah lingkungan, energi, kesehatan, ekonomi, dan sosial melalui projek yang relevan dengan bidang keahlian." },
  [
    { nama: "Menjelaskan Fenomena Secara Ilmiah", per: { E: "Menjelaskan fenomena alam dan sosial terkait zat, energi, ekosistem, kesehatan, dan ekonomi menggunakan konsep ilmiah." } },
    { nama: "Mendesain dan Mengevaluasi Penyelidikan Ilmiah", per: { E: "Merancang projek atau penyelidikan sederhana untuk menjawab permasalahan dan mengevaluasi prosedurnya." } },
    { nama: "Menerjemahkan Data dan Bukti Secara Ilmiah", per: { E: "Mengolah, menganalisis, dan menyajikan data hasil projek sebagai dasar penarikan kesimpulan dan solusi." } },
  ],
);

const KODING = build(
  "koding dan kecerdasan artifisial",
  "Koding dan Kecerdasan Artifisial",
  {
    C: "Peserta didik mengenal berpikir komputasional, algoritma sederhana, pemrograman visual, serta pemanfaatan kecerdasan artifisial secara aman dan etis.",
    D: "Peserta didik menerapkan berpikir komputasional, pemrograman blok/teks dasar, literasi data, serta memahami cara kerja, manfaat, dan etika kecerdasan artifisial.",
    E: "Peserta didik merancang solusi berbasis program dan memanfaatkan kecerdasan artifisial secara bertanggung jawab untuk menyelesaikan masalah nyata.",
    F: "Peserta didik mengembangkan aplikasi sederhana yang memanfaatkan kecerdasan artifisial dan menilai dampak etisnya.",
  },
  ["Berpikir Komputasional", "Literasi Digital dan Data", "Pemrograman", "Kecerdasan Artifisial dan Etika"].map((nama, i) => ({
    nama,
    per: Object.fromEntries(
      (["C", "D", "E", "F"] as Fase[]).map((f) => [
        f,
        [
          `Menerapkan dekomposisi, pengenalan pola, abstraksi, dan algoritma sesuai fase ${f}.`,
          `Mengelola, menganalisis, dan memaknai data secara aman sesuai fase ${f}.`,
          `Membuat program dengan struktur urutan, percabangan, dan perulangan sesuai fase ${f}.`,
          `Memahami cara kerja, pemanfaatan, dan etika penggunaan kecerdasan artifisial sesuai fase ${f}.`,
        ][i],
      ]),
    ) as PerFase,
  })),
);

const SENI_ELEMEN = ["Mengalami", "Merefleksikan", "Berpikir dan Bekerja Artistik", "Menciptakan", "Berdampak"];
const seni = (key: string, nama: string, fases: Fase[]) =>
  build(
    key,
    nama,
    Object.fromEntries(fases.map((f) => [f, `Peserta didik mengalami, merefleksikan, berpikir artistik, menciptakan, dan menghasilkan karya ${nama.toLowerCase()} yang berdampak bagi diri dan lingkungan sesuai fase ${f}.`])) as PerFase,
    SENI_ELEMEN.map((el) => ({
      nama: el,
      per: Object.fromEntries(fases.map((f) => [f, `${el}: mengembangkan kompetensi ${nama.toLowerCase()} pada aspek ${el.toLowerCase()} sesuai fase ${f}.`])) as PerFase,
    })),
  );

/** CP kejuruan dibentuk dari data konsentrasi (DDPK Fase E, Konsentrasi Keahlian Fase F). */
const KEJURUAN: CPSeed[] = KONSENTRASI_SEED.flatMap((k) => [
  {
    mapelKey: `dasar dasar program keahlian|${k.kode.toLowerCase()}`,
    mapel: `Dasar-Dasar ${k.programKeahlian}`,
    fase: "E" as Fase,
    capaianUmum: `Peserta didik memahami proses bisnis, perkembangan teknologi, profesi dan kewirausahaan, K3LH, serta menguasai teknik dasar di bidang ${k.programKeahlian}.`,
    elemen: [
      { nama: `Proses bisnis di bidang ${k.programKeahlian}`, deskripsi: `Memahami proses bisnis secara menyeluruh di bidang ${k.programKeahlian}, termasuk manajemen produk/jasa, rantai pasok, dan layanan pelanggan.` },
      { nama: "Perkembangan teknologi dan isu global", deskripsi: `Memahami perkembangan teknologi, Industri 4.0, dan isu-isu global terkait ${k.bidang.toLowerCase()}.` },
      { nama: "Profesi dan kewirausahaan (job profile & technopreneur)", deskripsi: `Memahami profesi, peluang usaha, dan kewirausahaan di bidang ${k.programKeahlian} untuk membangun visi dan passion.` },
      { nama: "K3LH dan budaya kerja industri", deskripsi: "Menerapkan keselamatan dan kesehatan kerja lingkungan hidup (K3LH) serta budaya kerja (5R/5S) di tempat kerja." },
      ...k.elemenTeknisDDPK.map((e) => ({ nama: e, deskripsi: `Menerapkan ${e.toLowerCase()} sesuai standar industri di bidang ${k.programKeahlian}.` })),
    ],
  },
  {
    mapelKey: `konsentrasi keahlian|${k.kode.toLowerCase()}`,
    mapel: `Konsentrasi ${k.nama}`,
    fase: "F" as Fase,
    capaianUmum: `Peserta didik mampu menerapkan kompetensi teknis ${k.nama} sesuai standar dunia kerja, budaya kerja industri, dan K3LH.`,
    elemen: k.elemenKK.map((e) => ({ nama: e, deskripsi: `Menerapkan dan mengevaluasi ${e.toLowerCase()} sesuai SOP, standar industri, dan K3LH pada konsentrasi ${k.nama}.` })),
  },
]);

export const CP_SEED: CPSeed[] = [
  ...MATEMATIKA,
  ...BAHASA_INDONESIA,
  ...IPAS,
  ...IPA,
  ...IPS,
  ...PANCASILA,
  ...PAI,
  ...BAHASA_INGGRIS,
  ...INFORMATIKA,
  ...PJOK,
  ...SEJARAH,
  ...PROJEK_IPAS,
  ...KODING,
  ...seni("seni rupa", "Seni Rupa", ["A", "B", "C", "D"]),
  ...seni("seni musik", "Seni Musik", ["A", "B", "C", "D"]),
  ...seni("seni tari", "Seni Tari", ["A", "B", "C", "D"]),
  ...seni("seni teater", "Seni Teater", ["A", "B", "C", "D"]),
  ...seni("seni budaya", "Seni Budaya", ["E"]),
  ...KEJURUAN,
];
