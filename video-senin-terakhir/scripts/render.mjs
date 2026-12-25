/**
 * Render akhir siap unggah.
 *   npm run render                → out/senin-terakhir.mp4 (voice-over + SFX tipis)
 *   npm run render -- --tanpa-sfx → out/senin-terakhir-vo-saja.mp4
 *   npm run render -- --semua     → keduanya (gambar cukup dirender sekali)
 * Opsi --pakai-gambar memakai ulang out/.gambar.mp4 dari render sebelumnya (kalau hanya audio yang diubah).
 *
 * Suara dirender lossless lalu dinaikkan ke level media sosial. Limiter hanya menyentuh puncak
 * sesaat; tempo dan isi voice-over tidak berubah.
 */
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';

const NAIK_DB = 4.6; // gain master setelah campuran
const BATAS_DB = -2; // langit-langit puncak
const arg = new Set(process.argv.slice(2));
const jalan = (...a) => execFileSync('npx', ['remotion', ...a], {stdio: 'inherit', shell: process.platform === 'win32'});

/** Limiter look-ahead simetris 5 ms: minimum bergerak lalu dirata-rata, tanpa latensi. */
const master = (masuk, keluar) => {
  const b = readFileSync(masuk);
  let p = 12;
  while (b.toString('latin1', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4);
  const awal = p + 8;
  const n = Math.min(b.readUInt32LE(p + 4), b.length - awal) >> 2;
  const x = new Int16Array(b.buffer.slice(b.byteOffset + awal, b.byteOffset + awal + n * 4));
  const g = 10 ** (NAIK_DB / 20) / 32768;
  const batas = 10 ** (BATAS_DB / 20);
  const L = 240;
  const perlu = new Float64Array(n).fill(1);
  let kena = 0;
  for (let i = 0; i < n; i++) {
    const m = Math.max(Math.abs(x[2 * i]), Math.abs(x[2 * i + 1])) * g;
    if (m <= batas) continue;
    kena++;
    for (let j = Math.max(0, i - L); j <= Math.min(n - 1, i + L); j++) perlu[j] = Math.min(perlu[j], batas / m);
  }
  let jumlah = 0;
  for (let j = 0; j < L; j++) jumlah += perlu[j];
  for (let i = 0; i < n; i++) {
    if (i + L < n) jumlah += perlu[i + L];
    if (i - L - 1 >= 0) jumlah -= perlu[i - L - 1];
    const a = jumlah / (Math.min(n - 1, i + L) - Math.max(0, i - L) + 1);
    for (const k of [2 * i, 2 * i + 1]) x[k] = Math.round(x[k] * g * a * 32767);
  }
  writeFileSync(keluar, Buffer.concat([b.subarray(0, awal), Buffer.from(x.buffer)]));
  console.log(`master: +${NAIK_DB} dB, limiter menyentuh ${kena} dari ${n} sampel (${((100 * kena) / n).toFixed(3)}%)`);
};

mkdirSync('out', {recursive: true});
const gambar = 'out/.gambar.mp4';
if (!arg.has('--pakai-gambar') || !existsSync(gambar)) jalan('render', 'SeninTerakhir', gambar, '--muted', '--x264-preset=slow');

const versi = arg.has('--semua') ? [true, false] : [!arg.has('--tanpa-sfx')];
for (const sfx of versi) {
  const props = 'out/.props.json';
  writeFileSync(props, JSON.stringify({sfx}));
  jalan('render', 'Suara', 'out/.campur.wav', `--props=${props}`);
  master('out/.campur.wav', 'out/.master.wav');
  const hasil = `out/senin-terakhir${sfx ? '' : '-vo-saja'}.mp4`;
  jalan('ffmpeg', '-y', '-loglevel', 'error', '-i', gambar, '-i', 'out/.master.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', hasil);
  for (const f of [props, 'out/.campur.wav', 'out/.master.wav']) rmSync(f);
  console.log(`selesai → ${hasil}`);
}
