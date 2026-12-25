/**
 * timeline.ts: SATU-SATUNYA tempat untuk mengatur waktu.
 *
 * Semua angka dalam DETIK terhadap awal file voice-over (playbackRate = 1).
 * Timestamp kata diukur dari audio asli: dua mesin forced-alignment + onset energi gelombang suara.
 *
 * Mau menggeser beat?
 *  - semua visual sekaligus  -> GESER_VISUAL
 *  - satu kata / kalimat     -> angka di K (animasi yang menempel ke kata itu ikut bergeser)
 *  - perpindahan adegan      -> CUE
 *  - warna langit per waktu  -> SUASANA
 *  - efek suara              -> EFEK
 */

// ───────────────────────── Format ─────────────────────────
export const FPS = 30;
export const LEBAR = 1080;
export const TINGGI = 1920;
/** Zona aman TikTok/Reels (px dari tepi). */
export const AMAN = { atas: 180, bawah: 340, kanan: 130, kiri: 80 };

// ───────────────────────── Audio & durasi ─────────────────────────
export const AUDIO = {
  berkas: 'audio/voiceover.mp3',
  /** Hasil ffprobe. Saat render, durasi dibaca ulang langsung dari file (lihat Root.tsx). */
  durasi: 79.725688,
  /** Akhir suku kata terakhir "komentar". */
  ucapanTerakhir: 79.57,
};
/** Outro logo setelah audio habis. */
export const OUTRO_DETIK = 3.9;
export const DURASI_MINIMAL = 65;

/** Geser SEMUA visual terhadap suara. Positif = visual lebih lambat. */
export const GESER_VISUAL = 0;
/** Kata mulai muncul sedikit sebelum diucapkan, supaya sudah terbaca tepat saat bunyinya. */
export const DAHULU = 0.07;

// ───────────────────────── Timestamp per kata ─────────────────────────
export type Kata = { teks: string; mulai: number; selesai: number };
export type Kalimat = { kata: Kata[]; mulai: number; selesai: number };

const kal = (teks: string, mulai: number[], selesai: number): Kalimat => {
  const w = teks.split(' ');
  if (w.length !== mulai.length) throw new Error(`Jumlah kata != jumlah timestamp: "${teks}"`);
  return {
    mulai: mulai[0],
    selesai,
    kata: w.map((k, i) => ({ teks: k, mulai: mulai[i], selesai: mulai[i + 1] ?? selesai })),
  };
};

