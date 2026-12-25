import type { Titik } from './dunia';

export type Kurva = { di: (s: number) => Titik; sudut: (s: number) => number; panjang: number };

/** Kurva dari titik-titik padat, diparameterkan rata menurut panjang busur (s = 0..1). */
export const dariTitik = (p: Titik[]): Kurva => {
  const k = [0];
  for (let i = 1; i < p.length; i++) k.push(k[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const total = k[k.length - 1];
  const cari = (s: number) => {
    const d = Math.min(total, Math.max(0, s * total));
    let a = 0;
    let b = k.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (k[m] <= d) a = m;
      else b = m;
    }
    return { a, f: (d - k[a]) / (k[b] - k[a] || 1) };
  };
  const di = (s: number): Titik => {
    const { a, f } = cari(s);
    const q = p[Math.min(p.length - 1, a + 1)];
    return [p[a][0] + (q[0] - p[a][0]) * f, p[a][1] + (q[1] - p[a][1]) * f];
  };
  const e = 6 / total;
  return { di, panjang: total, sudut: (s) => { const u = di(s - e); const v = di(s + e); return Math.atan2(v[1] - u[1], v[0] - u[0]); } };
};

/** Catmull-Rom lewat beberapa titik kendali. */
export const lewat = (p: Titik[], n = 40): Titik[] => {
  const o: Titik[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
      o.push([f(0), f(1)]);
    }
  }
  o.push(p[p.length - 1]);
  return o;
};

export const bezier = (a: Titik, b: Titik, c: Titik, d: Titik, n = 60): Titik[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, m = 1 - t;
    const f = (k: 0 | 1) => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k];
    return [f(0), f(1)] as Titik;
  });

export const jalur = (p: Titik[], tutup = false) =>
  p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('') + (tutup ? 'Z' : '');
