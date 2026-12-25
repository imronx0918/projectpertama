import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Benang} from '../components/Benang';
import {TITIK_NUN} from '../components/HadisArab';
import {Kartu} from '../components/Kartu';
import {Kinetik} from '../components/Kinetik';
import {Riak, Titik} from '../components/Titik';
import {campur, denyut, gerak, getar, jendela, jepit, kurva, pegas} from '../lib/anim';
import {khatam, tali, titikDi} from '../lib/bentuk';
import {lintas} from '../lib/lintasan';
import {energi, useDetik} from '../lib/waktu';
import {alfa, campurWarna} from '../lib/warna';
import {FONT, W} from '../theme';
import {CUE, SAAT, UCAP} from '../timeline';
import {Y_TALI} from './S3Hadis';

/** Orang lain yang "selalu lebih tinggi": tiang-tiang pembanding. */
const TIANG = [
  {x: 214, h: 92, r: 24}, {x: 356, h: 268, r: 34}, {x: 500, h: 180, r: 30}, {x: 648, h: 392, r: 44}, {x: 800, h: 316, r: 38}, {x: 916, h: 214, r: 30},
];

const Pembanding: React.FC<{t: number}> = ({t}) => {
  if (t < CUE.pilar - 0.1 || t > CUE.kartuJatuh + 0.26) return null;
  const turun = gerak(t, CUE.kartuJatuh - 0.33, CUE.kartuJatuh, 0, 1, kurva.masuk);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="tiang" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8D968C" stopOpacity={0.9} /><stop offset="1" stopColor="#4A544E" stopOpacity={0.25} /></linearGradient>
        <radialGradient id="kepalaTiang" cx="0.36" cy="0.3"><stop offset="0" stopColor="#E9E6D8" /><stop offset="1" stopColor="#8B948B" /></radialGradient>
      </defs>
      {TIANG.slice(1).map((q, i) => {
        const p = pegas(t, CUE.pilar + i * 0.085, 150, 16) * (1 - turun);
        const h = q.h * p + (p > 0.9 ? 16 * gerak(t, CUE.kejar + i * 0.05, CUE.kejar + 0.9, 0, 1, kurva.halus) : 0);
        return (
          <g key={q.x} opacity={jepit(p * 3)}>
            <rect x={q.x - 27} y={Y_TALI - h} width={54} height={h} rx={12} fill="url(#tiang)" />
            <circle cx={q.x} cy={Y_TALI - h - q.r - 7} r={q.r} fill="url(#kepalaTiang)" />
          </g>
        );
      })}
    </svg>
  );
};

