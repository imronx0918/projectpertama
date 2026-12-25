// Potret cepat beberapa detik sekaligus: node scripts/stills.mjs <folder> <detik> <detik> ...
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [out, ...times] = process.argv.slice(2);
const executable = process.env.REMOTION_BROWSER ?? null;
const chromeMode = 'headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable: executable, chromeMode});
const composition = await selectComposition({serveUrl, id: 'SabtuTerakhir', puppeteerInstance: browser, browserExecutable: executable, chromeMode});
const jobs = times.map(Number);
const work = async () => {
  for (let s = jobs.shift(); s !== undefined; s = jobs.shift()) {
    await renderStill({
      serveUrl, composition, puppeteerInstance: browser, browserExecutable: executable, chromeMode,
      frame: Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps)),
      output: path.join(out, `${s.toFixed(2).padStart(5, '0')}.jpg`),
      imageFormat: 'jpeg', jpegQuality: 88, scale: Number(process.env.SCALE ?? 0.5),
      onBrowserLog: (l) => { if (l.type === 'error') console.log('[browser]', l.text); },
    });
  }
};
await Promise.all([work(), work(), work()]);
await browser.close({silent: true});
