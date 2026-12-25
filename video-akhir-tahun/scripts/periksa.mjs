// QA tata letak otomatis: membuka SETIAP frame di browser, mengukur kotak semua teks & objek utama,
// lalu memeriksa (1) zona aman TikTok, (2) teks yang saling menimpa, dan (3) huruf yang terpotong.   npm run periksa
import { bundle } from '@remotion/bundler';
import { renderFrames, selectComposition } from '@remotion/renderer';
import { resolve } from 'node:path';

const AMAN = { x0: 80, x1: 1080 - 130, y0: 180, y1: 1920 - 340 };
const FPS = 30;
const LANGKAH = Number(process.argv[2] ?? 1);
const browserExecutable = process.env.REMOTION_CHROME ?? null;
for (const k of ['log', 'warn']) { const asli = console[k]; console[k] = (...a) => (/memory|docker run|Using the lower/i.test(String(a[0])) ? undefined : asli(...a)); }

const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: resolve('src/index.ts'), onProgress: () => {} });
const inputProps = { efekSuara: false, zonaAman: false, periksa: true };
const composition = await selectComposition({ serveUrl, id: 'TigaBeban', inputProps, browserExecutable });
const catatan = new Map();
const galat = [];
await renderFrames({
  composition, serveUrl, inputProps, browserExecutable, imageFormat: 'none', outputDir: null, everyNthFrame: LANGKAH, concurrency: 4, muted: true,
  onStart: () => {}, onFrameUpdate: () => {},
  onBrowserLog: (l) => {
    if (l.type === 'error') galat.push(l.text.slice(0, 300));
    const m = l.text.match(/^QA\|(\d+)\|(.*)$/s);
    if (m) catatan.set(Number(m[1]), JSON.parse(m[2]));
  },
});

// gabungkan frame berurutan dengan masalah yang sama jadi satu baris laporan
const masalah = new Map();
const catat = (jenis, siapa, f, ukuran, info) => {
  const k = `${jenis}|${siapa}`;
  const d = masalah.get(k) ?? [];
  const akhir = d.at(-1);
  if (akhir && f - akhir.b <= 3 * LANGKAH) { akhir.b = f; if (ukuran > akhir.ukuran) Object.assign(akhir, { ukuran, info }); } else d.push({ a: f, b: f, ukuran, info });
  masalah.set(k, d);
};
const batas = {}, sebelum = new Map();
const frames = [...catatan.keys()].sort((a, b) => a - b);
for (const f of frames) {
  const kotak = catatan.get(f);
  for (const [id, x0, y0, x1, y1, o, hilang] of kotak) {
    if (o < 0.25) continue;
    // tertutup sebagian dan tidak bergerak = terpotong; kalau masih berubah berarti efek tulisnya sedang berjalan
    const lalu = sebelum.get(id);
    sebelum.set(id, hilang);
    if (hilang > 1 && hilang < 0.85 * (x1 - x0) && Math.abs(hilang - lalu) < 0.5) catat('TEKS TERPOTONG', id, f, hilang, `${hilang.toFixed(0)}px huruf tertutup`);
    const b = (batas[id] ??= [1e9, 1e9, -1e9, -1e9, f, f]);
    batas[id] = [Math.min(b[0], x0), Math.min(b[1], y0), Math.max(b[2], x1), Math.max(b[3], y1), b[4], f];
    const lewat = Math.max(AMAN.x0 - x0, x1 - AMAN.x1, AMAN.y0 - y0, y1 - AMAN.y1);
    if (lewat > 0.5) catat(id[0] === '*' ? 'objek di luar zona aman' : 'TEKS DI LUAR ZONA AMAN', id, f, lewat, `${lewat.toFixed(0)}px [${[x0, y0, x1, y1].map(Math.round)}]`);
  }
  const teks = kotak.filter((k) => k[0][0] !== '*' || k[0] === '*watermark'); // watermark juga tidak boleh menimpa teks
  for (let i = 0; i < teks.length; i++) for (let j = i + 1; j < teks.length; j++) {
    const a = teks[i], b = teks[j];
    if (a[0] === b[0]) continue;
    const w = Math.min(a[3], b[3]) - Math.max(a[1], b[1]), h = Math.min(a[4], b[4]) - Math.max(a[2], b[2]);
    if (w > 2 && h > 2 && Math.min(a[5], b[5]) > 0.12) catat('teks bertumpuk', `${a[0]} x ${b[0]}`, f, w * h * Math.min(a[5], b[5]), `${w.toFixed(0)}x${h.toFixed(0)}px, opacity ${a[5]}/${b[5]}`);
  }
}
// lewat sebentar (< 0.25 s) = objek/teks sedang masuk atau keluar layar, bukan sedang dibaca
const lintas = [];
for (const [k, d] of masalah) {
  if (k.startsWith('objek')) continue;
  const sisa = d.filter((m) => (m.b - m.a + LANGKAH) / FPS >= (k.startsWith('TEKS') ? 0.25 : 0) || (lintas.push([k, m]), false));
  if (sisa.length) masalah.set(k, sisa); else masalah.delete(k);
}
console.log(`${frames.length} frame diperiksa dalam ${((Date.now() - t0) / 1000).toFixed(0)}s; ${galat.length} galat browser`);
galat.slice(0, 5).forEach((g) => console.log('  galat:', g));
if (process.env.RINCI) for (const [id, b] of Object.entries(batas)) console.log(id.padEnd(16), `x ${b[0].toFixed(0)}-${b[2].toFixed(0)}  y ${b[1].toFixed(0)}-${b[3].toFixed(0)}  (${(b[4] / FPS).toFixed(2)}-${(b[5] / FPS).toFixed(2)}s)`);
for (const [k, m] of lintas) console.log(`(lintasan masuk/keluar) ${k.split('|')[1]}  ${(m.a / FPS).toFixed(2)}-${(m.b / FPS).toFixed(2)}s  ${m.info}`);
for (const [k, d] of masalah) { const [jenis, siapa] = k.split('|'); for (const m of d) console.log(`${jenis}: ${siapa}  ${(m.a / FPS).toFixed(2)}-${(m.b / FPS).toFixed(2)}s  ${m.info}`); }
if (!masalah.size) console.log('Bersih: semua teks di dalam zona aman, tidak ada yang bertumpuk atau terpotong.');
process.exit([...masalah.keys()].some((k) => k.startsWith('TEKS')) || galat.length ? 1 : 0);
