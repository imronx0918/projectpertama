import {Easing, interpolate} from 'remotion';

export const kurva = {
  keluar: Easing.bezier(0.16, 1, 0.3, 1),
  masuk: Easing.bezier(0.7, 0, 0.84, 0),
  halus: Easing.bezier(0.65, 0, 0.35, 1),
  lembut: Easing.bezier(0.37, 0, 0.22, 1),
  linear: (x: number) => x,
};

export const jepit = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const campur = (a: number, b: number, p: number) => a + (b - a) * p;

/** Nilai bergerak dari `dari` ke `ke` antara detik a..b (dijepit di luar rentang). */
export const gerak = (
  t: number,
  a: number,
  b: number,
  dari = 0,
  ke = 1,
  easing: (x: number) => number = kurva.keluar,
) =>
  interpolate(t, [a, b], [dari, ke], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** Muncul di a (selama d1), hilang di b (selama d2). */
export const jendela = (t: number, a: number, b: number, d1 = 0.3, d2 = 0.3) =>
  Math.min(gerak(t, a, a + d1), 1 - gerak(t, b - d2, b, 0, 1, kurva.halus));

/** Pegas teredam analitik: 0 -> 1 sejak detik `sejak`. */
export const pegas = (t: number, sejak: number, kaku = 170, redam = 17) => {
  const x = t - sejak;
  if (x <= 0) return 0;
  const w = Math.sqrt(kaku);
  const z = redam / (2 * w);
  if (z >= 1) return 1 - Math.exp(-w * x) * (1 + w * x);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x));
};

/** Getaran teredam: 0 di awal, berosilasi, lalu diam. */
export const getar = (t: number, sejak: number, hz = 5, redam = 5) => {
  const x = t - sejak;
  return x <= 0 ? 0 : Math.exp(-redam * x) * Math.sin(2 * Math.PI * hz * x);
};

/** Denyut sekali: naik cepat, turun eksponensial. */
export const denyut = (t: number, sejak: number, naik = 0.05, turun = 0.5) => {
  const x = t - sejak;
  if (x <= 0) return 0;
  return x < naik ? x / naik : Math.exp(-(x - naik) / turun);
};

/** Interpolasi keyframe [detik, nilai] dengan easing halus antar titik. */
export const kunci = (
  t: number,
  k: readonly (readonly [number, number])[],
  easing: (x: number) => number = kurva.halus,
) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const p = (t - k[i - 1][0]) / Math.max(1e-6, k[i][0] - k[i - 1][0]);
      return campur(k[i - 1][1], k[i][1], easing(p));
    }
  }
  return k[k.length - 1][1];
};
