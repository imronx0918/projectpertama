import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Benang} from '../components/Benang';
import {Kartu, TUGAS} from '../components/Kartu';
import {Kinetik} from '../components/Kinetik';
import {Titik} from '../components/Titik';
import {campur, denyut, gerak, getar, jendela, jepit, kurva, pegas} from '../lib/anim';
import {riak} from '../lib/acak';
import {busur, hati, jelma, kusut, lurus, tali, titikDi, type Garis} from '../lib/bentuk';
import {KEPALA} from '../lib/kepala';
import {lintas} from '../lib/lintasan';
import {useDetik} from '../lib/waktu';
import {alfa, campurWarna} from '../lib/warna';
import {FONT, W} from '../theme';
import {BABAK, CUE, SAAT, UCAP, type Kata} from '../timeline';
import {TITIK_NIAT} from './S1Hook';

const NOTIF: readonly {teks: string; n?: string; x: number; y: number; r: number}[] = [
  {teks: 'Grup kantor', n: '99+', x: 96, y: 846, r: -5},
  {teks: 'Rapat 08.00', x: 636, y: 800, r: 4},
  {teks: 'Deadline!', n: '3', x: 112, y: 1396, r: 4},
  {teks: 'Email belum dibaca', n: '47', x: 520, y: 1482, r: -3},
  {teks: 'H-3 tutup buku', x: 612, y: 1330, r: 5},
  {teks: 'Missed call', n: '2', x: 94, y: 1130, r: -7},
];

const Notif: React.FC<{t: number}> = ({t}) => {
  const pergi = gerak(t, CUE.tumpuk - 0.44, CUE.tumpuk - 0.14, 0, 1, kurva.masuk);
  if (t < CUE.notif - 0.51 || pergi >= 1) return null;
  return (
    <>
      {NOTIF.map((q, i) => {
        const at = CUE.notif - 0.3 + i * 0.11;
        const p = pegas(t, at, 330, 17);
        const g = t > at ? riak(t * 9 + i * 7, i) * 5 : 0;
        return (
          <div
            key={q.teks}
            style={{
              position: 'absolute', left: q.x, top: q.y, display: 'flex', alignItems: 'center', gap: 14, padding: '17px 26px', borderRadius: 26,
              background: 'linear-gradient(170deg,#3A5054,#2A3D41)', border: '1.5px solid rgba(200,220,215,.2)', boxShadow: '0 18px 36px rgba(0,6,8,.5)',
              fontFamily: FONT.sans, fontWeight: 650, fontSize: 35, color: '#E3ECE6', letterSpacing: '-0.02em', whiteSpace: 'nowrap',
              opacity: jepit(p * 2) * (1 - pergi), transform: `translate(${g}px, ${g * 0.6 + pergi * 60}px) rotate(${q.r + g * 0.3}deg) scale(${p})`,
            }}
          >
            {q.teks}
            {q.n ? <span style={{background: W.bata, color: '#FFF4E8', borderRadius: 20, fontSize: 28, fontWeight: 800, padding: '3px 13px'}}>{q.n}</span> : null}
          </div>
        );
      })}
    </>
  );
};

const JATUH = [-0.02, 0.2, 0.4, 0.6, 0.76, 0.9].map((d) => CUE.tumpuk + d);

