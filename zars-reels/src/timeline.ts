/**
 * PUSAT WAKTU VIDEO. Semua angka dalam DETIK, dihitung dari awal voice-over.
 * Geser angka di sini saja; semua babak, caption, dan SFX membaca dari file ini.
 */

/* ───────────────────────── Format ───────────────────────── */
export const FPS = 30;
export const LEBAR = 1080;
export const TINGGI = 1920;

/** Safe zone TikTok 9:16 (margin dalam px). */
export const AMAN = { atas: 180, kanan: 130, bawah: 340, kiri: 80 };

/**
 * Durasi hasil ffprobe. Audio diputar utuh, playbackRate 1.
 * File aslinya mono; ffmpeg menurunkan 3 dB saat menjadikannya stereo, jadi akar 2 mengembalikan
 * amplitudonya persis seperti file asli (bukan penguatan).
 */
export const AUDIO = { berkas: "audio/voice-over.mp3", durasi: 76.591, volume: Math.SQRT2 };

export const OUTRO = { mulai: 76.6, durasi: 4 };
export const DURASI_DETIK = OUTRO.mulai + OUTRO.durasi;
export const DURASI_FRAME = Math.round(DURASI_DETIK * FPS);

/** Teks mulai bergerak sedikit sebelum kata terucap supaya terasa pas di telinga. */
export const LEAD = 0.07;

/* ──────────────────────── Watermark ──────────────────────── */
export const WATERMARK = {
  kiri: 80,
  atas: 190,
  tinggi: 46,
  /** Logo putih dipakai di latar gelap, logo hitam di latar terang. */
  opasitasGelap: 0.46,
  opasitasTerang: 0.5,
  /** Morph watermark menjadi logo utama di tengah saat outro. */
  morphMulai: 76.9,
  morphSelesai: 78.0,
};

/* ────────────────────────── Babak ────────────────────────── */
/** Jendela tampil tiap babak. Sengaja saling tumpuk sedikit untuk transisi. */
export const BABAK = {
  hook: { nama: "Babak 1 - Hook 10 jadi 1", mulai: 0, selesai: 12.6 },
  tanya: { nama: "Babak 2 - Tambah vs hentikan", mulai: 12.1, selesai: 29.4 },
  muhasabah: { nama: "Babak 3 - Gapura muhasabah", mulai: 28.3, selesai: 41.9 },
  gelas: { nama: "Babak 4 - Gelas penuh & 3 kebiasaan", mulai: 41.1, selesai: 59.7 },
  satu: { nama: "Babak 5 - Satu dulu", mulai: 59.4, selesai: 70.2 },
  penutup: { nama: "Babak 6 - CTA", mulai: 70.2, selesai: 78 },
};

/* ─────────────── Kata per frasa (forced alignment) ─────────────── */
/** [teks, mulai, selesai, aksen?]. Tiap array dalam = satu baris di layar. */
export type Kata = [teks: string, mulai: number, selesai: number, aksen?: 1];
export type Frasa = Kata[][];

