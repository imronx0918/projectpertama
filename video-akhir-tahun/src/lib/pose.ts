import { CUE, K } from '../timeline';
import { keLayar, kamDunia, taliY, type Titik } from './dunia';
import { E, getar, jepit, kunci, lerp, pegas, prog } from './gerak';
import { bezier, dariTitik, lewat } from './kurva';

/**
 * Satu benang, banyak bentuk. Tiap pose memetakan u (0..1 sepanjang benang) -> titik di layar.
 * Benang.tsx me-morph antar pose menurut MORF di bawah.
 */
export type Pose = (u: number, t: number) => Titik;
const PI2 = Math.PI * 2;

// ── Dunia beban ──
export const pBeban: Pose = (u, t) => {
  const x = lerp(-140, 1180, u);
  return keLayar(kamDunia(t), [x, taliY(x, t)]);
};

// ── Babak 2 ──
const spiral: Titik[] = Array.from({ length: 420 }, (_, i) => {
  const u = i / 419;
  const a = u * 5 * Math.PI;
  const r = 74 + 62 * u;
  return [196 + 520 * u - r * Math.sin(a), 1500 - 520 * u - r * (1 - Math.cos(a))];
});
const jA = bezier([515, 1060], [610, 1075], [715, 960], [742, 830]);
const jB = [...bezier([742, 830], [760, 715], [650, 675], [604, 775]), ...bezier([604, 775], [548, 900], [430, 1190], [318, 1372]), ...bezier([318, 1372], [290, 1450], [250, 1500], [196, 1500])];
export const JEJAK = dariTitik([...jA, ...jB, ...spiral]);
const LA = dariTitik(jA).panjang / JEJAK.panjang;
/** Titik di jejak tempat percobaan ulang dimulai. */
const LB = LA + dariTitik(jB).panjang / JEJAK.panjang;
export const JEJAK_ULANG = LB;
/** Progres pesawat di sepanjang jejak: lepas landas, gagal & turun, lalu mencoba lagi berkali-kali. */
export const majuPesawat = (t: number) =>
  kunci(t, [[CUE.terbang, 0], [CUE.terbang + 0.42, LA]], E.out) +
  (LB - LA) * prog(t, CUE.terbang + 0.36, CUE.cobaLagi, E.lembut) +
  (1 - LB) * prog(t, CUE.cobaLagi, 19.62, E.lembut);
export const pJejak: Pose = (u) => JEJAK.di(u);

export const CINCIN = { x: 515, y: 1085, r: 312 };
export const diCincin = (sudut: number, r = CINCIN.r): Titik => [CINCIN.x + r * Math.cos(sudut), CINCIN.y + r * Math.sin(sudut)];
export const pCincin: Pose = (u) => diCincin(-Math.PI / 2 + PI2 * u);
export const pPeluk: Pose = (u) => diCincin(-Math.PI / 2 + PI2 * u, 296);

export const JALAN = dariTitik(lewat([[300, 1590], [560, 1548], [800, 1470], [742, 1362], [468, 1302], [226, 1222], [262, 1118], [498, 1060], [704, 996], [676, 914], [500, 868], [382, 812], [452, 752], [560, 728]], 140));
/** Kamera babak "sejauh ini": mulai dekat pejalan, lalu mundur memperlihatkan seluruh perjalanan. */
export const kamJalan = (t: number) => {
  const m = prog(t, 24.8, 26.25, E.inOut);
  const [px, py] = JALAN.di(0.965);
  return { fx: px, fy: py - 40, X: lerp(515, px, m), Y: lerp(1130, py - 40, m), s: lerp(3.3, 1, m) };
};
export const diJalan = (s: number, t: number): Titik => {
  const k = kamJalan(t);
  const [x, y] = JALAN.di(s);
  return [k.X + (x - k.fx) * k.s, k.Y + (y - k.fy) * k.s];
};
export const pJalan: Pose = (u, t) => diJalan(u, t);

// ── Babak 3 ──
const ribut = (u: number, t: number) =>
  Math.sin(u * 71 + t * 23) * 0.5 + Math.sin(u * 113 - t * 34) * 0.36 + Math.sin(u * 37 + t * 13) * 0.42 + Math.sin(u * 191 + t * 47) * 0.22;