/** Kepala siluet + tumpukan kartu yang menekannya turun. */
const Kepala: React.FC<{t: number; dy: number}> = ({t, dy}) => {
  const naik = gerak(t, SAAT.rame[0] - 0.25, SAAT.rame[0] + 0.55, 0, 1, kurva.keluar);
  if (naik <= 0 || t > CUE.cincin + 0.59) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible', opacity: jepit(naik * 1.6)}}>
      <defs>
        <linearGradient id="kpl" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#30454A" />
          <stop offset="0.55" stopColor="#1B2A2E" />
          <stop offset="1" stopColor="#0C1417" />
        </linearGradient>
        <linearGradient id="kplTepi" x1="1" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor="#C6DAD3" stopOpacity={0.95} />
          <stop offset="0.55" stopColor="#8FA6A3" stopOpacity={0.35} />
          <stop offset="1" stopColor="#8FA6A3" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g transform={`translate(150 ${800 + dy + (1 - naik) * 560}) scale(1.06 1.12)`}>
        <path d={KEPALA} fill="url(#kpl)" />
        <path d={KEPALA} fill="none" stroke="url(#kplTepi)" strokeWidth={3.4} />
      </g>
    </svg>
  );
};

const Tumpukan: React.FC<{t: number; dasar: number}> = ({t, dasar}) => {
  if (t < CUE.tumpuk - 0.31 || t > CUE.cincin + 0.63) return null;
  const runtuh = Math.max(0, t - CUE.cincin);
  return (
    <>
      {JATUH.map((at, i) => {
        const p = jepit((t - at + 0.17) / 0.17) ** 2;
        if (p <= 0) return null;
        const w = [430, 380, 460, 350, 420, 390][i];
        const x = 520 - w / 2 + [0, 34, -26, 22, -36, 14][i];
        const y = dasar - 78 * (i + 1) + getar(t, at, 6, 11) * 12;
        const arah = i % 2 ? 1 : -1;
        return (
          <Kartu
            key={at} teks={TUGAS[i]} w={w} h={74} ukuran={31}
            style={{left: x + arah * runtuh * (260 + i * 70), top: campur(Math.max(600, y - 300), y, p) + runtuh ** 2 * (3800 + i * 300), opacity: jepit(p * 2.2), transform: `rotate(${[-2.5, 3, -1.5, 4, -4, 2.5][i] + arah * runtuh * 120}deg) scale(${campur(1.35, 1, p)})`}}
          />
        );
      })}
    </>
  );
};

/** "ketinggalan." — huruf-hurufnya tercecer, yang paling belakang datang paling telat. */
const Tercecer: React.FC<{t: number; kata: Kata; y: number; keluar: number}> = ({t, kata, y, keluar}) => {
  const [teks, at] = kata;
  const pk = gerak(t, keluar, keluar + 0.25, 0, 1, kurva.masuk);
  return (
    <div data-qa="ketinggalan" style={{position: 'absolute', left: 130, top: y, fontFamily: FONT.sans, fontWeight: 800, fontSize: 138, letterSpacing: '-0.045em', lineHeight: 1.08, color: W.krem, whiteSpace: 'nowrap', opacity: 1 - pk, transform: `translateX(${pk * 90}px)`}}>
      {teks.split('').map((h, i) => {
        const p = pegas(t, at - 0.05 + i * i * 0.0031, 260, 24);
        return (
          <span key={i} style={{display: 'inline-block', opacity: jepit(p * 1.6), transform: `translateX(${(1 - p) * -(70 + i * 13)}px) skewX(${(1 - p) * -22}deg)`}}>{h}</span>
        );
      })}
    </div>
  );
};

const Jam: React.FC<{t: number}> = ({t}) => {
  const o = jendela(t, SAAT.siang[0] - 0.07, CUE.hatiDigambar + 0.03, 0.45, 0.35);
  if (o <= 0) return null;
  const ganti = gerak(t, SAAT.siang[3] - 0.08, SAAT.siang[3] + 0.2, 0, 1, kurva.halus);
  const digit: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
  return (
    <div style={{position: 'absolute', left: 130, width: 820, top: 812, opacity: o, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 250, fontSize: 250, letterSpacing: '-0.055em', lineHeight: 1, color: alfa(W.krem, 0.92), fontVariantNumeric: 'tabular-nums'}}>
      07<span style={{opacity: 0.35 + 0.65 * Math.abs(Math.cos(t * Math.PI))}}>.</span>1
      <span style={{display: 'inline-block', position: 'relative', width: '0.6em', height: '1em', overflow: 'hidden', verticalAlign: 'bottom'}}>
        <span style={{...digit, transform: `translateY(${-ganti * 100}%)`}}>3</span>
        <span style={{...digit, transform: `translateY(${(1 - ganti) * 100}%)`}}>4</span>
      </span>
    </div>
  );
};

