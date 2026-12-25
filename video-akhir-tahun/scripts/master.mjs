// Mastering: (1) volume dinaikkan ke kerasnya video TikTok/Reels pada umumnya, (2) ukuran berkas dijaga di bawah batas unggah.
// Tempo, potongan, dan isi gambar tidak disentuh.
// node scripts/master.mjs <masuk.mp4> <keluar.mp4> [targetLUFS=-16] [maksMB=70]      (butuh ffmpeg terpasang)
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [masuk, keluar, target = '-16', maksMB = '70'] = process.argv.slice(2);
if (!masuk || !keluar || masuk === keluar) { console.error('Pakai: node scripts/master.mjs <masuk.mp4> <keluar.mp4> [targetLUFS] [maksMB]'); process.exit(1); }
const jalankan = (alat, a) => { const r = spawnSync(alat, a, { encoding: 'utf8' }); if (r.status !== 0) { console.error(r.stderr?.slice(-800) ?? r.error); process.exit(1); } return r; };
const ff = (...a) => jalankan('ffmpeg', ['-hide_banner', '-nostats', '-y', ...a]).stderr;
const ukur = (berkas, filter = '') => { const s = ff('-i', berkas, '-vn', '-af', `${filter}ebur128=peak=true:framelog=quiet`, '-f', 'null', '-'); return { lufs: Number(s.match(/I:\s+(-?[\d.]+) LUFS/g).at(-1).match(/-?[\d.]+/)[0]), puncak: Number(s.match(/Peak:\s+(-?[\d.]+) dBFS/).at(1)) }; };

// ── volume ──
// limiter dijalankan pada 192 kHz supaya puncak antar-sampel ikut terjaga; latency=1 = tanpa pergeseran waktu
const rantai = (g) => `aresample=192000,volume=${g.toFixed(2)}dB,alimiter=limit=${(10 ** (-1.8 / 20)).toFixed(4)}:attack=4:release=70:level=0:latency=1,aresample=48000`;
const awal = ukur(masuk);
let g = Number(target) - awal.lufs;
for (let i = 0; i < 3; i++) g += Number(target) - ukur(masuk, `${rantai(g)},`).lufs; // limiter sedikit menurunkan kerasnya, jadi disetel ulang

// ── gambar: disalin apa adanya kalau sudah cukup kecil; kalau tidak, dikompres dua tahap supaya pas di bawah batas ──
const KBPS_SUARA = 256;
const mb = (berkas) => statSync(berkas).size / 1e6;
const catatan = mkdtempSync(join(tmpdir(), 'master-'));
let gambar = ['-c:v', 'copy'];
if (mb(masuk) > Number(maksMB)) {
  const durasi = Number(jalankan('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', masuk]).stdout);
  const kbps = Math.floor((Number(maksMB) * 8000 * 0.985) / durasi - KBPS_SUARA);
  // aq-mode=3 memberi jatah lebih untuk area gelap, supaya gradasi malam di awal video tidak berpita
  const x264 = ['-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '60', '-b:v', `${kbps}k`, '-maxrate', `${Math.round(kbps * 2.2)}k`, '-bufsize', `${kbps * 3}k`,
    '-x264-params', 'aq-mode=3', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-passlogfile', join(catatan, 'x264')];
  ff('-i', masuk, '-map', '0:v:0', ...x264, '-pass', '1', '-an', '-f', 'null', '-');
  gambar = [...x264, '-pass', '2'];
}
ff('-i', masuk, '-map', '0:v:0', '-map', '0:a:0', ...gambar, '-af', rantai(g), '-c:a', 'aac', '-b:a', `${KBPS_SUARA}k`, '-ar', '48000', '-movflags', '+faststart', keluar);
rmSync(catatan, { recursive: true });

const akhir = ukur(keluar);
console.log(`volume ${g >= 0 ? '+' : ''}${g.toFixed(1)} dB: ${awal.lufs} LUFS (puncak ${awal.puncak}) -> ${akhir.lufs} LUFS (puncak ${akhir.puncak} dBTP)`);
console.log(`ukuran ${mb(masuk).toFixed(1)} MB -> ${mb(keluar).toFixed(1)} MB${gambar[1] === 'copy' ? ' (gambar disalin apa adanya)' : ''}`);