export const pBising: Pose = (u, t) => {
  const amp = CUE.balon.reduce((s, c) => s + 17 * prog(t, c, c + 0.25, E.out), 8);
  return [lerp(-60, 1140, u), 1090 + ribut(u, t) * amp * Math.sin(Math.PI * jepit(u * 1.02))];
};
export const KEPALA = { x: 318, y: 742, w: 590, tepi: 352, garis: 1002 };
/** Di luar kepala ribut; begitu melewati batas (setelah "layak dikasih tempat") jadi tenang. */
export const pKepala: Pose = (u, t) => {
  const x = lerp(-60, 1140, u);
  const saring = prog(t, CUE.saring, CUE.saring + 1.0, E.inOut);
  const dalam = 1 / (1 + Math.exp(-(x - KEPALA.tepi) / 13));
  const luar = lerp(62, 74, Math.sin(t * 5) * 0.5 + 0.5) * (1 - 0.55 * prog(t, 33.6, 34.3));
  const amp = luar * (1 - dalam) + lerp(40, 0, saring) * dalam;
  return [x, KEPALA.garis + ribut(u * 1.05, t) * amp + 7 * dalam * saring * Math.sin(u * 9 - t * 2.4)];
};

export const LANGKAH = 0.62;
const yLereng = (x: number) => -0.3 * x + 20 * Math.sin(x / 175) + 8 * Math.sin(x / 66 + 1);
/** Jarak tempuh; melambat lalu berhenti saat "dalam diam". */
export const xPejalan = (t: number) => {
  const v = 52 / LANGKAH, rem = 39.95, lama = 0.8;
  const d = jepit(t - rem, 0, lama);
  return v * (Math.min(t, rem) - 34.2) + v * (d - (d * d) / (2 * lama));
};
/** Jumlah langkah mengikuti jarak, jadi tapak kaki tidak pernah meluncur. */
export const langkahPejalan = (t: number) => xPejalan(t) / 52 + 0.096;
export const kamLereng = (t: number) => {
  const m = prog(t, 37.35, 39.3, E.inOut);
  const x = xPejalan(t);
  return { x, y: -0.3 * x, X: lerp(470, 640, m), Y: lerp(1335, 1205, m), s: lerp(1.62, 0.74, m) };
};
export const diLereng = (x: number, t: number, dy = 0): Titik => {
  const k = kamLereng(t);
  return [k.X + (x - k.x) * k.s, k.Y + (yLereng(x) + dy - k.y) * k.s];
};
export const pLereng: Pose = (u, t) => {
  const k = kamLereng(t);
  return diLereng(k.x + lerp(-k.X - 60, 1140 - k.X, u) / k.s, t);
};

// ── Babak 4 ──
export const KERIKIL = [{ x: 178, tag: 'nanti' }, { x: 604, tag: 'besok aja' }, { x: 392, tag: 'ntar dulu' }, { x: 768, tag: 'kapan-kapan' }];
export const yKerikil = (x: number, t: number) => {
  const a = x + 60;
  const Lk = 1200;
  return KERIKIL.reduce((y, k, i) => {
    const b = k.x + 60;
    const g = a < b ? (a * (Lk - b)) / Lk : (b * (Lk - a)) / Lk;
    return y + 0.235 * pegas(t - CUE.kerikil[i], 2.0, 0.17) * g;
  }, 850);
};
export const pKerikil: Pose = (u, t) => [lerp(-60, 1140, u), yKerikil(lerp(-60, 1140, u), t)];