/** Tiap angka = detik saat kata itu mulai diucapkan; angka terakhir = akhir kalimat. */
export const K = {
  // Babak 1: hook pergantian tahun
  k01: kal('Tinggal hitungan hari, tahun dua ribu dua puluh enam selesai.', [0.03, 0.39, 0.76, 1.68, 2.03, 2.18, 2.39, 2.52, 2.73, 3.17], 3.77),
  k02: kal('Sebelum kalender benar benar berganti...', [4.55, 4.93, 5.33, 5.63, 5.87], 6.53),
  k03: kal('ada tiga beban yang sebaiknya kamu taruh di sini.', [6.96, 7.29, 7.62, 8.04, 8.18, 8.76, 9.11, 9.35, 9.44], 9.72),
  k04: kal('Jangan ikut dibawa ke dua ribu dua puluh tujuh.', [10.29, 10.63, 10.84, 11.34, 11.44, 11.59, 11.78, 11.90, 12.08], 12.41),
  // Babak 2: rencana yang belum terwujud
  k05: kal('Pertama...', [13.31], 13.80),
  k06: kal('rencana yang belum sempat terwujud.', [14.35, 14.96, 15.19, 15.58, 15.88], 16.40),
  k07: kal('Belum berhasil bukan berarti kamu kurang usaha.', [17.14, 17.35, 18.01, 18.29, 18.66, 18.90, 19.15], 19.64),
  k08: kal('Kadang, waktunya aja yang memang belum ketemu.', [20.26, 20.94, 21.44, 21.72, 21.82, 22.05, 22.24], 22.62),
  k09: kal('Maafkan diri sendiri, karena kamu udah bertahan sejauh ini.', [23.30, 23.83, 24.00, 24.89, 25.16, 25.60, 25.79, 26.45, 26.84], 27.06),
  // Babak 3: omongan orang
  k10: kal('Kedua...', [27.96], 28.40),
  k11: kal('omongan orang yang nggak membangun.', [28.94, 29.37, 29.74, 30.01, 30.24], 30.82),
  k12: kal('Nggak semua suara layak dikasih tempat di kepala.', [31.47, 31.66, 31.96, 32.45, 32.87, 33.18, 33.57, 33.66], 34.09),
  k13: kal('Yang paham beratnya langkahmu cuma kamu...', [34.69, 34.91, 35.38, 35.71, 36.47, 36.72], 37.18),
  k14: kal('dan Allah yang selalu melihat usahamu dalam diam.', [37.64, 37.88, 38.39, 38.55, 39.15, 39.49, 40.04, 40.31], 40.65),
  // Babak 4: menunda hal kecil
  k15: kal('Ketiga...', [41.47], 41.96),
  k16: kal('kebiasaan menunda hal kecil.', [42.45, 43.18, 43.79, 43.98], 44.38),
  k17: kal('Entah itu minta maaf,', [45.01, 45.27, 45.43, 45.67], 46.24),
  k18: kal('mulai lagi setelah jatuh,', [46.59, 46.89, 47.23, 47.52], 48.02),
  k19: kal('atau sekadar merapikan hidup pelan pelan.', [48.38, 48.61, 48.97, 49.50, 49.88, 50.12], 50.47),
  k20: kal('Perubahan besar biasanya lahir dari keberanian kecil yang diulang tiap hari.', [51.08, 51.50, 52.02, 52.59, 53.05, 53.24, 53.75, 54.19, 54.38, 55.05, 55.26], 55.54),
  // Babak 5: ayat & reset batin
  k21: kal('Tenang aja...', [56.20, 56.44], 56.90),
  k22: kal('Allah nggak pernah membebani seseorang di luar batas kesanggupannya.', [57.40, 57.74, 58.12, 58.52, 58.97, 59.63, 59.78, 60.22, 60.50], 61.20),
  k23: kal('Jadi sebelum membuka halaman baru,', [61.88, 62.10, 62.54, 62.88, 63.24], 63.66),
  k24: kal('tarik napas pelan...', [64.14, 64.56, 64.88], 65.39),
  k25: kal('ikhlaskan yang sudah lewat,', [65.78, 66.43, 66.55, 66.81], 67.34),
  k26: kal('dan syukuri yang masih ada.', [67.54, 67.74, 68.36, 68.50, 68.79], 69.07),
  // Babak 6: harapan & CTA
  k27: kal('Semoga awal pekan besok dan tahun baru nanti terasa jauh lebih lapang buatmu.', [69.73, 70.23, 70.43, 70.71, 71.21, 71.43, 71.82, 72.04, 72.77, 73.31, 73.81, 74.04, 74.46], 74.85),
  k28: kal('Dari tiga hal tadi, mana yang paling pengen kamu lepas?', [75.50, 75.69, 75.91, 76.06, 76.73, 77.06, 77.21, 77.45, 77.66, 77.88], 78.33),
  k29: kal('Tulis di komentar.', [78.78, 79.03, 79.12], 79.57),
} as const;

const w = (k: Kalimat, i: number) => k.kata[i].mulai;

// ───────────────────────── Babak & adegan ─────────────────────────
export const BABAK = [
  { id: 'b1', nama: 'Babak 1: Hook pergantian tahun', mulai: 0, selesai: 13.1 },
  { id: 'b2', nama: 'Babak 2: Rencana belum terwujud', mulai: 13.1, selesai: 27.2 },
  { id: 'b3', nama: 'Babak 3: Omongan orang', mulai: 27.2, selesai: 40.8 },
  { id: 'b4', nama: 'Babak 4: Menunda hal kecil', mulai: 40.8, selesai: 55.6 },
  { id: 'b5', nama: 'Babak 5: Ayat & reset batin', mulai: 55.6, selesai: 69.4 },
  { id: 'b6', nama: 'Babak 6: Harapan & CTA', mulai: 69.4, selesai: 79.98 },
  { id: 'outro', nama: 'Outro ZARS', mulai: 79.98, selesai: 83.63 },
] as const;