export const NASKAH = {
  p01: [
    [["Percuma", 0.10, 0.61], ["bikin", 0.61, 0.86]],
    [["10", 0.86, 1.43], ["resolusi", 1.43, 2.01]],
    [["buat", 2.01, 2.24], ["2027", 2.28, 3.37]],
  ],
  p02: [
    [["kalau", 3.80, 3.98], ["kamu", 3.98, 4.50], ["belum", 4.50, 4.72]],
    [["berani", 4.72, 4.99], ["jawab", 4.99, 5.47]],
    [["satu", 5.47, 5.94], ["pertanyaan", 5.94, 6.39]],
    [["ini.", 6.39, 6.69]],
  ],
  p03: [
    [["Dua", 7.66, 7.85], ["hari", 7.85, 8.03], ["lagi", 8.03, 8.40]],
    [["tahun", 8.40, 8.70], ["berganti.", 8.70, 9.31, 1]],
  ],
  p04: [
    [["Jangan", 9.89, 10.17]],
    [["langsung", 10.17, 10.44], ["sibuk", 10.44, 10.91]],
    [["nulis", 10.91, 11.11], ["target", 11.14, 11.40], ["baru.", 11.41, 11.83]],
  ],
  p05: [
    [["Coba", 12.43, 12.64], ["jujur.", 12.64, 13.04, 1]],
  ],
  p06: [
    [["Tiap", 13.73, 13.89], ["akhir", 13.91, 14.13], ["tahun,", 14.13, 14.69]],
  ],
  p07: [
    [["daftar", 15.00, 15.33], ["kita", 15.33, 15.75], ["isinya", 15.75, 16.12], ["selalu", 16.12, 16.77]],
    [["hal", 16.77, 16.99], ["yang", 16.99, 17.12], ["pengen", 17.12, 17.32], ["ditambah.", 17.32, 17.85, 1]],
  ],
  p08: [
    [["Pengen", 18.43, 18.62], ["lebih", 18.62, 18.82], ["produktif,", 18.87, 19.67, 1]],
  ],
  p09: [
    [["pengen", 19.91, 20.09], ["lebih", 20.09, 20.27], ["sehat,", 20.27, 20.83, 1]],
  ],
  p10: [
    [["pengen", 21.24, 21.43], ["hidup", 21.43, 21.87], ["lebih", 21.87, 22.06], ["tertata.", 22.06, 22.63, 1]],
  ],
  p11: [
    [["Tapi", 23.25, 23.44], ["jarang", 23.44, 24.08], ["banget", 24.08, 24.34]],
    [["ada", 24.34, 24.50], ["yang", 24.50, 24.60], ["nanya…", 24.60, 24.91, 1]],
  ],
  p12: [
    [["Kebiasaan", 25.45, 25.97], ["buruk", 25.97, 26.18]],
    [["apa", 26.28, 26.65], ["yang", 26.65, 26.85], ["berani", 26.85, 27.29]],
    [["kamu", 27.29, 27.51]],
    [["hentikan?", 27.51, 28.03, 1]],
  ],
  p13: [
    [["Padahal", 28.80, 29.61], ["dalam", 29.61, 29.85], ["Al-Qur’an,", 29.85, 30.53, 1]],
  ],
  p14: [
    [["Allah", 30.91, 31.14], ["ngajarin", 31.14, 31.57], ["kita", 31.57, 32.00]],
    [["buat", 32.00, 32.23], ["muhasabah,", 32.23, 33.03, 1]],
  ],
  // p15 tidak jadi caption: yang disorot adalah ayat dan terjemahannya (BEAT.sorotAyat).
  p15: [
    [["supaya", 33.46, 33.74], ["setiap", 33.74, 34.31], ["diri", 34.31, 34.70], ["memperhatikan", 34.94, 35.55]],
    [["apa", 35.74, 36.06], ["yang", 36.06, 36.24], ["udah", 36.24, 36.45], ["ia", 36.45, 36.63], ["siapkan", 36.63, 37.18]],
    [["untuk", 37.18, 37.40], ["hari", 37.40, 37.59], ["esok.", 37.59, 37.93]],
  ],
  p16: [
    [["Evaluasi", 38.69, 39.20, 1], ["dulu,", 39.20, 39.61]],
  ],
  p17: [
    [["baru", 39.93, 40.33], ["melangkah", 40.33, 40.73, 1], ["lagi.", 40.73, 41.13]],
  ],
  p18: [
    [["Karena", 41.67, 41.90], ["gelas", 41.90, 42.38], ["yang", 42.38, 42.49]],
    [["masih", 42.49, 42.70], ["penuh", 42.70, 43.09, 1]],
  ],
  p19: [
    [["nggak", 43.40, 43.56], ["bisa", 43.56, 44.00], ["diisi", 44.00, 44.33]],
    [["air", 44.33, 44.53], ["baru.", 44.53, 44.93, 1]],
  ],
  p20: [
    [["Sama", 45.46, 45.78], ["kayak", 45.78, 46.00], ["hidup.", 46.00, 46.33, 1]],
  ],
  p21: [
    [["Kamu", 46.89, 47.08], ["nggak", 47.08, 47.24], ["bakal", 47.24, 47.70], ["punya", 47.70, 48.00]],
    [["ruang", 48.00, 48.35, 1], ["buat", 48.35, 48.48], ["kebiasaan", 48.50, 49.08], ["baik", 49.08, 49.39]],
    [["di", 49.45, 49.52], ["2027", 49.52, 50.55, 1]],
  ],
  p22: [
    [["kalau", 51.00, 51.20], ["waktumu", 51.20, 51.61, 1]],
    [["masih", 51.61, 51.95], ["habis", 51.95, 52.42], ["buat", 52.42, 52.61]],
  ],
  p23: [
    [["begadang", 52.64, 53.19]],
    [["tanpa", 53.19, 53.66], ["arah,", 53.66, 53.95]],
  ],
  p24: [
    [["bandingin", 54.33, 54.79], ["diri", 54.79, 55.12]],
    [["sama", 55.12, 55.32], ["hidup", 55.32, 55.54]],
    [["orang", 55.54, 55.74], ["lain,", 55.74, 56.17]],
  ],
  p25: [
    [["dan", 56.45, 56.57], ["menunda", 56.57, 57.13]],
    [["hal", 57.13, 57.32], ["penting", 57.32, 57.71]],
    [["yang", 57.71, 57.92], ["bisa", 57.92, 58.30], ["dikerjakan", 58.30, 58.77]],
    [["sekarang.", 58.77, 59.20, 1]],
  ],
  p26: [
    [["Jadi", 60.00, 60.17], ["hari", 60.17, 60.41], ["ini,", 60.41, 60.81]],
  ],
  p27: [
    [["pilih", 61.24, 61.45], ["satu", 61.45, 61.94, 1]],
    [["kebiasaan", 61.94, 62.47], ["aja", 62.47, 62.81]],
  ],
  p28: [
    [["yang", 63.09, 63.26], ["mau", 63.26, 63.60], ["kamu", 63.60, 63.83], ["tinggalin", 63.83, 64.33, 1]],
    [["di", 64.33, 64.45], ["2026.", 64.45, 65.53, 1]],
  ],
  p29: [
    [["Nggak", 65.97, 66.10], ["usah", 66.10, 66.27]],
    [["semuanya.", 66.27, 66.81, 1]],
  ],
  p30: [
    [["Satu", 67.27, 67.79], ["dulu,", 67.79, 68.07]],
  ],
  p31: [
    [["tapi", 68.46, 68.67]],
    [["sungguh-", 68.67, 69.31], ["sungguh.", 69.31, 69.69]],
  ],
  p32: [
    [["Kalau", 70.31, 70.46], ["boleh", 70.46, 70.68], ["jujur,", 70.68, 71.18, 1]],
  ],
  p33: [
    [["kebiasaan", 71.59, 72.05], ["apa", 72.05, 72.39], ["yang", 72.39, 72.58]],
    [["paling", 72.58, 73.15], ["pengen", 73.15, 73.40], ["kamu", 73.40, 73.62]],
    [["lepas", 73.62, 73.93, 1]],
    [["sebelum", 73.93, 74.39], ["tahun", 74.39, 74.60], ["berganti?", 74.60, 75.11]],
  ],
  p34: [
    [["Tulis", 75.63, 75.85], ["di", 75.85, 75.92]],
    [["komentar.", 75.92, 76.46, 1]],
  ],
} satisfies Record<string, Frasa>;

