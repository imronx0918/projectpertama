// Membuat efek suara tipis (tanpa musik, tanpa sampel pihak lain) ke public/sfx. Jalankan: npm run sfx
import {mkdirSync, writeFileSync} from 'node:fs';

const SR = 44100;
let seed = 7;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const noise = () => rnd() * 2 - 1;
const mix = (a, b, p) => a + (b - a) * p;
const make = (sec, fn) => Float32Array.from({length: Math.round(sec * SR)}, (_, i) => fn(i / SR, i));
const add = (dst, src, at, gain = 1) => { const o = Math.round(at * SR); for (let i = 0; i < src.length && o + i < dst.length; i++) dst[o + i] += src[i] * gain; return dst; };

/** Derau yang disaring band-pass/low-pass dengan frekuensi bergerak (state-variable filter). */
const filtered = (sec, fc, q, env, mode = 'band') => {
  let low = 0, band = 0;
  return make(sec, (t) => {
    const f = 2 * Math.sin(Math.PI * Math.min(0.24, fc(t / sec) / SR));
    for (let k = 0; k < 2; k++) { const high = noise() - low - band / q; band += f * high; low += f * band; }
    return (mode === 'band' ? band / q : low) * env(t / sec, t);
  });
};
/** Membuang desis di atas `fc` (low-pass 24 dB/oktaf) supaya terdengar seperti udara, bukan derau. */
const soften = (x, fc) => { const z = [0, 0, 0, 0]; return x.map((v, i) => { const k = 1 - Math.exp((-2 * Math.PI * fc(i / x.length)) / SR); let y = v; for (let n = 0; n < 4; n++) { z[n] += k * (y - z[n]); y = z[n]; } return y; }); };
const hump = (peak = 0.5, sharp = 2) => (p) => Math.sin(Math.PI * Math.min(1, p < peak ? (p / peak) * 0.5 : 0.5 + ((p - peak) / (1 - peak)) * 0.5)) ** sharp;
const sweep = (sec, f0, f1, decay, attack = 0.002, curve = 6) => { let ph = 0; return make(sec, (t) => { ph += (2 * Math.PI * mix(f1, f0, Math.exp(-curve * (t / sec)))) / SR; return Math.sin(ph) * Math.min(1, t / attack) * Math.exp(-t / decay); }); };

const thud = (pitch = 1) => { const b = make(0.42, () => 0); add(b, sweep(0.42, 150 * pitch, 58 * pitch, 0.1)); add(b, sweep(0.3, 300 * pitch, 140 * pitch, 0.045), 0, 0.42); add(b, filtered(0.09, () => 900, 0.8, (p) => (1 - p) ** 3, 'low'), 0, 0.5); return b; };
const pop = (pitch = 1) => { const b = make(0.16, () => 0); add(b, sweep(0.16, 360 * pitch, 640 * pitch, 0.032, 0.003, 3)); add(b, sweep(0.12, 720 * pitch, 1280 * pitch, 0.016, 0.002, 3), 0, 0.2); return b; };
const tick = (pitch = 1) => { const b = make(0.05, () => 0); add(b, sweep(0.05, 1500 * pitch, 1100 * pitch, 0.007, 0.0008)); add(b, filtered(0.018, () => 3200, 1.2, (p) => (1 - p) ** 2), 0, 0.5); return b; };
/** Dentang kaca lembut, satu nada saja dan tidak pernah membentuk melodi. */
const glass = () => make(1.9, (t) => [[1, 1, 0.62], [2.32, 0.34, 0.34], [4.25, 0.12, 0.18]].reduce((s, [m, a, d]) => s + a * Math.sin(2 * Math.PI * 587 * m * t) * Math.exp(-t / d), 0) * Math.min(1, t / 0.008));

const whoosh = (sec, f0, f1, f2, peak = 0.55) => { const fc = (p) => (p < peak ? mix(f0, f1, p / peak) : mix(f1, f2, (p - peak) / (1 - peak))); return soften(filtered(sec, fc, 1.1, hump(peak)), (p) => fc(p) * 2.4); };
const seq = (sec, items) => items.reduce((b, [s, at, g]) => add(b, s, at, g), make(sec, () => 0));