const kotakBundar = (x0: number, y0: number, x1: number, y1: number, r: number, ekor?: 'kanan' | 'kiri'): Titik[] => {
  const busur = (cx: number, cy: number, a: number): Titik[] => Array.from({ length: 13 }, (_, i) => [cx + r * Math.cos(a + (i / 12) * (Math.PI / 2)), cy + r * Math.sin(a + (i / 12) * (Math.PI / 2))] as Titik);
  const bawah: Titik[] = ekor === 'kanan' ? [[x1 - r * 0.55, y1 - 2], [x1 - 4, y1 + 44], [x1 - r - 34, y1]] : ekor === 'kiri' ? [[x0 + r + 34, y1], [x0 + 4, y1 + 44], [x0 + r * 0.55, y1 - 2]] : [];
  const kananBawah = ekor === 'kanan' ? busur(x1 - r, y1 - r, 0).slice(0, 7) : busur(x1 - r, y1 - r, 0);
  return [[(x0 + x1) / 2, y0], ...busur(x1 - r, y0 + r, -Math.PI / 2), ...kananBawah, ...bawah, ...busur(x0 + r, y1 - r, Math.PI / 2), ...busur(x0 + r, y0 + r, Math.PI), [(x0 + x1) / 2, y0]];
};
export const CHAT = { x0: 236, y0: 880, x1: 936, y1: 1100 };
const chat = dariTitik(kotakBundar(CHAT.x0, CHAT.y0, CHAT.x1, CHAT.y1, 58, 'kanan'));
export const pChat: Pose = (u) => chat.di(u);

/** Bola yang jatuh lalu memantul di atas benang ("mulai lagi setelah jatuh"). */
export const bola = (t: number) => {
  const [c1, c2] = CUE.bola;
  const tekan = 0.17;
  const y0 = 1215;
  const terbang = (a: number, b: number, tinggi: number) => { const q = jepit((t - a) / (b - a)); return 4 * tinggi * q * (1 - q); };
  let x: number, h = 0, dalam = 0;
  if (t < c1) { const q = jepit((t - (c1 - 0.42)) / 0.42); x = lerp(205, 330, q); h = 640 * (1 - q * q); }
  else if (t < c1 + tekan) { x = lerp(330, 356, (t - c1) / tekan); dalam = 96 * Math.sin((Math.PI * (t - c1)) / tekan); }
  else if (t < c2) { x = lerp(356, 590, (t - c1 - tekan) / (c2 - c1 - tekan)); h = terbang(c1 + tekan, c2, 270); }
  else if (t < c2 + 0.22) { x = lerp(590, 614, (t - c2) / 0.22); dalam = 178 * Math.sin((Math.PI * (t - c2)) / 0.22); }
  else { const q = jepit((t - c2 - 0.22) / 0.55); x = lerp(614, 700, q); h = 660 * (1 - (1 - q) ** 2); }
  return { x, y: y0 + dalam - h, dalam, h };
};
export const pTrampolin: Pose = (u, t) => {
  const x = lerp(-60, 1140, u);
  const b = bola(t);
  const a = x + 60, c = b.x + 60;
  const g = a < c ? a / c : (1200 - a) / (1200 - c);
  const sisa = 26 * getar(t - CUE.bola[0] - 0.17, 5.5, 0.06) + 44 * getar(t - CUE.bola[1] - 0.22, 5, 0.05);
  return [x, 1258 + b.dalam * g + (b.dalam > 0 ? 0 : sisa * Math.sin(Math.PI * u))];
};
export const LANTAI = 1476;
/** Tanah bergelombang halus, diam tepat di pangkal pohon. */
export const yLantai = (x: number, t: number) => LANTAI + 5 * Math.sin((x + 60) / 171 + t * 0.9) * Math.min(1, Math.abs(x - 515) / 180);
export const pLantai: Pose = (u, t) => { const x = lerp(-60, 1140, u); return [x, yLantai(x, t)]; };
/** Garis tanah yang tumbuh jadi batang: separuh benang jadi tanah, sisanya naik jadi pohon. */
export const batang = dariTitik(lewat([[515, LANTAI], [507, 1400], [519, 1300], [511, 1200], [517, 1100], [512, 1000], [516, 900]]));
/** Dorongan kamera pelan di adegan kepingan & pohon (titik tumpu 515, 1100). */
export const DORONG = { x: 515, y: 1100, s: (t: number) => 1 + 0.05 * prog(t, 51, 55.4, E.lin) };
/** Bentuk batang di dalam adegan (belum kena kamera). */
export const batangDunia: Pose = (u, t) => {
  const tumbuh = kunci(t, [[52.4, 0], [CUE.tunas + 0.5, 0.13], [CUE.daunPertama, 0.2], [54.95, 1]], E.lembut);
  if (u < 0.4) { const x = lerp(-60, 515, u / 0.4); return [x, yLantai(x, t)]; }
  const v = (u - 0.4) / 0.6;
  const [x, y] = batang.di(v * tumbuh);
  return [x + 9 * v * Math.sin(t * 1.1 + v * 2), y];
};
export const pBatang: Pose = (u, t) => {
  const [x, y] = batangDunia(u, t);
  const s = DORONG.s(t);
  return [DORONG.x + (x - DORONG.x) * s, DORONG.y + (y - DORONG.y) * s];
};

