/**
 * SATU-SATUNYA tempat mengatur waktu di video ini.
 *
 * - PHRASES : waktu tiap kata (detik) hasil forced alignment dari public/voice-over.mp3
 * - NUDGE   : geser satu frasa (detik) tanpa menyentuh tabel. Contoh: { hookSore: -0.05 }
 * - SCENES  : awal & akhir tiap babak
 * - CUES    : ketukan visual yang menempel ke kata
 *
 * Semua scene membaca dari sini, jadi mengubah angka di file ini langsung
 * menggeser teks DAN animasinya.
 */

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Safe zone TikTok/Reels (px). Kolom teks memakai margin simetris 130 px agar tetap di tengah layar. */
export const SAFE = {top: 180, right: 130, bottom: 340, left: 80};

export const VOICE = {
  src: 'voice-over.mp3',
  /** Durasi asli menurut ffprobe. Audio dipasang utuh, playbackRate = 1. */
  seconds: 73.795875,
  /** Rekaman aslinya pelan (-29,5 LUFS). Ini kenaikan volume linear murni, tanpa kompresi (puncak jadi ±-1 dBFS). 0 = volume asli. */
  gainDb: 12,
};

/** Efek suara tipis non-musik, menempel ke CUES. `on: false` = hanya voice-over; `gainDb` menaikkan/menurunkan semuanya. */
export const SFX = {on: true, gainDb: 0};

/** Lama bumper logo setelah audio habis (detik). */
export const OUTRO_SECONDS = 4;

type Word = readonly [teks: string, mulai: number, selesai: number];