/** Lencana pengakuan yang selalu lepas dari jangkauan. */
const Pengakuan: React.FC<{t: number}> = ({t}) => {
  const o = jendela(t, SAAT.pengakuan[5] - 0.02, CUE.kartuJatuh - 0.1, 0.18, 0.22);
  if (o <= 0) return null;
  const lompat = gerak(t, CUE.kejar + 0.26, CUE.kejar + 0.5) * 74 + gerak(t, CUE.kejar + 0.68, CUE.kejar + 0.92) * 96;
  const n = Math.round(gerak(t, CUE.kejar + 0.1, CUE.kejar + 1.1, 3, 128, kurva.lembut));
  return (
    <div style={{position: 'absolute', left: 130, top: 930 - lompat, opacity: o, transform: `rotate(${-5 + Math.sin(t * 7) * 2}deg) scale(${pegas(t, SAAT.pengakuan[5] - 0.02, 300, 17)})`, transformOrigin: '30% 100%', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 26px 14px 20px', borderRadius: 40, background: '#E9E4D2', boxShadow: '0 18px 34px rgba(0,8,8,.45)', fontFamily: FONT.sans, fontWeight: 800, fontSize: 40, color: '#26302D', fontVariantNumeric: 'tabular-nums'}}>
      <svg width={40} height={38} viewBox="0 0 40 38"><path d="M20 35C8 26 2 19 2 11.5C2 5.8 6.4 2 11.4 2C15 2 18.2 4 20 7.2C21.8 4 25 2 28.6 2C33.6 2 38 5.8 38 11.5C38 19 32 26 20 35Z" fill={W.bata} /></svg>
      {n}
    </div>
  );
};

/** Tiga bandul: lelah, belajar, hal sederhana — semuanya duduk di benang yang sama. */
const IKON: Record<string, React.ReactNode> = {
  lelah: (
    <>
      <path d="M0 -40C14 -18 27 -4 27 13C27 28 15 39 0 39C-15 39 -27 28 -27 13C-27 -4 -14 -18 0 -40Z" />
      <path d="M-14 14C-14 23 -8 28 0 29" />
    </>
  ),
  belajar: (
    <>
      <path d="M0 -20C-12 -31 -30 -33 -44 -29V24C-30 20 -12 22 0 33C12 22 30 20 44 24V-29C30 -33 12 -31 0 -20Z" />
      <path d="M0 -20V33" />
      <path d="M-32 -14C-25 -15 -18 -13 -12 -10M-32 2C-25 1 -18 3 -12 6M32 -14C25 -15 18 -13 12 -10M32 2C25 1 18 3 12 6" />
    </>
  ),
  sederhana: (
    <>
      <path d="M-33 -8H23V12C23 27 11 35 -5 35C-21 35 -33 27 -33 12Z" />
      <path d="M23 -2C36 -5 42 3 38 12C35 19 28 20 22 19" />
      <path d="M-18 -20C-22 -28 -13 -31 -17 -40M-2 -20C-6 -28 3 -31 -1 -40" />
    </>
  ),
};

const BANDUL = [
  {k: 'lelah', u: 0.2255, ke: 0},
  {k: 'belajar', u: 0.5, ke: 1},
  {k: 'sederhana', u: 0.7745, ke: 2},
] as const;

export const S4Perspektif: React.FC = () => {
  const t = useDetik();
  const e = energi(t);
  const pagi = gerak(t, CUE.fajar - 0.35, CUE.fajar + 0.75, 0, 1, kurva.halus);

  // ——— tali/benang ———
  const lebar = gerak(t, CUE.redup - 0.12, CUE.redup + 0.53, 0, 1, kurva.halus);
  const x0 = campur(300, -60, lebar);
  const x1 = campur(780, 1140, lebar);
  const hentak = 34 * getar(t, CUE.kartuMendarat, 3.4, 5);
  const beban = gerak(t, CUE.kartuMendarat, CUE.kartuMendarat + 0.35) * 60 + gerak(t, CUE.melorot, CUE.melorot + 0.88, 0, 1, kurva.lembut) * 262;
  const terangkat = gerak(t, CUE.titikMasuk + 0.05, CUE.fajar + 0.8, 0, 1, kurva.halus);
  const injak = BANDUL.reduce((v, b) => v + 26 * getar(t, CUE.bandul[b.ke] + 0.16, 2.6, 4.2), 0);
  const naikLengkung = -104 * gerak(t, CUE.melengkung, CUE.melengkung + 1.0, 0, 1, kurva.halus) - 12 * gerak(t, CUE.fajar + 0.55, CUE.melengkung - 0.12, 0, 1, kurva.halus);
  const turun = (hentak + beban) * (1 - terangkat) + injak + naikLengkung + 20 * getar(t, CUE.fajar + 0.55, 1.6, 2.2) * -1;
  const lepas = gerak(t, SAAT.panik[0] - 0.33, SAAT.panik[0] + 0.09, 0, 1, kurva.halus);
  const g = tali(x0, x1, Y_TALI, turun, 0.5);
  const tengah = titikDi(g, 0.5);

  // ——— kartu kecil yang terasa berat ———
  const jatuh = gerak(t, CUE.kartuJatuh, CUE.kartuMendarat, 0, 1, (p) => p * p);
  const pijar = gerak(t, CUE.titikMasuk, CUE.titikMasuk + 0.6);
  const kartuPergi = gerak(t, SAAT.lelahmu[0] - 0.43, SAAT.lelahmu[0] + 0.02, 0, 1, kurva.masuk);
  const kartuAda = t > CUE.kartuJatuh - 0.02 && kartuPergi < 1;
  const melayang = terangkat * 46;
  const ky = campur(640, tengah[1] - 100, jatuh) - melayang;
  const remas = denyut(t, CUE.kartuMendarat, 0.04, 0.12);

  // ——— titik emas ———
  const takut = gerak(t, CUE.pilar - 0.1, CUE.pilar + 0.65, 0, 1, kurva.halus);
  const xMula = TIANG[0].x;
  const pos = lintas(t, [
    [CUE.redup - 0.12, TITIK_NUN.x, TITIK_NUN.y], [CUE.redup + 0.56, xMula, Y_TALI - 26, 150],
    [CUE.kejar + 0.22, xMula, Y_TALI - 26], [CUE.kejar + 0.52, xMula + 4, Y_TALI - 26, 165], [CUE.kejar + 0.66, xMula + 4, Y_TALI - 26], [CUE.kejar + 1, xMula + 10, Y_TALI - 26, 205],
    [CUE.kartuJatuh - 0.25, xMula + 10, Y_TALI - 26], [CUE.kartuJatuh + 0.05, 70, 760, 60], [CUE.kartuJatuh + 0.07, 540, 420], [CUE.titikTurun, 540, 566], [CUE.titikMasuk, 540 - 126, ky + 48],
  ], kurva.halus);
  const titikAda = t < CUE.kartuJatuh + 0.04 ? jepit((t - CUE.redup + 0.12) / 0.14) * (1 - gerak(t, CUE.kartuJatuh - 0.19, CUE.kartuJatuh + 0.03)) : jendela(t, CUE.titikTurun, CUE.titikMasuk + 0.12, 0.3, 0.12);
  const rTitik = t < CUE.kartuJatuh + 0.04 ? campur(24, 19, takut) : campur(30, 20, gerak(t, CUE.titikTurun + 0.55, CUE.titikMasuk));

  const goyang = 10 * getar(t, CUE.kartuMendarat, 9, 9) + 5 * getar(t, SAAT.berat[4] + 0.02, 7, 6);
  const warnaTali = campurWarna(campurWarna(campurWarna(W.emasTua, W.emas, 0.45), '#A9B4AC', gerak(t, CUE.redup + 0.48, CUE.redup + 1.18)), W.emasTua, pagi);
  const mekar = gerak(t, CUE.mekar - 0.05, CUE.mekar + 0.7);

  return (
    <AbsoluteFill style={{transform: `translateY(${goyang}px)`}}>
      {/* gelombang cahaya pagi menyebar dari kartu saat niat masuk */}
      {t > CUE.titikMasuk && t < SAAT.lelahmu[0] + 0.41 ? (
        <AbsoluteFill
          style={{
            opacity: jendela(t, CUE.titikMasuk, SAAT.lelahmu[0] - 0.18, 0.25, 0.85),
            background: `radial-gradient(circle at 540px ${ky + 50}px, rgba(255,248,230,.98) 0px, rgba(255,240,208,.9) ${gerak(t, CUE.titikMasuk, CUE.fajar + 0.65, 40, 900, kurva.halus)}px, rgba(255,234,190,0) ${gerak(t, CUE.titikMasuk, CUE.fajar + 0.65, 150, 1750, kurva.halus)}px)`,
          }}
        />
      ) : null}

      <Pembanding t={t} />
      <Benang garis={g} warna={warnaTali} tebal={campur(5, 6, lebar)} pijar={0.35 * (1 - pagi) + 0.12} o={1 - lepas} />
      <Pengakuan t={t} />

      {kartuAda ? (
        <Kartu
          teks="kerjaan kecil" w={332} h={96} ukuran={39} terang={gerak(t, CUE.titikMasuk, CUE.titikMasuk + 0.28)} pijar={pijar} centang={gerak(t, CUE.titikMasuk + 0.05, CUE.titikMasuk + 0.4)}
          style={{left: 540 - 166, top: ky, opacity: jepit((t - CUE.kartuJatuh) / 0.08) * (1 - kartuPergi), transform: `scale(${(1 + remas * 0.07) * (1 + kartuPergi * 0.5)}, ${(1 - remas * 0.15) * (1 + kartuPergi * 0.5)}) rotate(${Math.sin(t * 1.4) * 2.4 * terangkat}deg)`, transformOrigin: '50% 100%', filter: kartuPergi > 0 ? `blur(${kartuPergi * 8}px)` : undefined}}
        />
      ) : null}

      {/* bandul yang duduk di benang */}
      {t > SAAT.lelahmu[0] - 0.17 ? (
        <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible', opacity: 1 - lepas}}>
          <defs>
            <radialGradient id="cakram" cx="0.4" cy="0.32"><stop offset="0" stopColor="#FFFEF8" /><stop offset="0.7" stopColor="#FFF4DA" /><stop offset="1" stopColor="#F9DFA5" /></radialGradient>
            <radialGradient id="sinarBandul"><stop offset="0" stopColor={W.emas} stopOpacity={0.85} /><stop offset="0.5" stopColor={W.emas} stopOpacity={0.28} /><stop offset="1" stopColor={W.emas} stopOpacity={0} /></radialGradient>
          </defs>
          {BANDUL.map((b, i) => {
            const at = CUE.bandul[b.ke];
            const p = gerak(t, at - 0.12, at + 0.18, 0, 1, (q) => q * q);
            if (p <= 0) return null;
            const q = titikDi(g, b.u);
            const R = 106;
            const mendarat = denyut(t, at + 0.17, 0.05, 0.14);
            const melayang2 = mekar * 14 * Math.sin(t * 2 + i * 1.7) - mekar * 26;
            const y = campur(q[1] - 420, q[1] - R - 6, p) + melayang2;
            const nyala = denyut(t, at + 0.12, 0.08, 0.7);
            return (
              <g key={b.k} transform={`translate(${q[0]} ${y})`} opacity={jepit(p * 2.4)}>
                <circle r={R * (1.75 + e * 0.12 + mekar * 0.25)} fill="url(#sinarBandul)" opacity={0.32 + nyala * 0.5 + mekar * 0.45} />
                <g opacity={mekar}>
                  <path d={khatam(0, 0, R * (1.12 + 0.24 * mekar), 0.765, t * 0.14 * (i % 2 ? -1 : 1))} fill="none" stroke={W.emasTua} strokeWidth={2.6} opacity={0.75} />
                </g>
                <g transform={`scale(${1 + mendarat * 0.07} ${1 - mendarat * 0.1})`}>
                  <circle r={R} fill="url(#cakram)" stroke={W.emas} strokeWidth={4.5} />
                  <g fill="none" stroke={W.emerald} strokeWidth={5.4} strokeLinecap="round" strokeLinejoin="round" transform="scale(1.18)">{IKON[b.k]}</g>
                </g>
              </g>
            );
          })}
        </svg>
      ) : null}

      {BANDUL.map((b) => { const q = titikDi(g, b.u); return <Riak key={b.k} x={q[0]} y={q[1] - 112} p={gerak(t, CUE.mekar, CUE.mekar + 1.0)} maks={250} warna={W.emasTua} tebal={5} />; })}
      <Titik x={pos.x} y={pos.y} r={rTitik} cahaya={t < CUE.kartuJatuh + 0.04 ? campur(1, 0.55, takut) : 1} o={titikAda} gepeng={1 - 0.2 * (denyut(t, CUE.kejar + 0.52, 0.03, 0.08) + denyut(t, CUE.kejar + 1, 0.03, 0.08))} />

      {/* teks */}
      <Kinetik kata={UCAP.pengakuan.slice(0, 5)} baris={[3, 2]} y={330} ukuran={86} skalaKuat={1.0} jarakBaris={1.14} warna={W.krem} warnaAksen={W.emas} warnaKuat="#FFFFFF" sebelum={UCAP.pengakuan.slice(5)} durasiKeluar={0.2} />
      <Kinetik kata={UCAP.pengakuan.slice(5)} baris={[2, 1]} y={330} ukuran={94} skalaKuat={1.24} jarakBaris={1.1} warna={W.krem} warnaAksen={W.emas} warnaKuat="#FFFFFF" sebelum={UCAP.berat} durasiKeluar={0.22} />
      <Kinetik
        kata={UCAP.berat} baris={[3, 2]} y={330} ukuran={94} skalaKuat={1.62} jarakBaris={1.1} warna={W.krem} warnaAksen={W.emas} warnaKuat="#FFFFFF" sebelum={UCAP.ibadah} durasiKeluar={0.28}
        tingkah={(tt, at, i) => {
          if (i !== 4) return undefined;
          const j = gerak(tt, at - 0.05, at + 0.13, 0, 1, (p) => p * p); // hanya bergerak turun, supaya tidak menembus baris di atasnya
          const tekan = denyut(tt, at + 0.13, 0.04, 0.2);
          return {transform: `translateY(${10 * j + 14 * gerak(tt, at + 0.13, at + 0.6)}px) scale(${1 + tekan * 0.08}, ${1 - tekan * 0.24})`, transformOrigin: '0% 100%'};
        }}
      />
      <Kinetik kata={UCAP.ibadah.slice(0, 2)} baris={[2]} y={330} ukuran={86} warna={W.krem} warnaAksen={W.emas} keluar={CUE.fajar - 0.07} durasiKeluar={0.24} />
      <IbadahTeks t={t} />
      <Kinetik kata={UCAP.lelahmu} baris={[2, 3, 2]} y={330} ukuran={80} skalaKuat={1} jarakBaris={1.16} warna={W.emerald} warnaAksen={W.emasTua} warnaKuat={W.emeraldPekat} sebelum={UCAP.bernilai} durasiKeluar={0.24} />
      <Kinetik kata={UCAP.bernilai} baris={[2, 1]} y={330} ukuran={104} skalaAksen={2.0} warna={W.emerald} warnaAksen={W.emasTua} sebelum={UCAP.panik} durasiKeluar={0.26} />
    </AbsoluteFill>
  );
};

/** "diniatkan sebagai ibadah..." berganti warna dari krem ke emerald ketika langit berubah menjadi pagi. */
const IbadahTeks: React.FC<{t: number}> = ({t}) => {
  const pagi = gerak(t, CUE.fajar - 0.09, CUE.fajar + 0.07, 0, 1, kurva.halus);
  return (
    <Kinetik
      kata={UCAP.ibadah.slice(2)} baris={[2, 1]} y={430} ukuran={86} skalaAksen={2.3} jarakBaris={1.12} warna={campurWarna(W.krem, W.emerald, pagi)} warnaAksen={campurWarna(W.emasTerang, W.emasTua, pagi)}
      sebelum={UCAP.lelahmu} durasiKeluar={0.24} bayanganTeks={`0 0 ${campur(26, 40, pagi)}px ${pagi < 0.5 ? alfa('#06211E', 0.75) : alfa('#FFF8E4', 0.8)}`}
    />
  );
};