/** Titik gerak visual. Sebagian besar menempel ke kata, jadi ikut bergeser kalau angka di K diubah. */
export const CUE = {
  // Babak 1
  sobek: [w(K.k01, 1), 0.58, w(K.k01, 2), 0.96, w(K.k01, 3) - 0.04],
  digit2026: [w(K.k01, 4), w(K.k01, 5), w(K.k01, 6), w(K.k01, 8)],
  selesai: w(K.k01, 9),
  tarikHalaman: [w(K.k02, 2), w(K.k02, 3), w(K.k02, 4)],
  hentak: w(K.k03, 0) - 0.03,
  batuMenyala: [w(K.k03, 1), w(K.k03, 1) + 0.17, w(K.k03, 2)],
  taruhDiSini: w(K.k03, 6),
  dibawa: w(K.k04, 2),
  // Pelepasan beban: tali lepas -> batu jatuh -> benang memantul naik
  lepas: [27.22, 40.86, 55.57],
  // Babak 2
  masukBatu1: 12.6,
  kertas: 14.12,
  lipat: w(K.k06, 4) - 0.12,
  terbang: w(K.k06, 4) + 0.36,
  cobaLagi: w(K.k07, 0) - 0.05,
  cincin: 19.95,
  retak: 23.0,
  emas: w(K.k09, 0),
  jalan: 24.55,
  // Babak 3
  masukBatu2: 27.62,
  balon: [w(K.k11, 0), w(K.k11, 1), w(K.k11, 2), w(K.k11, 3), w(K.k11, 4)],
  kepala: 31.1,
  saring: w(K.k12, 3),
  lereng: 34.3,
  langitTerbuka: w(K.k14, 1) - 0.1,
  // Babak 4
  masukBatu3: 41.2,
  kerikil: [w(K.k16, 0), 42.84, w(K.k16, 1), w(K.k16, 3)],
  chat: 44.72,
  kirim: w(K.k17, 3),
  bola: [w(K.k18, 0), w(K.k18, 3)],
  ubin: 48.12,
  rapi: w(K.k19, 2),
  tunas: w(K.k20, 3),
  daunPertama: w(K.k20, 6),
  daunRamai: w(K.k20, 7),
  // Babak 5
  terang: 55.92,
  mihrab: 56.92,
  halaman: 61.62,
  napas: 63.9,
  hembus: w(K.k25, 0),
  lampu: 67.42,
  // Babak 6
  fajar: 69.42,
  lapang: w(K.k27, 8),
  pilihan: 75.22,
  tanya: w(K.k28, 4),
  komentar: w(K.k29, 0) - 0.12,
  outro: 79.98,
};

// ───────────────────────── Tata teks layar ─────────────────────────
/**
 * Format `tata`:  "|" = baris baru, "*...*" = aksen serif, "#...#" = angka besar,
 * "{2027.=5}" = satu tampilan untuk 5 kata lisan, "_" = sambung tanpa spasi.
 */
export type TeksLayar = {
  id: string;
  kalimat: Kalimat;
  /** Rentang indeks kata [dari, sampai] bila kalimat dipecah. */
  rentang?: [number, number];
  tata: string;
  keluar: number;
  y: number;
  ukuran: number;
  rata?: 'kiri' | 'tengah';
  /** Sudah tampil redup sejak frame 0 (hook). */
  sejakAwal?: boolean;
};