export const PHRASES = {
  // ── Babak 1 · Hook ──
  hookTanya: [['Pernah', 0.10, 0.35], ['nggak', 0.35, 0.61], ['sih,', 0.61, 0.86]],
  hookNiat: [
    ['niatnya', 1.32, 1.73], ['Sabtu', 1.73, 2.07], ['ini', 2.07, 2.31], ['cuma', 2.31, 2.53],
    ['mau', 2.53, 2.73], ['rebahan', 2.73, 3.09], ['5', 3.09, 3.31], ['menit,', 3.31, 3.65],
  ],
  hookSore: [
    ['eh', 4.15, 4.47], ['tahu-tahu', 4.47, 5.00], ['udah', 5.00, 5.20], ['sore', 5.20, 5.50],
    ['aja.', 5.50, 5.88],
  ],
  // ── Babak 2 · Scrolling ──
  scrollJempol: [
    ['Dari', 6.55, 6.78], ['pagi', 6.78, 7.24], ['jempol', 7.24, 7.70], ['nggak', 7.70, 7.88],
    ['berhenti', 7.88, 8.18], ['scroll.', 8.18, 8.53],
  ],
  scrollBadan: [['Badan', 9.14, 9.50], ['bukannya', 9.50, 9.80], ['makin', 9.80, 10.06], ['seger,', 10.06, 10.56]],
  scrollPikiran: [
    ['pikiran', 10.91, 11.29], ['malah', 11.29, 11.52], ['tambah', 11.52, 11.80], ['penuh,', 11.80, 12.16],
  ],
  scrollLibur: [
    ['dan', 12.72, 12.89], ['rasanya', 12.89, 13.69], ['hari', 13.69, 13.93], ['libur', 13.93, 14.23],
    ['lewat', 14.23, 14.51], ['gitu', 14.51, 14.83], ['aja', 14.83, 15.09], ['tanpa', 15.09, 15.35],
    ['sisa.', 15.35, 15.70],
  ],
  // ── Babak 3 · Hadis ──
  hadisPadahal: [['Padahal,', 16.28, 16.95]],
  hadisWeekend: [
    ['jauh', 17.21, 17.63], ['sebelum', 17.63, 17.97], ['ada', 17.97, 18.16], ['istilah', 18.16, 18.55],
    ['weekend,', 18.55, 19.09],
  ],
  hadisRasulullah: [
    ['Rasulullah', 19.56, 20.05], ['pernah', 20.05, 20.33], ['ngingetin', 20.33, 20.75], ['satu', 20.75, 21.09],
    ['hal', 21.09, 21.34], ['yang', 21.34, 21.58], ['kena', 21.58, 22.02], ['banget', 22.02, 22.28],
    ['sama', 22.28, 22.50], ['kebiasaan', 22.50, 23.00], ['kita.', 23.00, 23.29],
  ],
  hadisBeliau: [['Beliau', 24.03, 24.30], ['bilang,', 24.30, 24.72]],
  hadisDuaNikmat: [
    ['ada', 25.27, 25.50], ['dua', 25.50, 25.80], ['nikmat', 25.80, 26.22], ['yang', 26.22, 26.44],
    ['sering', 26.44, 26.76], ['bikin', 26.76, 27.00], ['manusia', 27.00, 27.40], ['tertipu', 27.40, 27.98],
    ['dan', 27.98, 28.20], ['rugi.', 28.20, 28.49],
  ],
  hadisKesehatan: [['Kesehatan,', 29.13, 29.87]],
  hadisWaktuLuang: [['dan', 30.43, 30.61], ['waktu', 30.61, 30.89], ['luang.', 30.89, 31.15]],
  // ── Babak 4 · Kontras ──
  kontrasCoba: [['Coba', 31.91, 32.12], ['rasain', 32.12, 32.51], ['deh.', 32.51, 32.63]],
  kontrasSenin: [
    ['Pas', 33.28, 33.41], ['lagi', 33.41, 33.65], ['padat-padatnya', 33.65, 34.33], ['Senin', 34.33, 34.69],
    ['sampai', 34.69, 35.01], ['Jumat,', 35.01, 35.43],
  ],
  kontrasNgeluh: [
    ['kita', 35.72, 35.95], ['ngeluh', 35.95, 36.37], ['pengen', 36.37, 36.65], ['libur.', 36.65, 36.99],
  ],
  kontrasDrop: [
    ['Pas', 37.68, 37.82], ['badan', 37.82, 38.16], ['drop', 38.16, 38.42], ['dan', 38.42, 38.62],
    ['sakit,', 38.62, 39.04],
  ],
  kontrasKangen: [
    ['kita', 39.35, 39.58], ['kangen', 39.58, 39.96], ['bisa', 39.96, 40.14], ['beraktivitas.', 40.14, 40.78],
  ],
  kontrasSabtu: [
    ['Tapi', 41.58, 41.78], ['giliran', 41.78, 42.22], ['sehat', 42.22, 42.68], ['dan', 42.68, 42.88],
    ['luang', 42.88, 43.20], ['dikasih', 43.20, 43.60], ['barengan', 43.60, 44.08], ['di', 44.08, 44.16],
    ['hari', 44.16, 44.38], ['Sabtu,', 44.38, 44.90],
  ],
  kontrasNguras: [
    ['kita', 45.43, 45.63], ['malah', 45.63, 45.88], ['sering', 45.88, 46.11], ['ngehabisinnya', 46.11, 46.81],
    ['buat', 46.81, 47.05], ['hal', 47.05, 47.25], ['yang', 47.25, 47.41], ['diem-diem', 47.41, 47.95],
    ['nguras', 47.95, 48.25], ['tenaga.', 48.25, 48.76],
  ],
  // ── Babak 5 · Resolusi ──
  resolusi2026: [
    ['Mumpung', 49.30, 49.59], ['ini', 49.59, 49.79], ['juga', 49.79, 50.05], ['Sabtu', 50.05, 50.33],
    ['terakhir', 50.33, 50.75], ['di', 50.75, 50.89], ['tahun', 50.89, 51.15], ['2026,', 51.15, 52.26],
  ],
  resolusiProduktif: [
    ['nggak', 52.69, 52.86], ['harus', 52.86, 53.22], ['kok', 53.22, 53.38], ['memaksa', 53.38, 53.76],
    ['diri', 53.76, 54.00], ['jadi', 54.00, 54.20], ['super', 54.20, 54.44], ['produktif.', 54.44, 54.94],
  ],
  resolusiBerhenti: [['Cukup', 55.65, 55.92], ['berhenti', 55.92, 56.26], ['sebentar,', 56.26, 56.79]],
  resolusiIstirahat: [
    ['dan', 57.08, 57.26], ['istirahat', 57.26, 57.87], ['dengan', 57.87, 58.14], ['sadar.', 58.14, 58.50],
  ],
  aksiHp: [['Taruh', 59.24, 59.49], ['HP-nya,', 59.49, 60.02]],
  aksiNafas: [['hirup', 60.61, 60.93], ['nafas', 60.93, 61.27], ['dalam,', 61.27, 61.75]],
  aksiNgobrol: [['ngobrol', 62.24, 62.61], ['sama', 62.61, 62.85], ['orang', 62.85, 63.09], ['rumah,', 63.09, 63.45]],
  aksiDuduk: [['atau', 63.86, 64.05], ['sekedar', 64.05, 64.43], ['duduk', 64.43, 64.69], ['tenang', 64.69, 65.07]],
  aksiSyukur: [['dan', 65.07, 65.19], ['mengucap', 65.19, 65.59], ['syukur.', 65.59, 65.95]],
  // ── Babak 6 · Penutup ──
  tutupSelamat: [
    ['Selamat', 66.56, 66.86], ['menikmati', 66.86, 67.28], ['hari', 67.28, 67.46], ['Sabtu', 67.46, 67.82],
    ['ya.', 67.82, 68.01],
  ],
  tutupNgomong: [['Ngomong-ngomong,', 68.58, 69.27]],
  tutupTimA: [['kamu', 69.55, 69.78], ['tim', 69.78, 69.99], ['istirahat', 69.99, 70.42], ['beneran', 70.42, 70.97]],
  tutupTimB: [['atau', 71.07, 71.32], ['masih', 71.32, 71.56], ['kejebak', 71.56, 71.94], ['scroll?', 71.94, 72.34]],
  tutupKomentar: [['Tulis', 72.83, 73.04], ['di', 73.04, 73.12], ['komentar.', 73.12, 73.56]],
} as const satisfies Record<string, readonly Word[]>;