/** Isi hati seperti baterai yang tinggal sedikit. */
const IsiHati: React.FC<{t: number}> = ({t}) => {
  const o = jendela(t, CUE.hatiDigambar + 0.36, CUE.benangLunglai + 0.25, 0.24, 0.35);
  if (o <= 0) return null;
  const level = campur(0.62, 0.13, gerak(t, SAAT.capek[3] - 0.5, SAAT.capek[3] + 0.35, 0, 1, kurva.halus));
  const kedip = t > SAAT.capek[3] + 0.21 ? 0.55 + 0.45 * Math.sign(Math.sin((t - SAAT.capek[3] - 0.2) * 17)) : 1;
  const atas = 1320 - level * 470;
  let gel = `M200 ${atas}`;
  for (let x = 200; x <= 880; x += 20) gel += `L${x} ${(atas + Math.sin(x * 0.018 + t * 5) * 9).toFixed(1)}`;
  const g = hati(540, 1090, 15.6);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: o}}>
      <clipPath id="hatiKlip"><path d={`M${g.map((q) => q.join(' ')).join('L')}Z`} /></clipPath>
      <g clipPath="url(#hatiKlip)">
        <rect x={200} y={800} width={680} height={560} fill={alfa('#0B1316', 0.55)} />
        <path d={`${gel}L880 1400L200 1400Z`} fill={campurWarna(W.emas, W.bata, gerak(t, SAAT.capek[3] - 0.4, SAAT.capek[3] + 0.25))} opacity={0.82 * (0.7 + 0.3 * kedip)} />
      </g>
      <text x={540} y={1120} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={104} letterSpacing="-4" fill={W.krem} opacity={0.7 + 0.3 * kedip}>
        {Math.round(level * 100 - 4)}%
      </text>
    </svg>
  );
};

/** Bentuk benang sepanjang babak 2 (dipakai juga oleh babak 3 agar sambungannya mulus). */
export const benangBlues = (t: number, dy = 0): Garis => {
  const gerakKusut = t * 1.7;
  const a = kusut(512, 1064 + dy, 172, gerakKusut);
  const cincin = busur(540, 1100, 246, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2);
  const lint = lurus(-60, 1130, 1140, 1130);
  const ufuk = lurus(-60, 1300, 1140, 1300);
  const jantung = hati(540, 1090, 15.6);
  const lunglai = tali(-60, 1140, 1240, 250 + Math.sin(t * 2.2) * 8);
  let g = jelma(a, cincin, gerak(t, CUE.cincin, CUE.cincin + 0.42, 0, 1, kurva.halus));
  g = jelma(g, lint, gerak(t, CUE.lintasan, CUE.lintasan + 0.34, 0, 1, kurva.halus));
  g = jelma(g, ufuk, gerak(t, CUE.cakrawalaRedup, CUE.cakrawalaRedup + 0.6, 0, 1, kurva.halus));
  g = jelma(g, jantung, gerak(t, CUE.hatiDigambar, CUE.hatiDigambar + 0.45, 0, 1, kurva.halus));
  return jelma(g, lunglai, gerak(t, CUE.benangLunglai, CUE.benangLunglai + 0.55, 0, 1, kurva.halus));
};

const LINTASAN_LAIN = new Array(8).fill(0).map((_, i) => ({
  y: 1130 + [-150, -96, -48, 52, 104, 158, -196, 206][i], at: CUE.lintasan + 0.06 + [0, 0.13, 0.3, 0.08, 0.24, 0.4, 0.48, 0.55][i], r: [17, 22, 15, 24, 17, 20, 13, 14][i],
}));