/* ───────────────────── Beat animasi utama ───────────────────── */
/** Momen kunci visual. Komentar = kata yang sedang diucapkan narator. */
export const BEAT = {
  // Babak 1
  beku: 3.25, //           jeda setelah "2027": kertas resolusi melambat lalu tertahan
  nolPergi: 5.47, //       "satu": angka 0 menggelinding, tersisa 1
  satuJadiDetak: 6.82, //  "1" menyusut jadi garis pertama cincin 365 hari
  cincinMasuk: 7.08,
  duaHari: 7.66, //        "dua hari lagi"
  gantiTahun: 8.7, //      "berganti": 2026 jadi 2027
  jangan: 9.89, //         "jangan"
  sibukNulis: 10.44, //    "sibuk nulis"
  coret: 11.41, //         "baru": target dicoret

  // Babak 2
  tahunDaftar: [13.5, 13.91, 14.22, 15.0], // lembar 2023, 2024, 2025, 2026
  barisDaftar: [15.75, 15.93, 16.12, 16.4, 16.77], // "isinya selalu hal yang"
  ditambah: 17.32, //      "ditambah": daftar memanjang
  tumpukMulai: 18.2,
  produktif: 18.87,
  sehat: 20.27,
  tertata: 22.06,
  sepi: 22.85, //          jeda sebelum "tapi jarang": tumpukan runtuh, tersisa "+"
  jadiMinus: 24.6, //      "nanya": "+" kehilangan garis tegak jadi "-"
  hentikan: 27.51, //      "hentikan": semua gerak berhenti

  // Babak 3
  gapura: 28.8, //         "padahal": garis kosong terbuka menjadi gapura cahaya
  ayat: 29.85, //          "Al-Qur'an": ayat muncul dari kanan ke kiri
  muhasabah: 32.23,
  sorotAyat: { hendaklah: 33.46, setiapDiri: 33.74, memperhatikan: 34.94, apaYang: 35.74, hariEsok: 37.18 },
  ayatSelesai: 38.25,
  evaluasi: 38.69, //      jejak langkah di belakang menyala
  melangkah: 40.05, //     "baru melangkah lagi": berjalan masuk ke cahaya
  tembus: 41.35, //        cahaya memenuhi layar

  // Babak 4
  gelas: 41.22,
  tetes: [43.56, 44.0, 44.33, 44.62], // "nggak bisa diisi air baru": air baru tumpah
  hidup: 45.46, //         "sama kayak hidup": isi gelas terlihat
  niatBaik: [47.24, 48.0, 48.5], // cahaya "kebiasaan baik" mencoba masuk, terpental
  jam: 51.0, //            "waktumu": takaran 24 jam di dinding gelas
  menyelam: 51.72, //      "masih habis": garis air naik menenggelamkan kamera
  begadang: 52.64,
  bandingin: 54.33,
  menunda: 56.45,
  tunda: [56.62, 57.13, 57.6], // kartu lompat ke besok, lusa, nanti
  sekarang: 58.77,

  // Babak 5
  mundur: 59.55, //        garis air turun: kamera keluar dari air, lega
  pilih: [61.24, 61.36, 61.48], // penanda berpindah lalu berhenti di satu batu
  angkat: 62.95, //        "yang mau kamu": batu terangkat dari gelas
  taruh: 64.33, //         "di 2026"
  lempar: 64.78,
  titik: 65.38, //         akhir "2026": batu mendarat sebagai tanda titik
  geser: 65.54,//          kamera meninggalkan 2026
  jatuhBaik: 66.86, //     cahaya "kebiasaan baik" turun lagi, kali ini ada ruang
  terima: 67.2, //         "satu": permukaan air mekar memenuhi layar
  dulu: 67.79,
  sungguh: [68.67, 69.31],

  // Babak 6
  rebah: 69.85, //         riak rebah menjadi cakrawala fajar
  lepas: 73.62, //         "lepas": burung-burung dilepas
  tulis: 75.63,
  komentar: 75.92,
  bersih: 76.72, //        CTA turun, layar kosong untuk logo
};

