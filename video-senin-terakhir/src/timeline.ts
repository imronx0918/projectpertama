/**
 * PUSAT TIMING — satu-satunya file yang perlu diedit untuk menggeser sinkronisasi.
 * Semua angka dalam DETIK terhadap awal voice-over asli (public/voice-over.mp3).
 *
 * Sumber: ffprobe (durasi) + ffmpeg silencedetect −38 dB (37 frasa) + forced alignment
 * naskah↔audio per kata (scripts/selaraskan.py). Onset terukur meleset median ±18 ms.
 */
export const FPS = 30;
export const VO_DURASI = 79.568938; // ffprobe
export const UCAPAN_SELESAI = 79.3; // akhir kata "komentar"
export const TOTAL_DETIK = 83.9; // CTA bertahan sejenak + outro logo ±4 dtk
export const MINIMAL_DETIK = 65;
export const TOTAL_FRAME = Math.ceil(Math.max(TOTAL_DETIK, MINIMAL_DETIK) * FPS);

/**
 * Rekaman asli cukup pelan (−32 LUFS), jadi dinaikkan dengan gain linear sampai puncaknya ±−1 dBFS
 * (sudah memperhitungkan −3 dB dari konversi mono→stereo). 0 = volume asli.
 */
export const VO_GAIN_DB = 11.8;
/** Volume lapisan SFX/ambient (0 = mati). */
export const SFX_VOLUME = 1;

/** Muncul teks sedikit mendahului suara agar terasa tepat di telinga. */
export const DAHULU = 0.05;

export type Gaya = 'aksen' | 'kuat' | 'lirih';
export type Kata = readonly [teks: string, detik: number, gaya?: Gaya];