const files = {
  'geser': whoosh(0.24, 700, 2100, 1300, 0.4),
  'angin-pendek': whoosh(0.6, 260, 1100, 420),
  'angin-panjang': whoosh(1.5, 180, 760, 260, 0.6),
  'langit': whoosh(2.6, 160, 520, 200, 0.45),
  'detik': tick(),
  'letup': pop(),
  'letup-rendah': pop(0.72),
  'ketuk': seq(0.4, [[thud(1.7), 0, 0.8], [tick(0.6), 0, 0.35]]),
  'hentak': thud(),
  'hentak-berat': seq(0.6, [[thud(0.8), 0, 1], [thud(1.2), 0.05, 0.4]]),
  'ambruk': seq(1.1, [[thud(1.1), 0, 0.9], [thud(1.4), 0.12, 0.55], [thud(0.95), 0.23, 0.7], [thud(1.3), 0.36, 0.4], [thud(0.8), 0.5, 0.8], [whoosh(0.7, 500, 260, 120, 0.2), 0, 0.8]]),
  'kaca': glass(),
  'gulir': seq(0.75, [0, 0.04, 0.085, 0.14, 0.21, 0.31, 0.46].map((at, i) => [tick(1 - i * 0.03), at, 1 - i * 0.07])),
  'notif': seq(1.4, Array.from({length: 10}, (_, i) => [pop([1, 1.25, 0.85, 1.4, 1.1][i % 5]), i * 0.125 + rnd() * 0.03, 0.55 + i * 0.045])),
  'pasir': soften(filtered(2.1, (p) => mix(3600, 2200, p), 0.9, (p) => hump(0.45, 1.4)(p) * (0.45 + 0.55 * rnd() ** 3)), () => 5200),
  'sedot': soften(filtered(3.1, (p) => mix(260, 1300, p * p), 2.2, (p) => (p < 0.94 ? (p / 0.94) ** 1.6 : ((1 - p) / 0.06) ** 2)), (p) => mix(700, 3000, p * p)),
  'hitung': seq(1.05, Array.from({length: 18}, (_, i) => [tick(0.8 + i * 0.012), (i / 17) * 0.95, 0.5 + i * 0.025])),
  'kartu': seq(0.75, Array.from({length: 6}, (_, i) => [seq(0.12, [[tick(0.5), 0, 0.7], [thud(2), 0, 0.5]]), i * 0.1, 1])),
  'hembus': soften(filtered(0.95, (p) => mix(1300, 520, p), 0.8, hump(0.3, 1.6)), (p) => mix(2600, 1200, p)),
  'mekar': soften(filtered(1.9, (p) => mix(300, 760, Math.sin(p * Math.PI)), 0.8, hump(0.5, 1.8)), (p) => mix(700, 1700, Math.sin(p * Math.PI))),
  'ketik': seq(0.7, Array.from({length: 11}, (_, i) => [tick(0.7 + rnd() * 0.25), i * 0.058 + rnd() * 0.012, 0.6 + rnd() * 0.4])),
};
// udara pagi: derau rendah yang naik-turun pelan, tanpa kicau buatan
let lp = 0, lp2 = 0;
files['udara-pagi'] = make(21, (t) => { lp += 0.045 * (noise() - lp); lp2 += 0.09 * (lp - lp2); return lp2 * (0.72 + 0.28 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1)) * Math.min(1, t / 1.6) * Math.min(1, (21 - t) / 2.4); });

mkdirSync('public/sfx', {recursive: true});
for (const [name, full] of Object.entries(files)) {
  // derau rendah cukup separuh sample rate, berkasnya jadi setengah ukuran
  const div = name === 'udara-pagi' ? 2 : 1;
  const data = full.filter((_, i) => i % div === 0);
  const peak = data.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1;
  const out = Buffer.alloc(44 + data.length * 2);
  out.write('RIFF', 0); out.writeUInt32LE(36 + data.length * 2, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22);
  out.writeUInt32LE(SR / div, 24); out.writeUInt32LE((SR / div) * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(data.length * 2, 40);
  const fade = Math.min(200, data.length);
  data.forEach((v, i) => out.writeInt16LE(Math.round((v / peak) * 0.5 * Math.min(1, (data.length - i) / fade) * 32767), 44 + i * 2));
  writeFileSync(`public/sfx/${name}.wav`, out);
}
console.log(`${Object.keys(files).length} efek dibuat di public/sfx (puncak -6 dBFS)`);