/* ─────────────────────── Efek suara ─────────────────────── */
/** Efek tipis di bawah narator. `aktif: false` = voice-over saja. */
export const SFX = { aktif: true, volume: 1.2 };

/** Udara ruangan. Berhenti mendadak di "hentikan", lalu senyap total sampai ayat selesai. */
export const AMBIEN = [
  { berkas: "ambien-malam.mp3", mulai: 0, selesai: 27.55, volume: 0.1, masuk: 0.3, keluar: 0.08 },
  { berkas: "ambien-pagi.mp3", mulai: 41.2, selesai: 52.4, volume: 0.05, masuk: 0.8, keluar: 0.5 },
  { berkas: "ambien-malam.mp3", mulai: 52.2, selesai: 59.7, volume: 0.1, masuk: 0.3, keluar: 0.2 },
  { berkas: "ambien-pagi.mp3", mulai: 59.6, selesai: DURASI_DETIK, volume: 0.07, masuk: 0.5, keluar: 1.6 },
];

const B = BEAT;
/** [detik, berkas di public/sfx, volume] */
export const CUE: [detik: number, berkas: string, volume: number][] = [
  // Babak 1
  [0, "dentum", 0.24],
  [B.beku, "dentum", 0.16],
  [B.nolPergi - 0.12, "geser", 0.1],
  ...[7.16, 7.66, 8.16, 8.7, 9.2].map((d, i): [number, string, number] => [d, i % 2 ? "tik" : "tok", i === 3 ? 0.16 : 0.11]),
  [B.jangan - 0.03, "dentum", 0.32],
  [B.sibukNulis, "pensil", 0.07],
  [B.coret - 0.03, "coret", 0.12],
  // Babak 2
  [12.43, "tetes-besar", 0.1],
  ...B.tahunDaftar.map((d): [number, string, number] => [d - 0.18, "geser", 0.07]),
  ...[18.42, 18.62, 19.3, 19.62, 20.66, 20.98, 22.36, 22.58].map((d): [number, string, number] => [d, "balok-1", 0.07]),
  ...[B.produktif, B.sehat, B.tertata].map((d): [number, string, number] => [d, "balok-3", 0.18]),
  [B.sepi, "runtuh", 0.2],
  [B.jadiMinus, "batu", 0.08],
  [B.hentikan, "dentum", 0.24],
  // Babak 3: hening selama ayat dibacakan
  [B.tembus - 1.3, "cahaya", 0.15],
  // Babak 4
  ...B.tetes.map((d): [number, string, number] => [d, "percik", 0.13]),
  [B.niatBaik[0] + 0.2, "tetes-3", 0.09],
  [B.niatBaik[1] + 0.12, "tetes-3", 0.07],
  [B.niatBaik[2] + 0.2, "tetes-3", 0.05],
  [B.menyelam - 0.06, "tenggelam", 0.26],
  ...Array.from({ length: 9 }, (_, i): [number, string, number] => [B.begadang + 0.12 + i * 0.14, i % 2 ? "tok" : "tik", 0.05]),
  [B.bandingin - 0.4, "geser", 0.12],
  [B.menunda - 0.4, "geser", 0.12],
  ...B.tunda.map((d): [number, string, number] => [d + 0.28, "balok-1", 0.1]),
  [B.sekarang, "tetes-2", 0.09],
  [B.mundur - 0.05, "muncul", 0.24],
  // Babak 5
  ...B.pilih.map((d, i): [number, string, number] => [d, "batu", i === 2 ? 0.13 : 0.08]),
  [B.angkat + 0.45, "percik", 0.14],
  [B.angkat + 0.85, "tetes-1", 0.04],
  [B.angkat + 1.2, "tetes-3", 0.035],
  [B.lempar, "geser-lembut", 0.09],
  [B.titik, "batu-jatuh", 0.26],
  [B.geser - 0.04, "geser", 0.08],
  [B.terima, "tetes-besar", 0.32],
  [B.dulu, "tetes-2", 0.07],
  [B.sungguh[0], "tetes-1", 0.07],
  [B.sungguh[1], "tetes-3", 0.06],
  [B.rebah - 0.6, "cahaya", 0.07],
  // Babak 6 dan outro
  [B.lepas, "sayap", 0.14],
  [B.tulis, "balok-1", 0.08],
  [B.komentar, "ketik", 0.1],
  [B.bersih - 0.1, "geser-lembut", 0.07],
  [WATERMARK.morphSelesai - 0.1, "tetes-besar", 0.14],
];

