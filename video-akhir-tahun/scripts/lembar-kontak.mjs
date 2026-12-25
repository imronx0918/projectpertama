// Render banyak still sekaligus (1 bundle, 1 browser, paralel) lalu susun jadi lembar kontak.
// node scripts/lembar-kontak.mjs <keluar.jpg> <skala> <kolom> <detik|a-b@langkah> ...   (env ZONA=1 = garis zona aman)
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const [keluar, skala, kolom, ...arg] = process.argv.slice(2);
const detik = arg.flatMap((a) => { const m = a.match(/^([\d.]+)-([\d.]+)@([\d.]+)$/); if (!m) return [Number(a)]; const o = []; for (let x = +m[1]; x <= +m[2] + 1e-6; x += +m[3]) o.push(+x.toFixed(3)); return o; });
const browserExecutable = process.env.REMOTION_CHROME ?? null;
// Remotion mencetak info memori cgroup berulang di container; sembunyikan supaya log ringkas
for (const k of ['log', 'warn']) { const asli = console[k]; console[k] = (...a) => (/memory|docker run|Using the lower/i.test(String(a[0])) ? undefined : asli(...a)); }
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: resolve('src/index.ts'), onProgress: () => {} });
const t1 = Date.now();
const inputProps = { efekSuara: false, zonaAman: !!process.env.ZONA, periksa: false };
const puppeteerInstance = await openBrowser('chrome', { browserExecutable });
const composition = await selectComposition({ serveUrl, id: 'TigaBeban', inputProps, puppeteerInstance, browserExecutable });
const dir = mkdtempSync(join(tmpdir(), 'kontak-'));
const antre = detik.map((d, i) => [i, d]);
const berkas = [];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let x; (x = antre.shift()); ) {
    const [i, d] = x;
    const output = join(dir, `${String(i).padStart(4, '0')}.jpeg`);
    await renderStill({ composition, serveUrl, output, frame: Math.min(composition.durationInFrames - 1, Math.round(d * composition.fps)), imageFormat: 'jpeg', jpegQuality: 90, scale: Number(skala), inputProps, puppeteerInstance, browserExecutable, chromiumOptions: {}, onBrowserLog: (l) => l.type === 'error' && console.log('[browser]', l.text.slice(0, 300)) });
    berkas[i] = { output, d };
  }
}));
await puppeteerInstance.close({ silent: true });
execFileSync('montage', [...berkas.flatMap(({ output, d }) => ['-label', `${d.toFixed(2)}s`, output]), '-tile', `${kolom}x`, '-geometry', '+6+6', '-background', '#777', '-pointsize', '20', keluar]);
rmSync(dir, { recursive: true, force: true });
console.log(`bundle ${((t1 - t0) / 1000).toFixed(1)}s, ${detik.length} still ${((Date.now() - t1) / 1000).toFixed(1)}s, total ${composition.durationInFrames} frame = ${(composition.durationInFrames / composition.fps).toFixed(2)}s`);
