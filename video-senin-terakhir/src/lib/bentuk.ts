import {riak} from './acak';
import {campur} from './anim';

/** Semua bentuk benang = larik titik berjumlah sama, sehingga satu bentuk bisa menjelma jadi bentuk lain. */
export type Titik2 = readonly [number, number];
export type Garis = Titik2[];
export const N_BENANG = 260;

const isi = (f: (u: number, i: number) => Titik2): Garis =>
  new Array(N_BENANG).fill(0).map((_, i) => f(i / (N_BENANG - 1), i));

export const lurus = (x0: number, y0: number, x1: number, y1: number): Garis =>
  isi((u) => [campur(x0, x1, u), campur(y0, y1, u)]);

/** Kusut: gumpalan coretan yang berputar tak tentu arah (lambang pikiran penuh). */
export const kusut = (cx: number, cy: number, r: number, fase = 0): Garis =>
  isi((u) => {
    const a = u * Math.PI * 2 * 9.5;
    const k = 0.32 + 0.68 * Math.abs(riak(u * 17 + 3, 2));
    return [
      cx + Math.cos(a + riak(u * 9, 4) * 2.4) * r * k + riak(u * 23 + fase, 7) * r * 0.24,
      cy + Math.sin(a * 0.93 + riak(u * 8, 6) * 2.6) * r * 0.86 * k + riak(u * 21 + fase, 9) * r * 0.24,
    ];
  });

export const busur = (cx: number, cy: number, r: number, dari: number, ke: number): Garis =>
  isi((u) => {
    const a = campur(dari, ke, u);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

export const hati = (cx: number, cy: number, s: number): Garis =>
  isi((u) => {
    const a = Math.PI + u * Math.PI * 2; // mulai & berakhir di ujung bawah
    const x = 16 * Math.sin(a) ** 3;
    const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
    return [cx + x * s, cy - y * s];
  });

/** Tali yang melendut di titik beban (0..1) sedalam `turun` px. */
export const tali = (x0: number, x1: number, y: number, turun: number, beban = 0.5, gelombang: (u: number) => number = () => 0): Garis =>
  isi((u) => {
    const p = u < beban ? u / beban : (1 - u) / (1 - beban);
    const bentuk = p * p * (3 - 2 * p) * 0.35 + Math.sin((p * Math.PI) / 2) * 0.65;
    return [campur(x0, x1, u), y + turun * bentuk + gelombang(u)];
  });

export const jelma = (a: Garis, b: Garis, p: number): Garis =>
  p <= 0 ? a : p >= 1 ? b : a.map((q, i) => [campur(q[0], b[i][0], p), campur(q[1], b[i][1], p)]);

/** Path SVG halus (kuadratik lewat titik tengah), bisa dipotong 0..sampai. */
export const keJalur = (g: Garis, sampai = 1, mulai = 0): string => {
  const a = Math.max(0, Math.floor(mulai * (g.length - 1)));
  const e = sampai * (g.length - 1);
  const n = Math.floor(e);
  if (n <= a) return '';
  let d = `M${g[a][0].toFixed(1)} ${g[a][1].toFixed(1)}`;
  for (let i = a + 1; i < n; i++) {
    const mx = (g[i][0] + g[i + 1][0]) / 2;
    const my = (g[i][1] + g[i + 1][1]) / 2;
    d += `Q${g[i][0].toFixed(1)} ${g[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const u = titikDi(g, sampai);
  return `${d}L${u[0].toFixed(1)} ${u[1].toFixed(1)}`;
};

export const titikDi = (g: Garis, u: number): Titik2 => {
  const e = Math.min(1, Math.max(0, u)) * (g.length - 1);
  const i = Math.min(g.length - 2, Math.floor(e));
  const f = e - i;
  return [campur(g[i][0], g[i + 1][0], f), campur(g[i][1], g[i + 1][1], f)];
};

/** Lengkung mihrab (runcing lembut), dasar di y, berpusat di cx. */
export const mihrab = (cx: number, y: number, w: number, h: number) => {
  const a = w / 2;
  return `M${cx - a} ${y}L${cx - a} ${y - h * 0.56}C${cx - a} ${y - h * 0.8} ${cx - a * 0.5} ${y - h * 0.87} ${cx} ${y - h}C${cx + a * 0.5} ${y - h * 0.87} ${cx + a} ${y - h * 0.8} ${cx + a} ${y - h * 0.56}L${cx + a} ${y}Z`;
};

/** Bintang segi delapan (khatam/rub el hizb): {8/2} bila dalam=0.765, makin kecil makin runcing. */
export const khatam = (cx: number, cy: number, r: number, dalam = 0.765, putar = 0) => {
  let d = '';
  for (let i = 0; i < 16; i++) {
    const a = putar + (i * Math.PI) / 8 - Math.PI / 2;
    const q = i % 2 ? r * dalam : r;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(2)} ${(cy + Math.sin(a) * q).toFixed(2)}`;
  }
  return `${d}Z`;
};

const bezier = (a: Titik2, b: Titik2, c: Titik2, d: Titik2, u: number): Titik2 => {
  const v = 1 - u;
  const f = (i: 0 | 1) => v ** 3 * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u ** 3 * d[i];
  return [f(0), f(1)];
};

/** Garis luar mihrab sebagai benang: kiri bawah → puncak → kanan bawah. */
export const benangMihrab = (cx: number, y: number, w: number, h: number): Garis => {
  const a = w / 2;
  const kasar: Titik2[] = [[cx - a, y]];
  for (let i = 1; i <= 20; i++) kasar.push([cx - a, y - h * 0.56 * (i / 20)]);
  for (let i = 1; i <= 40; i++) kasar.push(bezier([cx - a, y - h * 0.56], [cx - a, y - h * 0.8], [cx - a * 0.5, y - h * 0.87], [cx, y - h], i / 40));
  for (let i = kasar.length - 2; i >= 0; i--) kasar.push([2 * cx - kasar[i][0], kasar[i][1]]);
  const jarak = [0];
  for (let i = 1; i < kasar.length; i++) jarak.push(jarak[i - 1] + Math.hypot(kasar[i][0] - kasar[i - 1][0], kasar[i][1] - kasar[i - 1][1]));
  const total = jarak[jarak.length - 1];
  let k = 1;
  return isi((u) => {
    const s = u * total;
    while (k < jarak.length - 1 && jarak[k] < s) k++;
    const f = (s - jarak[k - 1]) / Math.max(1e-6, jarak[k] - jarak[k - 1]);
    return [campur(kasar[k - 1][0], kasar[k][0], f), campur(kasar[k - 1][1], kasar[k][1], f)];
  });
};