/* ────────────────────── Suasana latar ────────────────────── */
/** Warna gradasi dan sumber cahaya; nilai di antaranya diinterpolasi. lx/ly/lr relatif ke layar. */
export type Suasana = {
  t: number;
  atas: string;
  bawah: string;
  cahaya: string;
  lx: number;
  ly: number;
  lr: number;
  la: number;
  pola: number;
};

export const SUASANA: Suasana[] = [
  { t: 0, atas: "#0D211C", bawah: "#040908", cahaya: "#2F8069", lx: 0.16, ly: 0.2, lr: 0.95, la: 0.5, pola: 0.07 },
  { t: 5.3, atas: "#0C1D19", bawah: "#040807", cahaya: "#2F8069", lx: 0.25, ly: 0.3, lr: 0.9, la: 0.42, pola: 0.06 },
  { t: 5.9, atas: "#0B1714", bawah: "#040807", cahaya: "#B98F45", lx: 0.24, ly: 0.42, lr: 0.75, la: 0.36, pola: 0.05 },
  { t: 7.6, atas: "#0A1613", bawah: "#040807", cahaya: "#2B6F5C", lx: 0.48, ly: 0.41, lr: 0.8, la: 0.46, pola: 0.09 },
  { t: 9.6, atas: "#0A1512", bawah: "#040807", cahaya: "#2B6F5C", lx: 0.3, ly: 0.25, lr: 0.8, la: 0.34, pola: 0.05 },
  { t: 12.3, atas: "#07100E", bawah: "#030606", cahaya: "#3F7F6D", lx: 0.48, ly: 0.46, lr: 0.6, la: 0.34, pola: 0.02 },
  { t: 14.2, atas: "#0E241E", bawah: "#050C0A", cahaya: "#2F8069", lx: 0.5, ly: 0.36, lr: 0.95, la: 0.46, pola: 0.07 },
  { t: 22.6, atas: "#12302A", bawah: "#07110E", cahaya: "#3C957C", lx: 0.5, ly: 0.3, lr: 1, la: 0.5, pola: 0.08 },
  { t: 23.7, atas: "#070F0D", bawah: "#030606", cahaya: "#1F5143", lx: 0.48, ly: 0.42, lr: 0.6, la: 0.3, pola: 0.02 },
  { t: 28.2, atas: "#060D0B", bawah: "#030505", cahaya: "#6A5527", lx: 0.45, ly: 0.54, lr: 0.55, la: 0.3, pola: 0.0 },
  { t: 30.0, atas: "#0B1C18", bawah: "#060D0B", cahaya: "#C39A4C", lx: 0.477, ly: 0.42, lr: 0.95, la: 0.4, pola: 0.08 },
  { t: 38.4, atas: "#0F2620", bawah: "#08120F", cahaya: "#D9B163", lx: 0.477, ly: 0.42, lr: 1.05, la: 0.46, pola: 0.1 },
  { t: 40.55, atas: "#0F2620", bawah: "#08120F", cahaya: "#D9B163", lx: 0.477, ly: 0.42, lr: 1.1, la: 0.5, pola: 0.08 },
  { t: 41.2, atas: "#F6EDDB", bawah: "#F3E8D2", cahaya: "#FFFFFF", lx: 0.477, ly: 0.42, lr: 1, la: 0.8, pola: 0.0 },
  { t: 42.4, atas: "#B4C5B9", bawah: "#DDD3BD", cahaya: "#FBF3DF", lx: 0.477, ly: 0.34, lr: 0.85, la: 0.85, pola: 0.12 },
  { t: 51.2, atas: "#A9BCB0", bawah: "#D5C9B0", cahaya: "#F4EAD2", lx: 0.477, ly: 0.36, lr: 0.8, la: 0.8, pola: 0.12 },
  { t: 52.4, atas: "#A9BCB0", bawah: "#D5C9B0", cahaya: "#F4EAD2", lx: 0.477, ly: 0.36, lr: 0.8, la: 0.8, pola: 0.12 },
  { t: 52.6, atas: "#0A2324", bawah: "#041012", cahaya: "#1C5A5C", lx: 0.5, ly: 0.3, lr: 0.9, la: 0.5, pola: 0.0 },
  { t: 59.3, atas: "#0A2324", bawah: "#041012", cahaya: "#1C5A5C", lx: 0.5, ly: 0.3, lr: 0.9, la: 0.5, pola: 0.0 },
  { t: 59.5, atas: "#AFC1B5", bawah: "#DACFB8", cahaya: "#F7EEDA", lx: 0.477, ly: 0.36, lr: 0.85, la: 0.85, pola: 0.1 },
  { t: 63.6, atas: "#B9C8BB", bawah: "#DFD3BA", cahaya: "#FBF2DD", lx: 0.55, ly: 0.36, lr: 0.9, la: 0.9, pola: 0.1 },
  { t: 66.0, atas: "#FAF3E5", bawah: "#F1E2C6", cahaya: "#FFE7B4", lx: 0.72, ly: 0.2, lr: 1.05, la: 0.95, pola: 0.12 },
  { t: 70.0, atas: "#FBF5E9", bawah: "#F3E6CD", cahaya: "#FFE9BC", lx: 0.6, ly: 0.2, lr: 1.05, la: 0.9, pola: 0.1 },
  { t: 76.6, atas: "#FBF6EB", bawah: "#F5EAD5", cahaya: "#FFF1D2", lx: 0.5, ly: 0.4, lr: 1, la: 0.9, pola: 0.1 },
  { t: 81.0, atas: "#FBF6EC", bawah: "#F6ECD9", cahaya: "#FFF6E2", lx: 0.5, ly: 0.46, lr: 0.95, la: 1, pola: 0.12 },
];

/**
 * 0 = latar gelap (teks krem, logo putih), 1 = latar terang (teks hijau tua, logo hitam).
 * Bergantinya dalam satu frame, tepat saat cahaya atau garis air melewati watermark, supaya logo tidak pernah samar.
 */
export const TERANG: [detik: number, nilai: number][] = [
  [0, 0],
  [40.7, 0],
  [40.73, 1],
  [52.44, 1],
  [52.46, 0],
  [59.64, 0],
  [59.66, 1],
];

/** Kecepatan debu cahaya. Berhenti total di kata "hentikan". */
export const LAJU_DEBU: [detik: number, laju: number][] = [
  [0, 1.6],
  [3.4, 1.6],
  [3.8, 0.35],
  [12, 0.6],
  [27.4, 0.6],
  [27.6, 0],
  [28.7, 0],
  [30, 0.8],
  [66, 1],
  [73.6, 1],
  [74, 2.2],
  [77, 0.7],
];