export type PhraseId = keyof typeof PHRASES;

/** Geser frasa tertentu (detik; minus = lebih cepat). */
export const NUDGE: Partial<Record<PhraseId, number>> = {};

export type TimedWord = {text: string; start: number; end: number};

export const wordsOf = (id: PhraseId): TimedWord[] => {
  const n = NUDGE[id] ?? 0;
  return (PHRASES[id] as readonly Word[]).map(([text, s, e]) => ({text, start: s + n, end: e + n}));
};

/** Detik mulai kata ke-i pada sebuah frasa. */
export const at = (id: PhraseId, i = 0): number => wordsOf(id)[i].start;

/** Detik selesai sebuah frasa. */
export const endOf = (id: PhraseId): number => wordsOf(id)[wordsOf(id).length - 1].end;

/**
 * Ketukan visual. Yang bukan kata (sub-ketukan di dalam kata, jeda, transisi)
 * ditulis sebagai offset dari kata terdekat supaya ikut bergeser.
 */
export const CUES = {
  // Babak 1
  timerMuncul: at('hookNiat', 6),
  timelapseMulai: at('hookSore', 0),
  timelapseSelesai: at('hookSore', 4),
  masukLayar: endOf('hookSore') + 0.02,

  // Babak 2: jempol menggeser tepat pada kata-kata ini
  swipes: [at('scrollJempol', 1), at('scrollJempol', 2), at('scrollJempol', 3) + 0.04, at('scrollJempol', 5)],
  mundurKeBadan: at('scrollBadan') - 0.42,
  energiTurun: [at('scrollBadan', 1), endOf('scrollBadan')] as const,
  kepalaPenuh: [at('scrollPikiran', 0), endOf('scrollPikiran')] as const,
  kalenderMuncul: at('scrollLibur') - 0.36,
  kalenderLuruh: [at('scrollLibur', 2), endOf('scrollLibur') - 0.05] as const,

  // Babak 3
  percik: at('hadisPadahal') - 0.3,
  langitMundur: [at('hadisWeekend'), endOf('hadisWeekend') + 0.35] as const,
  rasulullah: at('hadisRasulullah'),
  kenaBanget: at('hadisRasulullah', 6),
  bukaPanel: [at('hadisBeliau') + 0.28, at('hadisDuaNikmat') - 0.02] as const,
  arab: {
    baris1: at('hadisDuaNikmat', 1),
    baris2: at('hadisDuaNikmat', 4),
    kesehatan: at('hadisKesehatan'),
    waktuLuang: at('hadisWaktuLuang', 1),
  },
  hadisUtuh: endOf('hadisWaktuLuang') + 0.12,
  tutupPanel: [at('kontrasCoba') + 0.5, at('kontrasSenin') - 0.12] as const,

  // Babak 4: (1) Senin–Jumat, (2) sakit, (3) Sabtu bersinar lalu terkuras
  /** dinding tugas mengapit di dua ketukan "padat-padat(nya)" */
  himpit: [at('kontrasSenin', 2), at('kontrasSenin', 2) + 0.3],
  /** Senin jatuh di "Senin", Selasa–Kamis di "sampai", Jumat di "Jumat" */
  balok: [
    at('kontrasSenin', 3),
    at('kontrasSenin', 4),
    at('kontrasSenin', 4) + 0.11,
    at('kontrasSenin', 4) + 0.22,
    at('kontrasSenin', 5),
  ],
  ngeluh: at('kontrasNgeluh', 1),
  drop: at('kontrasDrop', 2),
  kangen: at('kontrasKangen', 1),
  duaCahaya: [at('kontrasSabtu', 2), at('kontrasSabtu', 4)] as const,
  menyatu: at('kontrasSabtu', 6),
  sabtu: at('kontrasSabtu', 9),
  terkuras: [at('kontrasNguras', 1), endOf('kontrasNguras')] as const,

  // Babak 5
  cincin: [at('resolusi2026') + 0.04, at('resolusi2026', 4) - 0.03] as const,
  sabtuTerakhir: at('resolusi2026', 4),
  /** sub-ketukan "dua ribu / dua puluh / enam" */
  digit2026: [at('resolusi2026', 7), at('resolusi2026', 7) + 0.36, at('resolusi2026', 7) + 0.75],
  tugasDatang: at('resolusiProduktif', 0),
  tugasLepas: at('resolusiProduktif', 6),
  pause: at('resolusiBerhenti', 1),
  jendelaTerbuka: [at('resolusiIstirahat', 1), endOf('resolusiIstirahat') + 0.3] as const,
  taruhHp: at('aksiHp', 1) + 0.2,
  tarikNafas: [at('aksiNafas'), endOf('aksiNafas')] as const,
  ngobrol: at('aksiNgobrol'),
  duduk: at('aksiDuduk', 1),
  syukur: at('aksiSyukur', 1),

  // Babak 6
  ruangTerang: at('tutupSelamat') - 0.35,
  polling: at('tutupNgomong') - 0.05,
  pilihanA: at('tutupTimA', 1),
  pilihanB: at('tutupTimB', 1),
  komentar: at('tutupKomentar'),
  logo: VOICE.seconds + 0.24,
} as const;