const Y = 262;
export const TEKS: TeksLayar[] = [
  { id: 'hook', kalimat: K.k01, rentang: [0, 2], tata: 'Tinggal|*hitungan hari,*', keluar: 4.2, y: 214, ukuran: 88, sejakAwal: true },
  { id: 'berganti', kalimat: K.k02, tata: 'Sebelum kalender|*benar-_benar* berganti…', keluar: 6.6, y: 250, ukuran: 75 },
  { id: 'tiga-beban', kalimat: K.k03, tata: 'ada *tiga beban*|yang sebaiknya kamu|*taruh di sini.*', keluar: 9.9, y: 196, ukuran: 72 },
  { id: 'jangan', kalimat: K.k04, tata: 'Jangan ikut dibawa|ke #{2027.=5}#', keluar: 12.72, y: 254, ukuran: 80 },

  { id: 'rencana', kalimat: K.k06, tata: 'rencana yang|*belum sempat*|terwujud.', keluar: 16.76, y: Y, ukuran: 80 },
  { id: 'usaha', kalimat: K.k07, tata: 'Belum berhasil|bukan berarti kamu|*kurang usaha.*', keluar: 19.88, y: Y, ukuran: 80 },
  { id: 'waktu', kalimat: K.k08, tata: 'Kadang, waktunya aja|yang memang|*belum ketemu.*', keluar: 22.9, y: Y, ukuran: 78 },
  { id: 'maafkan', kalimat: K.k09, rentang: [0, 2], tata: '*Maafkan*|diri sendiri,', keluar: 24.54, y: Y, ukuran: 88 },
  { id: 'bertahan', kalimat: K.k09, rentang: [3, 8], tata: 'karena kamu udah|bertahan *sejauh ini.*', keluar: 27.12, y: Y, ukuran: 78 },

  { id: 'omongan', kalimat: K.k11, tata: '*omongan orang*|yang nggak|membangun.', keluar: 31.08, y: Y, ukuran: 80 },
  { id: 'suara', kalimat: K.k12, tata: 'Nggak semua suara|layak dikasih tempat|*di kepala.*', keluar: 34.3, y: Y, ukuran: 78 },
  { id: 'langkah', kalimat: K.k13, tata: 'Yang paham beratnya|langkahmu *cuma kamu…*', keluar: 37.28, y: Y, ukuran: 70 },
  { id: 'diam', kalimat: K.k14, tata: 'dan *Allah* yang selalu|melihat usahamu|*dalam diam.*', keluar: 40.76, y: Y, ukuran: 78 },

  { id: 'menunda', kalimat: K.k16, tata: 'kebiasaan *menunda*|hal kecil.', keluar: 44.65, y: Y, ukuran: 82 },
  { id: 'maaf', kalimat: K.k17, tata: 'Entah itu|*minta maaf,*', keluar: 46.25, y: Y, ukuran: 88 },
  { id: 'jatuh', kalimat: K.k18, tata: '*mulai lagi*|setelah jatuh,', keluar: 48.04, y: Y, ukuran: 88 },
  { id: 'rapi', kalimat: K.k19, tata: 'atau sekadar|*merapikan hidup*|pelan-_pelan.', keluar: 50.7, y: Y, ukuran: 80 },
  { id: 'perubahan', kalimat: K.k20, tata: 'Perubahan besar|biasanya lahir dari|*keberanian kecil*|yang diulang *tiap hari.*', keluar: 55.46, y: Y - 10, ukuran: 68 },

  { id: 'tenang', kalimat: K.k21, tata: '*Tenang aja…*', keluar: 56.9, y: 706, ukuran: 134, rata: 'tengah' },
  { id: 'halaman', kalimat: K.k23, tata: 'Jadi sebelum membuka|*halaman baru,*', keluar: 63.78, y: 274, ukuran: 72, rata: 'tengah' },
  { id: 'napas', kalimat: K.k24, tata: 'tarik napas|*pelan…*', keluar: 65.44, y: 250, ukuran: 88, rata: 'tengah' },
  { id: 'ikhlas', kalimat: K.k25, tata: '*ikhlaskan*|yang sudah lewat,', keluar: 67.18, y: 250, ukuran: 84, rata: 'tengah' },
  { id: 'syukur', kalimat: K.k26, tata: 'dan *syukuri*|yang masih ada.', keluar: 69.36, y: 250, ukuran: 86, rata: 'tengah' },

  { id: 'semoga', kalimat: K.k27, rentang: [0, 7], tata: 'Semoga awal pekan besok|dan *tahun baru* nanti', keluar: 72.42, y: 278, ukuran: 64, rata: 'tengah' },
  { id: 'lapang', kalimat: K.k27, rentang: [8, 12], tata: 'terasa jauh|*lebih lapang*|buatmu.', keluar: 75.06, y: 262, ukuran: 80, rata: 'tengah' },
  { id: 'tanya', kalimat: K.k28, tata: 'Dari *tiga hal* tadi,|mana yang paling pengen|kamu *lepas?*', keluar: 79.8, y: 274, ukuran: 66, rata: 'tengah' },
];