export const S2Blues: React.FC = () => {
  const t = useDetik();
  // beban menekan kepala: tiap kartu mendarat, kepala turun sedikit
  const tekan = JATUH.reduce((v, at) => v + pegas(t, at, 260, 15) * 26, 0);
  const jatuhKepala = Math.max(0, t - CUE.cincin) ** 2 * 5200;
  const turunAwal = gerak(t, CUE.tumpuk - 0.5, CUE.tumpuk - 0.05, 0, 176, kurva.halus);
  const dy = turunAwal + tekan;

  const g = benangBlues(t, dy);
  const persen = 0.64 + 0.03 * jendela(t, SAAT.belumKelar[2] - 0.05, SAAT.belumKelar[2] + 0.19, 0.12, 0.1) + 0.018 * jendela(t, SAAT.belumKelar[2] + 0.27, SAAT.belumKelar[2] + 0.47, 0.08, 0.1);
  const tulis = gerak(t, CUE.coretMulai, CUE.tumpuk, 0, 1, (p) => p ** 1.5);
  const sampai = t < CUE.cincin ? tulis : campur(1, persen, gerak(t, CUE.cincin, CUE.cincin + 0.4, 0, 1, kurva.halus)) + (1 - persen) * gerak(t, CUE.lintasan, CUE.lintasan + 0.3, 0, 1, kurva.halus);
  const ujung = titikDi(g, sampai);

  // titik emas mengikuti ujung benang; di luar itu punya jalurnya sendiri
  const awal = lintas(t, [[SAAT.jujur[0] - 0.15, TITIK_NIAT.x, TITIK_NIAT.y - 32], [SAAT.jujur[0] + 0.05, 566, 808, 60], [SAAT.jujur[0] + 0.75, 566, 808], [CUE.coretMulai, 566, 1064, 150]]);
  let px = t < CUE.coretMulai ? awal.x : ujung[0];
  let py = t < CUE.coretMulai ? awal.y : ujung[1];
  if (t > CUE.lintasan) {
    const ke = gerak(t, CUE.lintasan, CUE.lintasan + 0.35, 0, 1, kurva.halus);
    px = campur(px, 236 + gerak(t, SAAT.ketinggalan[2] - 0.09, SAAT.ketinggalan[2] + 0.91, 0, 60, kurva.linear), ke);
    py = campur(py, 1130, ke);
    const ke2 = gerak(t, CUE.cakrawalaRedup, CUE.cakrawalaRedup + 0.75, 0, 1, kurva.halus);
    px = campur(px, 540, ke2);
    py = campur(py, 1296, ke2);
    const ke3 = gerak(t, CUE.hatiDigambar, CUE.hatiDigambar + 0.4, 0, 1, kurva.halus);
    py = campur(py, 1236, ke3);
    const ke4 = gerak(t, CUE.benangLunglai, CUE.benangLunglai + 0.6, 0, 1, kurva.halus);
    py = campur(py, 1240 + 250 - 14, ke4);
  }
  const gugup = t > SAAT.belumKelar[2] - 0.32 && t < CUE.lintasan + 0.01 ? riak(t * 26, 3) * 5 : t > SAAT.ketinggalan[2] - 0.18 && t < SAAT.ketinggalan[2] + 0.9 ? riak(t * 22, 5) * 4 : 0;
  const redupTitik = t < CUE.hatiDigambar - 0.03 ? 1 : campur(1, 0.32, gerak(t, CUE.hatiDigambar + 0.18, CUE.hatiDigambar + 1.28));
  const kecil = t < SAAT.jujur[0] + 0.04 ? 32 : t < CUE.coretMulai ? 20 : t < CUE.cincin - 0.03 ? 15 : t < CUE.cakrawalaRedup - 0.01 ? 24 : campur(24, 40, gerak(t, CUE.cakrawalaRedup, CUE.cakrawalaRedup + 0.7)) * (t > CUE.hatiDigambar - 0.01 ? campur(1, 0.5, gerak(t, CUE.hatiDigambar - 0.02, CUE.hatiDigambar + 0.38)) : 1);
  const warnaBenang = campurWarna('#DCE8E2', '#9DB0AE', gerak(t, CUE.hatiDigambar + 0.18, CUE.hatiDigambar + 1.48));

  const oper = t >= BABAK.istimewa.dari - 1e-3; // mulai sini benang & titik digambar babak 3

  const gelembung = pegas(t, SAAT.jujur[0] - 0.05, 300, 19);
  const pergiG = gerak(t, SAAT.rame[0] - 0.38, SAAT.rame[0] - 0.08, 0, 1, kurva.masuk);

  return (
    <AbsoluteFill>
      <Kepala t={t} dy={dy + jatuhKepala} />

      <Benang garis={g} sampai={jepit(sampai)} warna={warnaBenang} tebal={t < CUE.cincin ? 5 : campur(5, 9, gerak(t, CUE.cincin, CUE.cincin + 0.4)) - gerak(t, CUE.lintasan, CUE.lintasan + 0.3) * 4} pijar={0.28} o={t < CUE.coretMulai || oper ? 0 : 1} />
      <Tumpukan t={t} dasar={800 + dy + 92} />
      <Notif t={t} />

      {/* "Jujur deh," sebagai gelembung chat */}
      {gelembung > 0 && pergiG < 1 ? (
        <div
          data-qa="JUJUR"
          style={{
            position: 'absolute', left: 130, top: 800, padding: '34px 50px 40px', borderRadius: '58px 58px 58px 16px', background: 'linear-gradient(165deg,#F9F3E6,#E9E1CD)', boxShadow: '0 30px 60px rgba(0,8,8,.45)',
            transform: `translateY(${pergiG * -120}px) scale(${gelembung}) rotate(${(1 - gelembung) * -8}deg)`, transformOrigin: '0% 100%', opacity: 1 - pergiG,
          }}
        >
          <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 96, letterSpacing: '-0.04em', lineHeight: 1.05, color: '#152427', whiteSpace: 'nowrap', display: 'flex', gap: '0.24em'}}>
            {UCAP.jujur.map(([k, at]) => (
              <span key={k} style={{opacity: jepit((t - at + 0.06) / 0.1), transform: `translateY(${(1 - pegas(t, at - 0.06, 260, 20)) * 26}px)`}}>{k}</span>
            ))}
          </div>
        </div>
      ) : null}

      <Kinetik
        kata={UCAP.rame} baris={[3, 3, 3]} y={330} ukuran={88} skalaKuat={1.24} jarakBaris={1.14} warna={W.krem} warnaAksen={W.emas} warnaKuat="#FFD9A0" sebelum={UCAP.numpuk} durasiKeluar={0.26}
        tingkah={(tt, at, i) => (i === 7 && tt > at ? {transform: `translate(${riak(tt * 24, 1) * 6}px, ${riak(tt * 27, 2) * 5}px) rotate(${riak(tt * 19, 3) * 3}deg)`} : undefined)}
      />

      <Kinetik
        kata={UCAP.numpuk} baris={[2, 2]} y={330} ukuran={104} skalaKuat={1.18} warna={W.krem} warnaAksen={W.emas} sebelum={UCAP.belumKelar} durasiKeluar={0.2}
        tingkah={(tt, at, i) => (i === 3 ? {transform: `scaleY(${1 - 0.2 * denyut(tt, at + 0.14, 0.05, 0.16)}) translateY(${(1 - pegas(tt, at - 0.05, 420, 24)) * -90}px)`, transformOrigin: '50% 100%'} : undefined)}
      />

      {/* target yang tak kunjung penuh */}
      {t > CUE.cincin && t < SAAT.ketinggalan[2] - 0.1 ? (
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: jendela(t, CUE.cincin + 0.3, CUE.lintasan + 0.14, 0.25, 0.18)}}>
          <circle cx={540} cy={1100} r={246} fill="none" stroke={alfa('#CFE0DA', 0.13)} strokeWidth={9} />
          <text x={540} y={1152} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={150} letterSpacing="-7" fill={W.krem} transform={`translate(${gugup * 0.5} 0)`}>{Math.round(persen * 100)}%</text>
        </svg>
      ) : null}
      <Kinetik
        kata={UCAP.belumKelar} baris={[1, 2]} y={330} ukuran={104} skalaKuat={1.18} warna={W.krem} warnaAksen={W.emas} sebelum={UCAP.ketinggalan} durasiKeluar={0.18}
        tingkah={(tt, at, i) => (i === 2 && tt > at ? {transform: `translateX(${riak(tt * 30, 8) * 5 * jepit(1.2 - (tt - at) * 1.6)}px)`} : undefined)}
      />

      {/* yang lain melesat, titik kita tertinggal */}
      {t > CUE.lintasan + 0.03 && t < SAAT.siang[0] + 0.07 ? (
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {LINTASAN_LAIN.map((l, i) => {
            const x = -80 + Math.max(0, t - l.at) ** 1.55 * 2100 + Math.max(0, t - l.at) * 420;
            const L = 90 + Math.max(0, t - l.at) * 420;
            return (
              <g key={i} opacity={t > l.at ? 0.85 : 0}>
                <rect x={x - L} y={l.y - l.r * 0.32} width={L} height={l.r * 0.64} rx={l.r * 0.32} fill="url(#ekor)" />
                <circle cx={x} cy={l.y} r={l.r} fill="#C9DAD4" />
              </g>
            );
          })}
          <defs><linearGradient id="ekor"><stop offset="0" stopColor="#C9DAD4" stopOpacity={0} /><stop offset="1" stopColor="#C9DAD4" stopOpacity={0.6} /></linearGradient></defs>
        </svg>
      ) : null}
      <Kinetik kata={UCAP.ketinggalan.slice(0, 2)} baris={[2]} y={330} ukuran={104} warna={W.krem} warnaAksen={W.emas} sebelum={UCAP.siang} durasiKeluar={0.24} />
      {t > SAAT.ketinggalan[2] - 0.08 && t < SAAT.siang[0] - 0.03 ? <Tercecer t={t} kata={UCAP.ketinggalan[2]} y={442} keluar={SAAT.siang[0] - 0.3} /> : null}

      <Jam t={t} />
      <Kinetik kata={UCAP.siang} baris={[2, 2]} y={330} ukuran={104} warna={W.krem} warnaAksen={W.emas} sebelum={UCAP.capek} durasiKeluar={0.22} />

      <IsiHati t={t} />
      <Kinetik
        kata={UCAP.capek} baris={[2, 2]} y={330} ukuran={104} skalaKuat={1.36} warna={W.krem} warnaAksen={W.emas} warnaKuat="#F1E6D0" keluar={CUE.benangLunglai + 0.12} durasiKeluar={0.3}
        tingkah={(tt, at, i) => {
          if (i !== 3) return undefined;
          const j = gerak(tt, at + 0.16, at + 0.75, 0, 1, (p) => 1 - Math.cos(p * Math.PI * 2.2) * (1 - p) ** 1.6);
          return {transform: `rotate(${j * 9}deg) translateY(${j * 10}px)`, transformOrigin: '2% 60%'};
        }}
      />

      <Titik x={px + gugup} y={py} r={kecil} cahaya={redupTitik} o={t > SAAT.jujur[0] - 0.17 && !oper ? campur(0.45, 1, redupTitik) : 0} />
    </AbsoluteFill>
  );
};
