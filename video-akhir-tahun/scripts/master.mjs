// Mastering volume: naikkan ke kerasnya video TikTok/Reels pada umumnya. HANYA volume; tempo, potongan & gambar tidak disentuh.
// node scripts/master.mjs <masuk.mp4> <keluar.mp4> [targetLUFS=-16]      (butuh ffmpeg terpasang)
import { spawnSync } from 'node:child_process';
const [masuk, keluar, target = '-16'] = process.argv.slice(2);
if (!masuk || !keluar || masuk === keluar) { console.error('Pakai: node scripts/master.mjs <masuk.mp4> <keluar.mp4> [targetLUFS]'); process.exit(1); }
const ff = (...a) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...a], { encoding: 'utf8' }); if (r.status !== 0) { console.error(r.stderr?.slice(-800) ?? r.error); process.exit(1); } return r.stderr; };
const ukur = (berkas, filter = '') => { const s = ff('-i', berkas, '-vn', '-af', `${filter}ebur128=peak=true:framelog=quiet`, '-f', 'null', '-'); return { lufs: Number(s.match(/I:\s+(-?[\d.]+) LUFS/g).at(-1).match(/-?[\d.]+/)[0]), puncak: Number(s.match(/Peak:\s+(-?[\d.]+) dBFS/).at(1)) }; };
// limiter dijalankan pada 192 kHz supaya puncak antar-sampel ikut terjaga; latency=1 = tanpa pergeseran waktu
const rantai = (g) => `aresample=192000,volume=${g.toFixed(2)}dB,alimiter=limit=${(10 ** (-1.8 / 20)).toFixed(4)}:attack=4:release=70:level=0:latency=1,aresample=48000`;
const awal = ukur(masuk);
let g = Number(target) - awal.lufs;
for (let i = 0; i < 3; i++) g += Number(target) - ukur(masuk, `${rantai(g)},`).lufs; // limiter sedikit menurunkan kerasnya, jadi disetel ulang
ff('-i', masuk, '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'copy', '-af', rantai(g), '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', keluar);
const akhir = ukur(keluar);
console.log(`volume ${g >= 0 ? '+' : ''}${g.toFixed(1)} dB: ${awal.lufs} LUFS (puncak ${awal.puncak}) -> ${akhir.lufs} LUFS (puncak ${akhir.puncak} dBTP)`);