/** Ayat (tidak dibacakan dalam bahasa Arab, jadi arti per kata yang mengikuti narator). Teks Arab utuh per baris, jangan dipecah per huruf. */
export const AYAT = {
  arab: ['لَا يُكَلِّفُ اللَّهُ نَفْسًا', 'إِلَّا وُسْعَهَا'],
  /** [mulai, selesai] sapuan kanan-ke-kiri tiap baris Arab. */
  sapu: [[57.34, 58.3], [58.05, 58.8]] as [number, number][],
  /** [kata, detik menyala]; "|" = baris baru, awalan * = aksen. */
  arti: [
    ['“Allah', w(K.k22, 0)], ['tidak', w(K.k22, 1)], ['membebani', w(K.k22, 3)], ['|', 0],
    ['seseorang', w(K.k22, 4)], ['melainkan', w(K.k22, 5)], ['sesuai', w(K.k22, 6)], ['|', 0],
    ['dengan', w(K.k22, 7)], ['*kesanggupannya.”', w(K.k22, 8)],
  ] as [string, number][],
  rujukan: 'QS. Al-Baqarah: 286',
  rujukanMasuk: 58.6,
  keluar: 61.56,
};

/** Tiga pilihan di akhir: angka & label yang mudah diketik penonton di komentar. */
export const PILIHAN = [
  { nomor: '1', label: ['rencana yang', 'belum terwujud'] },
  { nomor: '2', label: ['omongan', 'orang'] },
  { nomor: '3', label: ['menunda', 'hal kecil'] },
];
export const DOMAIN = 'zars.my.id';
/** Watermark logo di kanan atas. Alas logonya sebaris dengan penanda babak; judul di bawahnya mulai dari y 250. `pekat` 0 = tanpa watermark. */
export const WATERMARK = { atas: 185, lebar: 150, pekat: 0.55 };

/** Judul beban (angka 1/2/3) yang lalu mengecil jadi penanda babak. */
export const JUDUL = [
  { nomor: '1', kata: 'Pertama…', label: 'rencana', masuk: K.k05.mulai - 0.12, jadiPenanda: K.k06.mulai - 0.48, keluar: 27.1 },
  { nomor: '2', kata: 'Kedua…', label: 'omongan orang', masuk: K.k10.mulai - 0.12, jadiPenanda: K.k11.mulai - 0.48, keluar: 40.74 },
  { nomor: '3', kata: 'Ketiga…', label: 'menunda', masuk: K.k15.mulai - 0.12, jadiPenanda: K.k16.mulai - 0.48, keluar: 55.46 },
];