// ── Babak 5 ──
/** Sumbu tengah babak terang (komposisi simetris tepat di tengah layar, tetap di dalam zona aman). */
export const CX = 540;
export const Y_TENANG = 1010;
/** Benang tanpa beban: bergetar sebentar, lalu diam. */
export const pTenang: Pose = (u, t) => {
  const dt = t - CUE.terang + 0.06;
  return [lerp(-60, 1140, u), Y_TENANG + 62 * getar(dt, 2.9, 0.055) * Math.sin(Math.PI * u) + 22 * getar(dt, 5.8, 0.06) * Math.sin(PI2 * u)];
};
export const MIHRAB = { x0: CX - 399, x1: CX + 399, atas: 300, bahu: 800, bawah: 1490 };
const lengkung = (x0: number, x1: number, atas: number, bahu: number, bawah: number): Titik[] => {
  const cx = (x0 + x1) / 2;
  const kiri = [[x0, bawah] as Titik, ...bezier([x0, bahu], [x0, bahu - (bahu - atas) * 0.56], [cx - (cx - x0) * 0.46, atas + (bahu - atas) * 0.3], [cx, atas])];
  return [...kiri, ...kiri.slice(0, -1).reverse().map(([x, y]) => [2 * cx - x, y] as Titik)];
};
export const bentukMihrab = (d = 0) => lengkung(MIHRAB.x0 + d, MIHRAB.x1 - d, MIHRAB.atas + d * 1.25, MIHRAB.bahu, MIHRAB.bawah);
const mihrab = dariTitik(bentukMihrab());
export const LEMBAR = { x0: CX - 300, y0: 640, x1: CX + 300, y1: 1400 };
/** mulai dari tengah bawah supaya perubahan mihrab -> halaman -> cincin simetris */
const lembar = dariTitik([[CX, LEMBAR.y1], [LEMBAR.x0, LEMBAR.y1], [LEMBAR.x0, LEMBAR.y0], [CX, LEMBAR.y0], [LEMBAR.x1, LEMBAR.y0], [LEMBAR.x1, LEMBAR.y1], [CX, LEMBAR.y1]]);
export const pLembar: Pose = (u) => lembar.di(u);
/** Bagian benang yang nanti menjadi separuh sisi bawah halaman. */
const KAKI = (LEMBAR.x1 - LEMBAR.x0) / 2 / lembar.panjang;
/** Menjelang jadi halaman, bagian itu sudah menunggu di kaki mihrab: sisi bawah memanjang dari kedua kaki, sudutnya tidak terpotong miring. */
export const pMihrab: Pose = (u, t) => mihrab.di(t < CUE.halaman - 0.5 ? u : jepit((u - KAKI) / (1 - 2 * KAKI)));

export const NAPAS = { x: CX, y: 1030 };
/** Satu tarikan napas mengikuti ucapan "tarik napas pelan". */
export const rNapas = (t: number) => kunci(t, [[CUE.napas, 236], [K.k24.mulai, 226], [K.k24.selesai + 0.22, 366], [CUE.hembus + 0.1, 372], [CUE.hembus + 0.9, 420]], E.lembut);
export const pNapas: Pose = (u, t) => {
  const a = 0.5 * Math.PI + PI2 * u; // mulai dari bawah, searah dengan garis tepi halaman
  const r = rNapas(t) + 5 * Math.sin(a * 3 + t * 1.6);
  return [NAPAS.x + r * Math.cos(a), NAPAS.y + r * Math.sin(a)];
};
export const pAngin: Pose = (u, t) => [lerp(-80, 1160, u), 1030 - 150 * (u - 0.42) + 74 * Math.sin(u * 5.6 - t * 2.1) * (0.4 + u) + 22 * Math.sin(u * 13 - t * 3.2)];

