// Mengukur semua teks di seluruh frame: safe zone, teks bertumpuk, dan teks terpotong. Jalankan: npm run cek
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';

const SAFE = {left: 80, top: 180, right: 1080 - 130, bottom: 1920 - 340};
const step = Number(process.env.LANGKAH ?? 2);
const opts = {browserExecutable: process.env.REMOTION_BROWSER ?? null, chromeMode: 'headless-shell', inputProps: {cek: true}};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'SabtuTerakhir', ...opts});
const frames = new Map();
const tmp = mkdtempSync(path.join(tmpdir(), 'cek-'));
await renderFrames({
  serveUrl, composition, ...opts, imageFormat: 'none', everyNthFrame: step, concurrency: 4, muted: true,
  outputDir: tmp, onStart: () => {}, onFrameUpdate: () => {},
  onBrowserLog: ({text, type}) => {
    if (text.startsWith('CEK ')) { const d = JSON.parse(text.slice(4)); frames.set(d.frame, d.boxes); } else if (type === 'error') console.log('[browser]', text);
  },
});
rmSync(tmp, {recursive: true, force: true});
const found = new Map();
const note = (key, frame, detail) => { const f = found.get(key); if (f) { f.to = frame; f.n++; } else found.set(key, {from: frame, to: frame, n: 1, detail}); };
let boxesTotal = 0;
for (const [frame, boxes] of [...frames].sort((a, b) => a[0] - b[0])) {
  boxesTotal += boxes.length;
  boxes.forEach(([id, text, l, t, r, b, cut], i) => {
    if (l < SAFE.left || r > SAFE.right || t < SAFE.top || b > SAFE.bottom) note(`SAFE ZONE  ${id} "${text}"`, frame, `kiri ${l}, atas ${t}, kanan ${r}, bawah ${b}`);
    if (cut > 0) note(`TERPOTONG  ${id} "${text}"`, frame, `${cut}px`);
    for (const [id2, text2, l2, t2, r2, b2] of boxes.slice(i + 1)) {
      const w = Math.min(r, r2) - Math.max(l, l2);
      const h = Math.min(b, b2) - Math.max(t, t2);
      const pad = id === id2 ? 0.5 : 0.22; // kotak baris lebih tinggi dari hurufnya
      if (w > 6 && h > pad * Math.min(b - t, b2 - t2)) note(`TUMPANG    ${id} "${text}" × ${id2} "${text2}"`, frame, `${w}×${h}px`);
    }
  });
}
// Kata yang sedang melayang masuk/keluar layar wajar melewati batas sepersekian detik; yang menetap tidak boleh.
const long = [];
const brief = [];
for (const [k, f] of found) ((f.n * step) / composition.fps >= 0.3 ? long : brief).push([k, f]);
const print = ([k, f]) => console.log(`  ${(f.from / composition.fps).toFixed(2)}–${(f.to / composition.fps).toFixed(2)} dtk  ${k}  (${f.detail})`);
console.log(`${frames.size} frame, ${boxesTotal} kotak teks diperiksa`);
console.log(`Menetap (harus diperbaiki): ${long.length}`);
long.forEach(print);
console.log(`Sekilas saat transisi (< 0,3 dtk, wajar): ${brief.length}`);
if (process.env.RINCI) brief.forEach(print);
process.exit(long.length ? 1 : 0);