// ───────────────────────── Suasana (warna langit) ─────────────────────────
/** t, [atas, tengah, bawah], warna cahaya, [x, y] cahaya, jari-jari, kekuatan cahaya */
export const SUASANA: { t: number; langit: [string, string, string]; cahaya: string; pos: [number, number]; r: number; kuat: number }[] = [
  { t: 0, langit: ['#0A1311', '#142621', '#0A1110'], cahaya: '#E2BE78', pos: [560, 960], r: 860, kuat: 0.26 },
  { t: 4.6, langit: ['#0A1311', '#142621', '#0A1110'], cahaya: '#E9C680', pos: [640, 1010], r: 820, kuat: 0.3 },
  { t: 6.5, langit: ['#0B1513', '#172B25', '#0A1110'], cahaya: '#F1D08C', pos: [700, 1040], r: 900, kuat: 0.46 },
  { t: 7.3, langit: ['#0B1614', '#162B26', '#0B1412'], cahaya: '#D9BE86', pos: [515, 860], r: 980, kuat: 0.26 },
  { t: 12.4, langit: ['#0C1816', '#18302A', '#0C1614'], cahaya: '#EBCB88', pos: [560, 820], r: 940, kuat: 0.33 },
  { t: 13.4, langit: ['#0C1715', '#17302A', '#0B1412'], cahaya: '#5F9482', pos: [420, 900], r: 900, kuat: 0.26 },
  { t: 19.6, langit: ['#0D1A18', '#1A3831', '#0D1816'], cahaya: '#6FA08C', pos: [640, 960], r: 980, kuat: 0.28 },
  { t: 23.2, langit: ['#0E1B18', '#1C3A32', '#0E1917'], cahaya: '#E7C27A', pos: [515, 1080], r: 760, kuat: 0.4 },
  { t: 26.8, langit: ['#10201C', '#1F4037', '#101D1A'], cahaya: '#EBCB88', pos: [520, 700], r: 900, kuat: 0.34 },
  { t: 28.2, langit: ['#0C181B', '#19343A', '#0B1517'], cahaya: '#6C9CA3', pos: [515, 1040], r: 900, kuat: 0.24 },
  { t: 33.4, langit: ['#0D1A1E', '#1B383E', '#0C171A'], cahaya: '#8DB6B2', pos: [560, 1040], r: 860, kuat: 0.24 },
  { t: 36.8, langit: ['#0C1820', '#1C3A44', '#12262A'], cahaya: '#7FA9B4', pos: [700, 1000], r: 1000, kuat: 0.2 },
  { t: 38.6, langit: ['#132530', '#23444B', '#152B2D'], cahaya: '#F3DDA6', pos: [500, 60], r: 1360, kuat: 0.52 },
  { t: 41.4, langit: ['#12231F', '#27473C', '#13241F'], cahaya: '#E2C382', pos: [560, 900], r: 960, kuat: 0.26 },
  { t: 45.2, langit: ['#162C25', '#31574A', '#1A3029'], cahaya: '#E9CC8D', pos: [560, 1080], r: 940, kuat: 0.32 },
  { t: 50.8, langit: ['#1C382F', '#42705F', '#274539'], cahaya: '#F0D59A', pos: [515, 1180], r: 1000, kuat: 0.42 },
  { t: 55.4, langit: ['#274A3E', '#6E9680', '#436655'], cahaya: '#FBE6B4', pos: [515, 960], r: 1150, kuat: 0.72 },
  { t: 56.3, langit: ['#E3E8DA', '#F6F0E1', '#E9E8D6'], cahaya: '#FFFDF4', pos: [540, 900], r: 1200, kuat: 0.9 },
  { t: 62.0, langit: ['#DDE5D6', '#F5EFE0', '#E3E5D1'], cahaya: '#FFFBEE', pos: [540, 860], r: 1100, kuat: 0.85 },
  { t: 64.2, langit: ['#CFDCCD', '#ECEBDB', '#D4DDC9'], cahaya: '#FFFDF2', pos: [540, 1050], r: 900, kuat: 0.85 },
  { t: 66.4, langit: ['#BFD0C0', '#E3E4D1', '#C6D2BC'], cahaya: '#FFF6DC', pos: [700, 1000], r: 1000, kuat: 0.7 },
  { t: 68.0, langit: ['#A3BCA8', '#D3D0AE', '#A6B48F'], cahaya: '#FFEDBE', pos: [540, 1000], r: 1000, kuat: 0.72 },
  { t: 69.2, langit: ['#A9C1AD', '#DDD7B4', '#B0BB95'], cahaya: '#FFEDBE', pos: [540, 1040], r: 1050, kuat: 0.8 },
  { t: 70.6, langit: ['#C3DAD1', '#FAEBCB', '#F8DDA6'], cahaya: '#FFF6D8', pos: [540, 1090], r: 1050, kuat: 0.95 },
  { t: 74.8, langit: ['#CFE3DB', '#FDF3DC', '#F8E7C0'], cahaya: '#FFFBEA', pos: [540, 980], r: 1300, kuat: 0.95 },
  { t: 76.2, langit: ['#D9E7DC', '#FBF4E2', '#EDEBD2'], cahaya: '#FFFDF2', pos: [540, 860], r: 1200, kuat: 0.9 },
  { t: 79.4, langit: ['#E6ECDF', '#FBF5E6', '#EFEBD6'], cahaya: '#FFFDF4', pos: [540, 900], r: 1300, kuat: 0.9 },
  { t: 80.6, langit: ['#F4F0E2', '#F9F4E6', '#F2ECDA'], cahaya: '#FFFFFA', pos: [540, 900], r: 1100, kuat: 0.95 },
];
/** Detik saat warna teks berpindah dari krem (latar gelap) ke tinta (latar terang). */
export const TEKS_JADI_GELAP = 56.0;

// ───────────────────────── Efek suara (opsional) ─────────────────────────
/** Lama batu jatuh sejak talinya lepas (dari geometri di lib/dunia.ts), dipakai untuk bunyi mendarat. */
const JATUH = [0.413, 0.305, 0.429];
const berulang = (mulai: number, jeda: number, n: number, nama: string, ragam: number, v: number): [number, string, number][] =>
  Array.from({ length: n }, (_, i) => [mulai + i * jeda, `${nama}${(i % ragam) + 1}.wav`, v]);
/**
 * [detik, berkas di public/audio/sfx, volume]. Foley alami saja, tanpa alat musik, dan sengaja kosong selama ayat (57.3-61.6).
 * Matikan semuanya lewat props `efekSuara: false`.
 */