export const LAMPU = { y: 830, xs: [CX - 585, CX - 300, CX, CX + 300, CX + 585], turun: 128 };
export const yLampu = (x: number, t: number) => {
  const { xs, y, turun } = LAMPU;
  let i = 0;
  while (i < xs.length - 2 && x > xs[i + 1]) i++;
  const v = (x - xs[i]) / (xs[i + 1] - xs[i]);
  return y + turun * 4 * v * (1 - v) + 5 * Math.sin(t * 1.5 + x / 140);
};
export const pLampu: Pose = (u, t) => { const x = lerp(LAMPU.xs[0], LAMPU.xs[4], u); return [x, yLampu(x, t)]; };

// ── Babak 6 ──
/** Kamera fajar: mundur perlahan saat "terasa jauh lebih lapang". */
export const CAKRAWALA_Y = 1142;
export const kamFajar = (t: number) => kunci(t, [[69.3, 1.36], [72.62, 1.23], [74.55, 1], [75.4, 0.985]], E.lembut);
/** Titik lanskap pada kedalaman d (0 = jauh, 1 = garis cakrawala, >1 = dekat) -> layar. */
export const diFajar = (x: number, y: number, d: number, t: number): Titik => {
  const s = 1 + (kamFajar(t) - 1) * d;
  return [CX + (x - CX) * s, CAKRAWALA_Y + (y - CAKRAWALA_Y) * s];
};
export const cakrawala = (x: number, t: number) => CAKRAWALA_Y + 30 * ((x - CX) / (600 * kamFajar(t))) ** 2;
export const pCakrawala: Pose = (u, t) => { const x = lerp(-60, 1140, u); return [x, cakrawala(x, t)]; };
export const KOMENTAR = { x0: CX - 385, y0: 1398, x1: CX + 385, y1: 1522 };
const kolom = dariTitik(kotakBundar(KOMENTAR.x0, KOMENTAR.y0, KOMENTAR.x1, KOMENTAR.y1, 61));
/** Mulai dari ujung kiri (0.75 keliling dari tengah-atas) supaya saat outro kolomnya menipis simetris jadi garis. */
export const pKomentar: Pose = (u) => kolom.di((u + 0.75) % 1);
export const GARIS_LOGO = { x0: CX - 120, x1: CX + 120, y: 1016 };
/** Pergi-pulang di garis yang sama: sisi atas & bawah kolom komentar bertemu di sini. */
export const pLogo: Pose = (u) => [lerp(GARIS_LOGO.x0, GARIS_LOGO.x1, 1 - Math.abs(2 * u - 1)), GARIS_LOGO.y];