/** Teks layar + detik saat kata itu diucapkan. */
export const UCAP = {
  // Babak 1 — Hook
  seninTerakhir: [['Ini', 0.03], ['Senin', 0.28], ['terakhir', 0.57, 'aksen'], ['di', 1.05], ['2026.', 1.21]],
  ngebut: [['Sebelum', 2.81], ['langsung', 3.17], ['ngebut', 3.48, 'kuat'], ['ngejar', 3.87], ['daftar', 4.13], ['tugas...', 4.43]],
  berhenti: [['berhenti', 5.28], ['sebentar.', 5.6]],
  satuHal: [['Ada', 6.78], ['satu', 6.95], ['hal', 7.25], ['yang', 7.53], ['perlu', 7.69], ['dibenerin', 8.06, 'kuat'], ['dulu.', 8.5]],
  niat: [['Niat', 9.48, 'aksen']],
  // Babak 2 — Monday blues
  jujur: [['Jujur', 10.75], ['deh,', 11.04]],
  rame: [['pas', 11.8], ['Senin', 11.95], ['pagi', 12.21], ['kepala', 12.66], ['kita', 12.99], ['sering', 13.25], ['udah', 13.71], ['rame', 13.93, 'kuat'], ['duluan.', 14.1]],
  numpuk: [['Mikirin', 15.09], ['tugas', 15.48], ['yang', 15.78], ['numpuk,', 15.92, 'kuat']],
  belumKelar: [['target', 16.77], ['belum', 17.09], ['kelar,', 17.33, 'kuat']],
  ketinggalan: [['atau', 18.05], ['takut', 18.25], ['ketinggalan.', 18.49, 'kuat']],
  siang: [['Hari', 19.82], ['belum', 20.23], ['juga', 20.46], ['siang...', 20.7]],
  capek: [['tapi', 21.82], ['hati', 22.09], ['udah', 22.5], ['capek.', 22.7, 'kuat']],
  // Babak 3 — Keutamaan Senin & hadis
  dalamIslam: [['Padahal', 23.87], ['dalam', 24.57], ['Islam,', 24.83]],
  istimewa: [['hari', 25.53], ['Senin', 25.78], ['itu', 26.08], ['istimewa.', 26.37, 'aksen']],
  dilahirkan: [['Di', 27.6], ['hari', 27.71], ['inilah', 27.92], ['Rasulullah', 28.39, 'kuat'], ['ﷺ', 28.6], ['dilahirkan,', 28.93, 'aksen']],
  wahyu: [['wahyu', 29.99], ['diturunkan,', 30.39, 'aksen']],
  amal: [['dan', 31.52], ['setiap', 31.64], ['Senin', 31.96], ['juga,', 32.28], ['catatan', 32.91, 'kuat'], ['amal', 33.32, 'kuat'], ['kita', 33.58], ['dihadapkan', 33.91, 'aksen'], ['kepada', 34.59], ['Allah.', 34.89]],
  karenaItu: [['Karena', 35.89], ['itu,', 36.18]],
  pesan: [['ada', 36.93], ['satu', 37.14], ['pesan', 37.39, 'kuat'], ['penting', 37.66, 'kuat']],
  tenang: [['yang', 38.07], ['bikin', 38.28], ['langkah', 38.54], ['lebih', 39.0], ['tenang...', 39.19, 'aksen']],
  terjemah: [['Sesungguhnya', 40.26], ['setiap', 41.33], ['amalan', 41.68], ['itu', 42.11], ['tergantung', 42.49], ['pada', 43.2], ['niatnya.', 43.43, 'aksen']],
  // Babak 4 — Pergeseran sudut pandang
  pengakuan: [['Kalau', 44.54], ['niatnya', 44.77], ['cuma', 45.15], ['takut', 45.4], ['dibandingin', 45.69, 'kuat'], ['atau', 46.52], ['ngejar', 46.77], ['pengakuan,', 47.06, 'kuat']],
  berat: [['kerjaan', 48.04], ['kecil', 48.45], ['aja', 48.76], ['terasa', 49.07], ['berat.', 49.4, 'kuat']],
  ibadah: [['Tapi', 50.41], ['kalau', 50.98], ['diniatkan', 51.22], ['sebagai', 51.73], ['ibadah...', 52.09, 'aksen']],
  lelahmu: [['lelahmu,', 53.18, 'kuat'], ['belajarmu,', 54.03, 'kuat'], ['bahkan', 55.08], ['hal', 55.66], ['sederhana', 55.83, 'kuat'], ['hari', 56.33], ['ini,', 56.55]],
  bernilai: [['semuanya', 57.12], ['ikut', 57.86], ['bernilai.', 58.08, 'aksen']],
  // Babak 5 — Tiga langkah tenang
  panik: [['Jadi', 59.19], ['Senin', 59.56], ['ini,', 59.87], ['nggak', 60.45], ['perlu', 60.6], ['panik', 60.84, 'kuat']],
  sekaligus: [['pengen', 61.24], ['nyelesain', 61.48], ['semuanya', 61.88], ['sekaligus.', 62.41, 'kuat']],
  luruskan: [['Luruskan', 63.59], ['niat,', 64.05, 'aksen']],
  kerjakan: [['kerjakan', 64.75], ['satu', 65.33, 'kuat'], ['hal', 65.62, 'kuat'], ['dengan', 65.92], ['rapi,', 66.19, 'aksen']],
  serahkan: [['lalu', 67.06], ['serahkan', 67.25], ['sisanya', 67.8], ['sama', 68.19], ['Allah.', 68.44, 'aksen']],
  pelan: [['Pelan', 69.38, 'aksen'], ['asal', 70.02], ['tetap', 70.41], ['melangkah.', 70.67, 'kuat']],
  // Babak 6 — Penutup & CTA
  berkah: [['Semoga', 71.74], ['Senin', 72.32], ['terakhir', 72.62], ['tahun', 72.9], ['ini', 73.2], ['terasa', 73.48], ['ringan', 73.86, 'aksen'], ['dan', 74.12], ['berkah,', 74.29, 'aksen'], ['ya.', 74.7]],
  prioritas: [['Hari', 75.5], ['ini,', 75.79], ['apa', 76.45], ['satu', 76.67, 'aksen'], ['prioritas', 76.94, 'kuat'], ['utamamu?', 77.41, 'kuat']],
  komentar: [['Tulis', 78.5], ['di', 78.76], ['komentar.', 78.84, 'kuat']],
} as const satisfies Record<string, readonly Kata[]>;