export const EFEK: [number, string, number][] = [
  [0, 'ambien.mp3', 0.05],
  // Babak 1
  ...CUE.sobek.map((d, i): [number, string, number] => [d - 0.03, `sobek${(i % 3) + 1}.wav`, 0.13]),
  [CUE.tarikHalaman[0] - 0.22, 'kertas.wav', 0.09],
  [CUE.tarikHalaman[1] - 0.12, 'kertas.wav', 0.1],
  [CUE.tarikHalaman[2] - 0.02, 'kertas.wav', 0.13],
  [CUE.hentak, 'tali.wav', 0.19],
  [CUE.hentak + 0.02, 'taruh.wav', 0.1],
  ...CUE.batuMenyala.map((d, i): [number, string, number] => [d, `ketuk${i + 1}.wav`, 0.13]),
  [CUE.taruhDiSini, 'emas.wav', 0.045],
  [CUE.dibawa - 0.05, 'kertas.wav', 0.08],
  [CUE.masukBatu1, 'embus.wav', 0.12],
  // Babak 2
  [CUE.kertas, 'kertas.wav', 0.12],
  [CUE.lipat, 'lipat.wav', 0.11],
  [CUE.terbang - 0.05, 'embus.wav', 0.1],
  [CUE.cobaLagi + 0.25, 'embus.wav', 0.06],
  ...berulang(20.2, 0.5, 6, 'detik', 2, 0.1),
  [CUE.retak + 0.02, 'retak.wav', 0.17],
  [CUE.emas, 'emas.wav', 0.07],
  [CUE.jalan + 0.2, 'embus-panjang.wav', 0.08],
  // Beban dilepas: tali melenting, lalu batu mendarat
  ...CUE.lepas.flatMap((d, i): [number, string, number][] => [[d, 'tali.wav', 0.15], [d + JATUH[i], 'jatuh.wav', i === 2 ? 0.12 : 0.21]]),
  // Babak 3
  [CUE.masukBatu2, 'embus.wav', 0.1],
  ...CUE.balon.map((d, i): [number, string, number] => [d, `letup${i + 1}.wav`, 0.09]),
  [CUE.kepala, 'embus.wav', 0.07],
  ...berulang(34.76, 0.62, 9, 'langkah', 3, 0.07),
  [CUE.langitTerbuka - 0.3, 'embus-panjang.wav', 0.055],
  // Babak 4
  [CUE.masukBatu3, 'embus.wav', 0.1],
  ...CUE.kerikil.map((d, i): [number, string, number] => [d, `kerikil${i + 1}.wav`, 0.11]),
  ...berulang(45.02, 0.085, 7, 'ketik', 3, 0.1),
  [CUE.kirim - 0.02, 'kirim.wav', 0.13],
  [CUE.bola[0], 'pantul1.wav', 0.09],
  [CUE.bola[1], 'pantul2.wav', 0.11],
  ...berulang(CUE.rapi + 0.04, 0.16, 4, 'ketik', 3, 0.11),
  [CUE.tunas, 'letup4.wav', 0.07],
  [CUE.daunPertama, 'daun.wav', 0.05],
  [CUE.daunRamai - 0.05, 'daun.wav', 0.1],
  [CUE.terang - 0.85, 'embus-naik.wav', 0.1],
  // Babak 5 (setelah ayat)
  [CUE.halaman, 'kertas.wav', 0.06],
  [w(K.k23, 4) - 0.06, 'kertas.wav', 0.07],
  [w(K.k24, 0) - 0.12, 'napas-masuk.wav', 0.07],
  [CUE.hembus, 'napas-keluar.wav', 0.085],
  ...K.k26.kata.map((k, i): [number, string, number] => [k.mulai, 'lampu.wav', 0.06 + 0.01 * (i % 2)]),
  // Babak 6 & outro
  [CUE.fajar - 0.1, 'embus-panjang.wav', 0.09],
  [w(K.k27, 5) - 0.1, 'embus.wav', 0.06],
  [CUE.pilihan, 'embus.wav', 0.11],
  ...[1, 2, 3].map((i): [number, string, number] => [w(K.k28, i) + 0.1, 'taruh.wav', 0.09]),
  [w(K.k28, 9) - 0.1, 'embus.wav', 0.07],
  ...berulang(78.72, 0.09, 8, 'ketik', 3, 0.1),
  [CUE.outro - 0.05, 'embus-panjang.wav', 0.08],
];
