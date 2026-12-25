import { Easing, interpolateColors } from 'remotion';

/** Pustaka gerak kecil: semua fungsi murni terhadap waktu (detik), jadi aman dirender paralel. */
export const jepit = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export type Ease = (x: number) => number;
export const E = {
  lin: ((x) => x) as Ease,
  inOut: Easing.bezier(0.65, 0, 0.2, 1) as Ease,
  lembut: Easing.bezier(0.42, 0, 0.22, 1) as Ease,
  out: Easing.bezier(0.16, 1, 0.3, 1) as Ease,
  in: Easing.bezier(0.6, 0, 0.9, 0.4) as Ease,
  jatuh: ((x) => x * x) as Ease,
};

/** Progres 0..1 di antara detik a dan b. */
export const prog = (t: number, a: number, b: number, e: Ease = E.inOut) =>
  b <= a ? (t >= b ? 1 : 0) : e(jepit((t - a) / (b - a)));

/** Naik di a..b lalu turun di c..d. */
export const jendela = (t: number, a: number, b: number, c: number, d: number, e1: Ease = E.out, e2: Ease = E.in) =>
  prog(t, a, b, e1) * (1 - prog(t, c, d, e2));

/** Respons pegas 0 -> 1. f = frekuensi (Hz), z = redaman (0..1). */
export const pegas = (dt: number, f = 2.4, z = 0.42) => {
  if (dt <= 0) return 0;
  const wn = 2 * Math.PI * f;
  if (z >= 1) return 1 - Math.exp(-wn * dt) * (1 + wn * dt);
  const wd = wn * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * wn * dt) * (Math.cos(wd * dt) + ((z * wn) / wd) * Math.sin(wd * dt));
};

/** Getaran teredam 0 -> ayun -> 0. */
export const getar = (dt: number, f = 2, z = 0.14) =>
  dt <= 0 ? 0 : Math.exp(-z * 2 * Math.PI * f * dt) * Math.sin(2 * Math.PI * f * dt);

/** Titik kunci angka: [[t, nilai], ...]. */
export const kunci = (t: number, ks: [number, number][], e: Ease = E.inOut) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    if (t < ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], prog(t, ks[i - 1][0], ks[i][0], e));
  }
  return ks[ks.length - 1][1];
};

export const campur = (a: string, b: string, p: number) => interpolateColors(jepit(p), [0, 1], [a, b]);

/** Acak deterministik 0..1. */
export const acak = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};
export const acakAntara = (n: number, a: number, b: number) => a + acak(n) * (b - a);

/**
 * Letak sub-piksel. Chrome membulatkan `left`/`top` ke piksel utuh sehingga gerak pelan jadi bertangga; `transform` tidak.
 * Pakai ini untuk semua benda yang bergerak: <div style={{ ...letak(x, y, 'rotate(3deg)'), width, height }} />
 */
export const letak = (x: number, y: number, lanjut = '') => ({ position: 'absolute', left: 0, top: 0, transform: `translate(${x.toFixed(3)}px, ${y.toFixed(3)}px) ${lanjut}`.trim() }) as const;
/**
 * Miring tak kasatmata (0,5 px dari ujung ke ujung baris). Kalau teks nyaris datar (di bawah ±0,028°), Chrome membulatkan
 * letak tiap huruf ke piksel utuh dan teks yang bergerak pelan jadi bergetar; di atas itu hurufnya sub-piksel.
 */
export const HALUS = 'rotate(0.035deg)';