/** Detik tiap kata per blok, mis. SAAT.siang[3] = saat "siang..." diucapkan. Beat di scene mengacu ke sini atau ke CUE. */
export const SAAT = Object.fromEntries(Object.entries(UCAP).map(([blok, kata]) => [blok, kata.map((k) => k[1])])) as unknown as {
  readonly [B in keyof typeof UCAP]: readonly number[];
};

/** Rentang tampil tiap babak (scene saling menumpang tipis untuk transisi menyatu). */
export const BABAK = {
  hook: {nama: 'Babak 1 · Senin terakhir 2026', dari: 0, sampai: 11.0},
  blues: {nama: 'Babak 2 · Monday blues', dari: 10.55, sampai: 24.3},
  istimewa: {nama: 'Babak 3a · Senin itu istimewa', dari: 23.8, sampai: 28.0},
  gerbang: {nama: 'Babak 3b · Tiga keutamaan', dari: 27.2, sampai: 36.1},
  hadis: {nama: 'Babak 3c · Pesan & hadis niat', dari: 35.3, sampai: 44.95},
  perspektif: {nama: 'Babak 4 · Berat vs bernilai', dari: 44.3, sampai: 59.3},
  langkah: {nama: 'Babak 5 · Tiga langkah tenang', dari: 58.8, sampai: 72.4},
  penutup: {nama: 'Babak 6 · Penutup & CTA', dari: 71.3, sampai: 81.0},
} as const;

/** Beat visual di luar kemunculan teks. */
export const CUE = {
  // 1
  gridPadamSelesai: 1.02,
  tanggalMuncul: 1.21,
  gasPol: 2.72,
  rem: 5.24,
  hening: 8.86,
  niatMuncul: 9.48,
  titikMendarat: 9.82, // letupan konsonan "t" pada "Niat"
  // 2
  coretMulai: 12.1,
  notif: 13.9,
  tumpuk: 15.3,
  cincin: 16.62,
  lintasan: 17.98,
  cakrawalaRedup: 19.5,
  hatiDigambar: 21.72,
  benangLunglai: 23.3,
  // 3
  benangKencang: 23.87,
  gerbang1: 27.35,
  gerbang2: 29.72,
  gerbang3: 31.3,
  keluarGerbang: 35.3,
  halamanDatang: 36.7,
  halamanPenuh: 40.04,
  arab: [40.26, 41.33, 42.49], // إنما · الأعمال · بالنيات
  titikNun: 43.43,
  // 4
  redup: 44.42,
  pilar: 45.55,
  kejar: 46.6,
  kartuJatuh: 48.05,
  kartuMendarat: 48.45,
  melorot: 49.07,
  titikTurun: 50.35,
  titikMasuk: 51.3,
  fajar: 52.05,
  bandul: [53.18, 54.03, 55.72],
  melengkung: 57.12,
  mekar: 58.08,
  // 5
  kartuTenang: 60.75,
  kartuMundur: 61.9,
  tegakLurus: 63.59,
  kartuMaju: 64.75,
  centang: 66.19,
  terbang: 67.25,
  jalan: 69.2,
  tapak: [69.38, 70.02, 70.41, 70.67],
  // 6
  terbit: 71.5,
  ringan: 73.86,
  kolomKomentar: 75.8,
  ketik: 76.5,
  kirim: 78.5,
  outro: 79.95, // ±0,65 dtk setelah kata terakhir, supaya CTA sempat terbaca
} as const;

/** WATERMARK — geser/ubah di sini. Posisi = pojok kiri-atas logo (px, kanvas 1080x1920). */
export const WATERMARK = {
  x: 84,
  y: 196,
  lebar: 172, // tinggi mengikuti rasio asli 759:259
  opasitasGelap: 0.5, // di latar gelap: logo saja
  opasitasTerang: 0.75, // di latar terang: huruf putihnya perlu lebih pekat, plus bidang emerald lembut
  bidangMaks: 0.56, // kepekatan maksimum bidang di latar terang
  masuk: 0.0,
};

/** OUTRO — logo utama (elemen yang sama dengan watermark, jadi tidak pernah dobel). */
export const OUTRO = {
  lebarLogo: 640,
  yTengah: 838,
  yDomain: 1040,
  titik: {x: 519, y: 1096}, // titik emas pada zars●my.id (teks merapat ke kiri & kanannya)
  durasiMorph: 0.95,
};
