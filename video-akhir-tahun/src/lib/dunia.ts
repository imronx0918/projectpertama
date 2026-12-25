import { CUE } from '../timeline';
import { E, getar, kunci, lerp, pegas, prog } from './gerak';

/**
 * "Dunia beban": benang emas terbentang antar tepi layar, menahan kalender 2026 dan tiga batu.
 * Lendutan dihitung seperti tali sungguhan (fungsi Green tali), jadi saat satu batu lepas,
 * seluruh benang memantul naik dengan sendirinya.
 */
export type Titik = [number, number];

const A = -80;
const B = 1110;
const L = B - A;
const Y0 = 520;
const lendut = (x: number, xi: number) => {
  const a = x - A;
  const b = xi - A;
  return a < b ? (a * (L - b)) / L : (b * (L - a)) / L;
};

export const KAL = { w: 304, h: 328, jarak: 26 };
export const BATU = [
  { x: 222, tali: 218, r: 120 },
  { x: 515, tali: 54, r: 122 },
  { x: 808, tali: 218, r: 120 },
];
export const TANAH_Y = 1500;
const GRAV = 5400;

/** Seberapa berat batu ke-i masih menarik benang (1 = penuh, 0 = sudah dilepas). */
const beban = (i: number, t: number) => {
  const lepas = CUE.lepas[i];
  if (t < lepas) return 1 + 0.62 * getar(t - CUE.batuMenyala[i], 2.7, 0.15);
  return 1 - pegas(t - lepas, 2.2, 0.12);
};
const bebanKalender = (t: number) =>
  1 + 1.15 * getar(t - CUE.hentak, 2.3, 0.15) + 0.22 * CUE.sobek.reduce((s, c) => s + getar(t - c, 3.4, 0.2), 0);

export const taliY = (x: number, t: number) => {
  let y = Y0 + 0.135 * bebanKalender(t) * lendut(x, 515);
  BATU.forEach((b, i) => (y += 0.16 * beban(i, t) * lendut(x, b.x)));
  // gelombang kecil yang merambat setelah beban lepas
  CUE.lepas.forEach((l) => (y += 11 * getar(t - l, 5.2, 0.05) * Math.sin((3 * Math.PI * (x - A)) / L)));
  return y;
};

export const sudutTali = (x: number, t: number) => Math.atan2(taliY(x + 30, t) - taliY(x - 30, t), 60);

const ayunBatu = (i: number, t: number) =>
  0.022 * Math.sin(t * 1.25 + i * 2.1) +
  0.095 * getar(t - CUE.hentak, 0.85, 0.12) * (i === 1 ? -0.6 : i === 0 ? 1 : -1) +
  0.045 * getar(t - CUE.dibawa, 0.8, 0.12) +
  CUE.lepas.reduce((s, l, j) => s + (j === i ? 0 : 0.05 * getar(t - l, 0.9, 0.1) * (i > j ? 1 : -1)), 0);

const gantung = (i: number, t: number) => {
  const b = BATU[i];
  const py = i === 1 ? taliY(515, t) + KAL.jarak + KAL.h - 4 : taliY(b.x, t);
  const a = ayunBatu(i, t);
  const p = b.tali + b.r * 0.94;
  return { px: b.x, py, x: b.x + Math.sin(a) * p, y: py + Math.cos(a) * p, rot: -a };
};

/** Detik batu ke-i menyentuh tanah. */
export const mendarat = (i: number) => {
  const h = TANAH_Y - BATU[i].r * 0.8 - gantung(i, CUE.lepas[i]).y;
  return CUE.lepas[i] + Math.sqrt((2 * Math.max(1, h)) / GRAV);
};

export type StatusBatu = { x: number; y: number; rot: number; px: number; py: number; lepas: boolean; diam: number };
export const statusBatu = (i: number, t: number): StatusBatu => {
  const l = CUE.lepas[i];
  if (t < l) return { ...gantung(i, t), lepas: false, diam: 0 };
  const g = gantung(i, l);
  const now = gantung(i, t);
  const tl = mendarat(i);
  const alas = TANAH_Y - BATU[i].r * 0.8;
  const dt = t - l;
  const y = t < tl ? g.y + 0.5 * GRAV * dt * dt : alas - 24 * Math.exp(-8 * (t - tl)) * Math.abs(Math.sin(12 * (t - tl)));
  const arah = i === 2 ? -1 : 1;
  const rot = g.rot + arah * 0.11 * prog(t, l, tl + 0.25, E.out);
  return { x: g.x, y, rot, px: now.px, py: now.py, lepas: true, diam: prog(t, tl, tl + 0.5, E.out) };
};