// ───────────── Jadwal morph ─────────────
/** sela = keterlambatan ekor benang terhadap ujungnya (0 = seluruh bentuk berubah serempak). */
export const MORF: { t: number; dur: number; pose: Pose; nama: string; sela?: number }[] = [
  { t: 0, dur: 0, pose: pBeban, nama: 'menahan kalender & tiga batu' },
  { t: 15.4, dur: 0, pose: pJejak, nama: 'jejak percobaan' },
  { t: CUE.cincin, dur: 0.72, pose: pCincin, nama: 'cincin waktu' },
  { t: CUE.retak, dur: 0.45, pose: pPeluk, nama: 'memeluk batu retak' },
  { t: CUE.jalan, dur: 0.42, pose: pJalan, nama: 'jalan 12 bulan' },
  { t: 26.84, dur: 0.44, pose: pBeban, nama: 'beban 1 dilepas' },
  { t: 28.72, dur: 0.5, pose: pBising, nama: 'riuh omongan' },
  { t: CUE.kepala, dur: 0.5, pose: pKepala, nama: 'disaring di kepala' },
  { t: CUE.lereng, dur: 0.55, pose: pLereng, nama: 'lereng' },
  { t: 40.46, dur: 0.46, pose: pBeban, nama: 'beban 2 dilepas' },
  { t: 42.18, dur: 0.46, pose: pKerikil, nama: 'tunda yang menumpuk' },
  { t: CUE.chat, dur: 0.42, pose: pChat, nama: 'pesan maaf' },
  { t: 46.14, dur: 0.38, pose: pTrampolin, nama: 'trampolin' },
  { t: 48.2, dur: 0.5, pose: pLantai, nama: 'lantai' },
  { t: 51.0, dur: 0.4, pose: pBatang, nama: 'batang pohon' },
  { t: 55.24, dur: 0.42, pose: pBeban, nama: 'beban 3 dilepas' },
  { t: 55.94, dur: 0.34, pose: pTenang, nama: 'tenang' },
  { t: CUE.mihrab, dur: 0.72, pose: pMihrab, nama: 'mihrab', sela: 0 },
  { t: CUE.halaman, dur: 0.62, pose: pLembar, nama: 'halaman baru', sela: 0 },
  { t: CUE.napas, dur: 0.6, pose: pNapas, nama: 'cincin napas', sela: 0 },
  { t: CUE.hembus + 0.02, dur: 0.75, pose: pAngin, nama: 'angin' },
  { t: CUE.lampu, dur: 0.55, pose: pLampu, nama: 'untaian lampu' },
  { t: CUE.fajar, dur: 0.75, pose: pCakrawala, nama: 'cakrawala 2027' },
  { t: 78.4, dur: 0, pose: pKomentar, nama: 'kolom komentar' },
  { t: CUE.outro, dur: 0.7, pose: pLogo, nama: 'garis logo', sela: 0 },
];

/** Bagian benang yang terlihat [awal, akhir] menurut u. */
export const potong = (t: number): [number, number] => {
  if (t >= 15.4 && t < CUE.cincin) return [JEJAK_ULANG * prog(t, 17.3, 18.5, E.lembut), majuPesawat(t)];
  if (t >= CUE.cincin && t < CUE.cincin + 0.72) return [JEJAK_ULANG * (1 - prog(t, CUE.cincin, CUE.cincin + 0.72, E.inOut)), 1];
  if (t >= 78.4 && t < 79.0) return [0, prog(t, 78.42, 78.98, E.inOut)];
  return [0, 1];
};
/** Seberapa kuat area judul (atas layar) dibersihkan dari benang saat kamera masuk ke batu. */
export const bersihJudul = (t: number) =>
  prog(t, CUE.masukBatu1 + 0.25, CUE.masukBatu1 + 0.66, E.lin) * (1 - prog(t, 14.4, 14.5, E.lin)) +
  prog(t, CUE.masukBatu2 + 0.08, CUE.masukBatu2 + 0.42, E.lin) * (1 - prog(t, 28.95, 29.1, E.lin)) +
  prog(t, CUE.masukBatu3 + 0.04, CUE.masukBatu3 + 0.38, E.lin) * (1 - prog(t, 42.4, 42.55, E.lin));
export const topengJudul = (t: number): string | undefined => {
  const b = bersihJudul(t);
  return b < 0.01 ? undefined : `linear-gradient(180deg, rgba(0,0,0,${(1 - b).toFixed(3)}) 600px, #000 790px)`;
};
export const kelihatan = (t: number) =>
  kunci(t, [[0, 1], [13.5, 1], [14.1, 0], [CUE.terbang - 0.02, 0], [CUE.terbang + 0.05, 1], [23.2, 1], [23.7, 0.25], [CUE.jalan, 0.35], [CUE.jalan + 0.3, 1], [75.2, 0.9], [75.6, 0.0], [78.38, 0.0], [78.42, 1]], E.lin);
export const tebal = (t: number) =>
  kunci(t, [[0, 4.6], [16, 4.6], [16.3, 5], [24.6, 5], [25, 9], [26.6, 6.5], [27, 4.6], [34.3, 5], [34.8, 7], [38.9, 5], [51, 5], [52.6, 6.4], [55, 7.4], [55.6, 5], [56.2, 4.4], [79.7, 4.4], [80.3, 3.6]]);