/**
 * Watermark logo ZARS: tampil terus sejak kalimat kedua (detik pertama sengaja tanpa logo),
 * diredupkan selama panel hadis, lalu bergerak membesar menjadi logo outro.
 */
export const WATERMARK = {
  show: true,
  /** Posisi atas & tinggi logo (px), selalu di tengah layar dan di dalam safe zone. */
  y: 184,
  height: 48,
  opacity: 0.62,
  from: at('hookNiat') - 0.05,
  hadis: {opacity: 0.34, from: at('hadisBeliau') + 0.3, to: at('kontrasSenin') - 0.2},
  /** Latar mulai terang di sini, jadi versi putih berganti ke versi warna. */
  toColor: at('resolusiIstirahat', 1),
} as const;

/** Batas atas judul, tepat di bawah watermark. */
export const TEXT_TOP = 252;

/** Batas babak. Beberapa detik saling tumpang tindih karena transisinya menyatu. */
export const SCENES = {
  hook: {label: 'Babak 1 · Hook', from: 0, to: at('scrollJempol') + 0.02},
  scroll: {label: 'Babak 2 · Scrolling', from: at('scrollJempol') - 0.14, to: at('hadisPadahal') - 0.12},
  hadis: {label: 'Babak 3 · Hadis', from: at('hadisPadahal') - 0.42, to: at('kontrasSenin') + 0.05},
  kontras: {label: 'Babak 4 · Kontras', from: at('kontrasSenin') - 0.4, to: at('resolusi2026') - 0.02},
  resolusi: {label: 'Babak 5 · Resolusi', from: at('resolusi2026') - 0.3, to: at('tutupSelamat') + 0.1},
  penutup: {label: 'Babak 6 · Penutup', from: at('tutupSelamat') - 0.4, to: VOICE.seconds + 0.55},
  outro: {label: 'Outro · ZARS', from: VOICE.seconds - 0.05, to: VOICE.seconds + OUTRO_SECONDS},
} as const;

export type SceneId = keyof typeof SCENES;

export const TOTAL_SECONDS = VOICE.seconds + OUTRO_SECONDS;
export const DURATION_IN_FRAMES = Math.round(TOTAL_SECONDS * FPS);