// ───────────── Kamera dunia beban ─────────────
export type Kamera = { cx: number; cy: number; s: number };
/** Titik tengah layar tempat (cx, cy) jatuh. */
export const PUSAT: Titik = [515, 960];
export const keLayar = (k: Kamera, [x, y]: Titik): Titik => [PUSAT[0] + (x - k.cx) * k.s, PUSAT[1] + (y - k.cy) * k.s];

const zoomBatu = 2.06;
const fokus = (i: number, t: number, layarY = 1075): Titik => {
  const b = statusBatu(i, t);
  return [b.x, b.y - (layarY - PUSAT[1]) / zoomBatu];
};

export const kamDunia = (t: number): Kamera => {
  if (t < 20) {
    const [fx, fy] = fokus(0, t);
    const m = prog(t, CUE.masukBatu1, CUE.masukBatu1 + 0.86, E.inOut);
    const s0 = kunci(t, [[0, 2.02], [4.4, 2.1], [6.5, 2.2], [CUE.hentak - 0.02, 2.2], [CUE.hentak + 0.72, 1.0], [12.6, 1.03]], E.lembut);
    const y0 = kunci(t, [[0, 802], [4.4, 806], [6.5, 818], [CUE.hentak - 0.02, 818], [CUE.hentak + 0.72, 978], [12.6, 960]], E.lembut);
    return { cx: lerp(515, fx, m), cy: lerp(y0, fy, m), s: lerp(s0, zoomBatu, m) * (1 + 0.045 * prog(t, 13.3, 14.6, E.lin)) };
  }
  const i = t < 34 ? 1 : 2;
  const masuk = t < 34 ? CUE.masukBatu2 : CUE.masukBatu3;
  if (t < 50) {
    const [fx, fy] = fokus(i, t);
    const m = prog(t, masuk, masuk + 0.72, E.inOut);
    // kunjungan ke-3 sedikit lebih rendah supaya benang tidak menyentuh teks tiga baris
    return { cx: lerp(515, fx, m), cy: lerp(t < 34 ? 978 : 930, fy, m), s: lerp(1, zoomBatu, m) * (1 + 0.045 * prog(t, masuk + 0.6, masuk + 2, E.lin)) };
  }
  // kunjungan terakhir: sedikit mundur, supaya tiga batu yang sudah diletakkan terlihat utuh
  return { cx: 515, cy: 900, s: 0.94 };
};

/** Seberapa jauh sudut halaman 2026 terkelupas (0..1). Makin sedikit beban, makin mudah terangkat. */
export const kelupas = (t: number) => {
  const [a, b, c] = CUE.tarikHalaman;
  const gemetar = 0.012 * Math.sin(t * 31) * prog(t, c + 0.3, c + 0.5) * (1 - prog(t, CUE.hentak, CUE.hentak + 0.1));
  const awal = kunci(t, [
    [0, 0], [a - 0.28, 0], [a + 0.02, 0.2], [b - 0.1, 0.11], [b + 0.05, 0.28], [c - 0.02, 0.18], [c + 0.42, 0.6],
    [CUE.hentak, 0.64], [CUE.hentak + 0.14, 0.05], [CUE.dibawa - 0.1, 0.07], [CUE.dibawa + 0.4, 0.36], [12.3, 0.4], [12.9, 0.16],
  ]);
  const sesudah = kunci(t, [[27, 0.12], [CUE.lepas[0], 0.12], [CUE.lepas[0] + 0.4, 0.3], [40, 0.24], [CUE.lepas[1], 0.24], [CUE.lepas[1] + 0.4, 0.44], [55, 0.4], [CUE.lepas[2], 0.4], [CUE.lepas[2] + 0.3, 0.7]]);
  return (t < 20 ? awal : sesudah) + gemetar;
};
