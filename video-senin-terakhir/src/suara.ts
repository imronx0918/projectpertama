import {CUE, UCAP} from './timeline';

/** Jarak (dtk) dari awal berkas ke puncak bunyinya, supaya yang jatuh di beat adalah puncaknya. */
export const PUNCAK = {
  dentum: 0.01, ketuk: 0, tik: 0, letup: 0.01, padam: 0, langkah: 0.01, whoosh: 0.48, ngebut: 0,
  hembus: 0.3, mekar: 0.94, kilau: 0.04, kertas: 0.06, halaman: 0.55, gores: 0, centang: 0, kepak: 0.06,
} as const;
export type NamaSfx = keyof typeof PUNCAK;

/** Kekerasan ambience udara (dB). */
export const UDARA_DB = -21;

const kata = (k: readonly (readonly [string, number, ...unknown[]])[], i: number) => k[i][1];

/** Semua efek suara: [berkas, detik saat puncaknya jatuh, dB]. Terikat ke CUE, jadi ikut bergeser bersama beat. */
export const EFEK: readonly (readonly [NamaSfx, number, number])[] = [
  // Babak 1 — kotak minggu padam, ngebut, rem, hening, "Niat."
  ['padam', 0, -21],
  ['ketuk', CUE.tanggalMuncul, -20],
  ['ngebut', CUE.gasPol, -19],
  ['ketuk', CUE.rem + 0.04, -15],
  ['ketuk', kata(UCAP.satuHal, 5) + 0.27, -22],
  ['dentum', CUE.titikMendarat, -10],
  ['mekar', CUE.titikMendarat + 0.35, -20],
  // Babak 2 — kepala ramai, tumpukan, lelah
  ['letup', kata(UCAP.jujur, 0) - 0.07, -25],
  ['letup', CUE.notif - 0.28, -25], ['letup', CUE.notif - 0.06, -26], ['letup', CUE.notif + 0.16, -27],
  ['kertas', CUE.tumpuk, -23], ['kertas', CUE.tumpuk + 0.42, -23],
  ['ketuk', CUE.tumpuk + 0.02, -21], ['ketuk', CUE.tumpuk + 0.24, -21], ['ketuk', CUE.tumpuk + 0.62, -20], ['ketuk', CUE.tumpuk + 0.92, -19],
  ['whoosh', CUE.cincin + 0.2, -23],
  ['whoosh', CUE.lintasan + 0.25, -22],
  ['hembus', kata(UCAP.capek, 3) + 0.35, -21],
  // Babak 3 — benang menegang, tiga gerbang, halaman hadis
  ['mekar', CUE.benangKencang + 0.55, -20],
  ['kilau', kata(UCAP.istimewa, 3), -24],
  ['whoosh', CUE.gerbang1 + 0.35, -22],
  ['kilau', kata(UCAP.dilahirkan, 5), -26],
  ['whoosh', CUE.gerbang2 + 0.25, -24],
  ['kertas', kata(UCAP.wahyu, 1), -24],
  ['whoosh', CUE.gerbang3 + 0.15, -23],
  ['kertas', kata(UCAP.amal, 4), -26],
  ['whoosh', kata(UCAP.amal, 7) + 0.3, -25],
  ['mekar', CUE.keluarGerbang + 0.4, -24],
  ['kertas', CUE.halamanDatang + 0.25, -24],
  ['halaman', CUE.halamanPenuh, -17],
  ['gores', CUE.arab[0], -30], ['gores', CUE.arab[1], -30], ['gores', CUE.arab[2], -30],
  ['ketuk', CUE.titikNun + 0.02, -18],
  ['kilau', CUE.titikNun + 0.04, -25],
  // Babak 4 — berat, lalu bernilai
  ['whoosh', CUE.redup + 0.3, -24],
  ['ketuk', CUE.pilar + 0.12, -27], ['ketuk', CUE.pilar + 0.29, -27], ['ketuk', CUE.pilar + 0.46, -27],
  ['letup', CUE.kejar - 0.08, -26],
  ['ketuk', CUE.kartuMendarat, -17],
  ['dentum', kata(UCAP.berat, 4) + 0.1, -14],
  ['ketuk', CUE.titikMasuk, -18],
  ['mekar', CUE.fajar - 0.15, -21],
  ['ketuk', CUE.bandul[0] + 0.17, -21], ['ketuk', CUE.bandul[1] + 0.17, -21], ['ketuk', CUE.bandul[2] + 0.17, -21],
  ['kilau', CUE.mekar, -23],
  ['mekar', CUE.mekar + 0.1, -26],
  // Babak 5 — tiga langkah tenang
  ['kertas', kata(UCAP.panik, 0) - 0.17, -24], ['kertas', kata(UCAP.panik, 0) + 0.01, -25], ['kertas', kata(UCAP.panik, 0) + 0.23, -25],
  ['whoosh', CUE.tegakLurus - 0.05, -23],
  ['ketuk', kata(UCAP.luruskan, 1), -20],
  ['kertas', CUE.kartuMaju + 0.05, -22],
  ['centang', CUE.centang, -19],
  ['kepak', CUE.terbang + 0.3, -22], ['kepak', CUE.terbang + 0.62, -24], ['kepak', CUE.terbang + 0.98, -26],
  ...CUE.tapak.map((t) => ['langkah', t, -17] as const),
  ['langkah', CUE.tapak[3] + 0.33, -19],
  // Babak 6 — terbit, komentar, outro
  ['mekar', CUE.terbit + 0.9, -21],
  ['kilau', CUE.ringan, -25],
  ['letup', CUE.kolomKomentar, -22],
  ['tik', CUE.ketik + 0.12, -20],
  ['letup', CUE.kirim - 0.04, -20],
  ['tik', CUE.kirim + 0.36, -19],
  ['whoosh', CUE.outro + 0.48, -20],
  ['dentum', CUE.outro + 1.08, -17],
  ['kilau', CUE.outro + 1.1, -25],
];
