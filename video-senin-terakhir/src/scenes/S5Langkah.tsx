import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Benang} from '../components/Benang';
import {Kartu, TUGAS} from '../components/Kartu';
import {Kinetik} from '../components/Kinetik';
import {Riak, Titik} from '../components/Titik';
import {riak} from '../lib/acak';
import {campur, denyut, gerak, getar, jendela, jepit, kunci, kurva, pegas} from '../lib/anim';
import type {Garis} from '../lib/bentuk';
import {N_BENANG, titikDi} from '../lib/bentuk';
import {lintas} from '../lib/lintasan';
import {useDetik} from '../lib/waktu';
import {alfa} from '../lib/warna';
import {FONT, W} from '../theme';
import {CUE, SAAT, UCAP, type Kata} from '../timeline';

/** Kartu ke-0 adalah "satu hal" yang dipilih; sisanya diserahkan. */
const SEBAR = [
  {x: 290, y: 976, r: -5, w: 520}, {x: 112, y: 706, r: 7, w: 374}, {x: 568, y: 742, r: -8, w: 340}, {x: 122, y: 1226, r: 7, w: 346},
  {x: 528, y: 1200, r: -6, w: 400}, {x: 104, y: 1440, r: -6, w: 408}, {x: 534, y: 1418, r: 7, w: 406},
];

/** Simpangan mendatar tiap burung saat naik: berpasangan, menyibak di kiri-kanan titik emas. */
const TUJU = [-60, 205, -185, 150, -150, 195];

/** Burung kertas: dua sayap yang mengepak, terlipat dari kartu tugas. */
const Burung: React.FC<{x: number; y: number; s: number; kepak: number; arah: number; o: number}> = ({x, y, s, kepak, arah, o}) => {
  const a = Math.sin(kepak);
  const yk = -58 * a - 10;
  const ym = yk * 0.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${arah})`} opacity={o} style={{filter: 'drop-shadow(0 12px 10px rgba(20,80,62,.25))'}}>
      <path d={`M0 -16L-46 ${ym - 20}L-104 ${yk}L-50 ${ym + 20}L0 22Z`} fill="#FFFDF6" />
      <path d={`M0 22L-50 ${ym + 20}L-104 ${yk}L-46 ${ym + 2}Z`} fill="#8CC2AB" />
      <path d={`M0 -16L46 ${ym - 20}L104 ${yk}L50 ${ym + 20}L0 22Z`} fill="#EAF3E6" />
      <path d={`M0 22L50 ${ym + 20}L104 ${yk}L46 ${ym + 2}Z`} fill="#6FAE96" />
      <path d="M0 -46L10 -4L4 40L0 52L-4 40L-10 -4Z" fill="#F2C868" />
      <path d="M0 -46L10 -4L4 40L0 52Z" fill="#D9A23F" />
    </g>
  );
};

/** Garis lot: benang bergelombang yang diluruskan oleh berat titik emas. */
const garisLot = (t: number, xb: number, yb: number): Garis => {
  const T = CUE.tegakLurus;
  const amp = 96 * (1 - gerak(t, T + 0.03, T + 0.5, 0, 1, kurva.halus));
  const ayun = getar(t, T + 0.42, 1.7, 3.2) * 46;
  return new Array(N_BENANG).fill(0).map((_, i) => {
    const u = i / (N_BENANG - 1);
    const y = campur(-60, yb, u);
    const g = Math.sin(u * 13 + 0.6 + (t - T) * 2) * amp * Math.sin(Math.PI * Math.min(1, u * 1.15)) + Math.sin(u * 23) * amp * 0.28 * (1 - u);
    return [campur(540, xb, u) + g + ayun * u * u, y] as const;
  });
};

const Langkah: React.FC<{t: number; no: number; kata: readonly Kata[]; baris: readonly number[]; a: number; b: number; ukuran?: number}> = ({t, no, kata, baris, a, b, ukuran = 92}) => {
  const p = pegas(t, a, 240, 19);
  const k = gerak(t, b, b + 0.24, 0, 1, kurva.masuk);
  if (p <= 0 || k >= 1) return null;
  return (
    <>
      <div data-qa={`LANGKAH ${no}`} style={{position: 'absolute', left: 130, top: 1172, display: 'flex', alignItems: 'center', gap: 20, opacity: (1 - k) * jepit(p * 2)}}>
        <div style={{width: 88, height: 88, borderRadius: '50%', background: W.emerald, color: W.emasTerang, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.aksen, fontStyle: 'italic', fontWeight: 600, fontSize: 58, lineHeight: 1, paddingBottom: 6, boxSizing: 'border-box', transform: `scale(${p})`, fontVariationSettings: '"SOFT" 60, "WONK" 1, "opsz" 72'}}>{no}</div>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{width: i === no ? 56 * p : 15, height: 15, borderRadius: 8, background: i === no ? W.emasTua : alfa(W.emerald, i < no ? 0.55 : 0.2)}} />
        ))}
      </div>
      <Kinetik kata={kata} baris={baris} y={1286} ukuran={ukuran} skalaAksen={1.28} jarakBaris={1.1} warna={W.emerald} warnaAksen={W.emasTua} warnaKuat={W.emeraldPekat} keluar={b} durasiKeluar={0.24} />
    </>
  );
};

/** Jalan berkelok dengan perspektif, dari kaki kita sampai ufuk. */
const UFUK_JALAN = 1112;
/** Detik titik emas berpindah tangan ke S6Penutup (posisi & ukuran di kedua scene sama). */
export const SERAH_TITIK = CUE.terbit + 0.45;

/** Posisi langkah di sepanjang jalan (0 dekat … 1 ufuk). */
const TAPAK_U = [0.34, 0.45, 0.56, 0.66, 0.75];
export const diJalan = (u: number) => {
  const v = 1 - u;
  return {x: 540 + Math.sin(u * 6.6 + 0.35) * 330 * v ** 1.3, y: UFUK_JALAN + 900 * v ** 1.9, w: 5 + 165 * v ** 1.8};
};
const Jalan: React.FC<{t: number}> = ({t}) => {
  const o = jendela(t, CUE.jalan - 0.1, CUE.terbit + 0.9, 0.6, 0.8);
  if (o <= 0) return null;
  const buka = gerak(t, CUE.jalan - 0.1, CUE.jalan + 1.5, 1900, UFUK_JALAN - 260, kurva.lembut); // tepi penyingkapan (px)
  const kiri: string[] = [];
  const kanan: string[] = [];
  for (let i = 0; i <= 90; i++) {
    const u = i / 90;
    const q = diJalan(u);
    kiri.push(`${(q.x - q.w).toFixed(1)} ${q.y.toFixed(1)}`);
    kanan.unshift(`${(q.x + q.w).toFixed(1)} ${q.y.toFixed(1)}`);
  }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: o, maskImage: `linear-gradient(to bottom, transparent ${buka}px, black ${buka + 240}px)`}}>
      <defs>
        <linearGradient id="jalanWarna" x1="0" y1={UFUK_JALAN} x2="0" y2={1850} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFF6DE" /><stop offset="0.45" stopColor="#FBE6B4" /><stop offset="1" stopColor="#F0CD86" /></linearGradient>
      </defs>
      <path d={`M${kiri.join('L')}L${kanan.join('L')}Z`} fill={W.emasTerang} opacity={0.55} style={{filter: 'blur(16px)'}} />
      <path d={`M${kiri.join('L')}L${kanan.join('L')}Z`} fill="url(#jalanWarna)" />
    </svg>
  );
};

export const S5Langkah: React.FC = () => {
  const t = useDetik();
  // ——— kartu berantakan → tenang → mundur ke belakang ———
  const gelisah = 1 - gerak(t, CUE.kartuTenang, CUE.kartuTenang + 0.5, 0, 1, kurva.halus);
  const mundur = gerak(t, CUE.kartuMundur, CUE.tegakLurus - 0.24, 0, 1, kurva.halus);
  const fokusLagi = gerak(t, CUE.terbang - 0.55, CUE.terbang - 0.05, 0, 1, kurva.halus);

  const xb = 540;
  const yb = campur(1010, 700, gerak(t, CUE.kartuMaju - 0.05, CUE.kartuMaju + 0.5, 0, 1, kurva.halus));
  const lot = garisLot(t, xb, yb);
  const ulur = gerak(t, CUE.tegakLurus - 0.33, CUE.tegakLurus + 0.06, 0, 1, kurva.halus);
  const ujung = titikDi(lot, ulur);
  const tarikNaik = gerak(t, CUE.terbang - 0.5, CUE.terbang, 0, 1, kurva.masuk);

  // ——— kartu terpilih ———
  const maju = gerak(t, CUE.kartuMaju - 0.05, CUE.kartuMaju + 0.62);
  const lurus = pegas(t, SAAT.kerjakan[2], 200, 13);
  const cek = gerak(t, CUE.centang - 0.06, CUE.centang + 0.2, 0, 1, kurva.halus);
  const turunKartu = gerak(t, CUE.terbang - 0.42, CUE.terbang - 0.1, 0, 1, kurva.masuk);
  const muncul = gerak(t, CUE.terbang - 0.1, CUE.terbang + 0.08, 0, 1, kurva.linear); // kartu yang tadinya tertutup kartu terpilih
  const pandu = jendela(t, SAAT.kerjakan[2] - 0.07, CUE.terbang - 0.3, 0.35, 0.3);
  const KW = 720;
  const KH = 172;
  const kx = 540 - KW / 2;
  const ky = 716;
  const kotakCek = {x: kx + KH * 0.28 + KH * 0.2, y: ky + KH / 2};

  // ——— titik ———
  const pos = lintas(t, [
    [CUE.tegakLurus - 0.39, ujung[0], ujung[1]], [CUE.kartuMaju, ujung[0], ujung[1]], [CUE.kartuMaju + 0.7, 540, 700], [CUE.centang - 0.24, 540, 700], [CUE.centang - 0.07, kotakCek.x, kotakCek.y, 40],
    [CUE.terbang - 0.05, kotakCek.x, kotakCek.y], [SAAT.serahkan[4] + 0.01, 540, 430, 80], [CUE.jalan - 0.15, 540, 400], [CUE.tapak[0] + 0.02, diJalan(TAPAK_U[0]).x, diJalan(TAPAK_U[0]).y - 34],
  ], (p) => (t > CUE.jalan - 0.15 ? p * p : kurva.halus(p)));
  const U = TAPAK_U;
  const T = [...CUE.tapak, CUE.tapak[3] + 0.33];
  let u = U[0];
  let lompat = 0;
  for (let i = 1; i < T.length; i++) {
    const a = T[i] - 0.05;
    const q = jepit((t - a) / 0.34);
    if (q > 0) {
      const dari = U[i - 1];
      const ke = U[i];
      u = campur(dari, ke, kurva.halus(q));
      lompat = 4 * q * (1 - q) * 74 * (1 - u);
    }
  }
  const lanjut = gerak(t, CUE.terbit - 0.2, CUE.terbit + 0.6, 0, 1, kurva.halus);
  u = campur(u, 0.995, lanjut);
  const j = diJalan(u);
  const diAtasJalan = t > CUE.tapak[0] + 0.03;
  const rj = campur(48, 12, u);
  const x = diAtasJalan ? j.x : pos.x;
  const y = diAtasJalan ? j.y - rj * 0.86 - lompat : pos.y;
  const r = diAtasJalan ? rj : kunci(t, [[CUE.tegakLurus - 0.09, 30], [CUE.centang - 0.29, 26], [CUE.centang - 0.04, 24], [CUE.terbang - 0.05, 24], [SAAT.serahkan[4] - 0.04, 30], [CUE.tapak[0] + 0.02, 34]]);

  const oTitik = t < CUE.terbang - 0.26 ? 1 - gerak(t, CUE.centang + 0.06, CUE.centang + 0.2, 0, 1, kurva.halus) : t < SERAH_TITIK ? gerak(t, CUE.terbang - 0.25, CUE.terbang - 0.05) : 0;
  const titik = t > CUE.tegakLurus - 0.33 ? <Titik x={x} y={y} r={r} siang cahaya={0.95} o={oTitik} /> : null;
  const diDepanKartu = t < CUE.kartuMaju - 0.05 || t > CUE.centang - 0.24; // saat ditarik naik, titik lewat di belakang kartu

  return (
    <AbsoluteFill>
      <Jalan t={t} />

      {/* kartu yang mengambang; nanti jadi burung kertas */}
      {t < CUE.terbang + 1.34 ? SEBAR.map((c, i) => {
        if (i === 0 && t > CUE.kartuMaju - 0.05) return null;
        const at = SAAT.panik[0] - 0.21 + i * 0.075;
        const p = pegas(t, at, 210, 17);
        const gx = riak(t * 7 + i * 9, i) * 15 * gelisah + Math.sin(t * 0.9 + i) * 7;
        const gy = riak(t * 8 + i * 5, i + 9) * 15 * gelisah + Math.cos(t * 0.8 + i * 2) * 8;
        const gr = riak(t * 6 + i * 3, i + 4) * 7 * gelisah;
        const lepas = CUE.terbang + (i - 1) * 0.1;
        const f = i === 0 ? 0 : gerak(t, lepas, lepas + 0.34, 0, 1, kurva.masuk);
        const cx = c.x + c.w / 2;
        const jauhX = campur(cx, 540 + (cx - 540) * 0.78, mundur);
        const jauhY = campur(campur(c.y, 612 + (c.y - 706) * 0.62, mundur), 352 + (c.y - 706) * 0.86, gerak(t, CUE.tegakLurus - 0.29, CUE.tegakLurus + 0.41, 0, 1, kurva.halus));
        const s = campur(1, 0.62, mundur) * campur(1, 1.18, fokusLagi) * (1 - f * 0.72);
        const blur = mundur * 7 * (1 - fokusLagi);
        const tertutup = t > CUE.kartuMaju + 0.3 && Math.abs(jauhY + 49 - (ky + KH / 2)) < 130;
        const dari = [[-500, 0], [500, -80], [-460, 120], [520, 60], [-420, 200], [440, 260], [0, 420]][i];
        return (
          <Kartu
            key={i} teks={TUGAS[i]} w={c.w} h={i === 0 ? 106 : 98} ukuran={i === 0 ? 41 : 37} terang={1}
            style={{
              left: jauhX - c.w / 2 + gx + dari[0] * (1 - p), top: jauhY + gy + dari[1] * (1 - p) - f * 80, opacity: jepit(p * 2) * campur(1, 0.62, mundur * (1 - fokusLagi)) * (1 - jepit((f - 0.55) / 0.45)) * (tertutup ? muncul : 1),
              transform: `rotate(${(c.r + gr) * campur(1, 0.5, mundur) + f * (i % 2 ? 24 : -24)}deg) scale(${s}, ${s * (1 - f * 0.5)})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
            }}
          />
        );
      }) : null}

      {t > CUE.terbang && t < CUE.terbang + 2.94 ? (
        <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>
          {SEBAR.slice(1).map((c, k) => {
            const i = k + 1;
            const mulai = CUE.terbang + k * 0.1 + 0.2;
            const z = t - mulai;
            if (z <= 0) return null;
            const cx = 540 + (c.x + c.w / 2 - 540) * 0.78;
            const cy = 352 + (c.y - 706) * 0.86 + 20;
            const naik = z ** 1.45 * 330 + z * 90;
            const by = cy - naik;
            const bx = cx + Math.sin(z * 1.8 + i) * 26 + (560 + TUJU[k] - cx) * kurva.halus(jepit(z / 0.8));
            return <Burung key={i} x={bx} y={by} s={campur(0.35, 1.25, gerak(t, mulai, mulai + 0.4)) * (1 - jepit(z / 2.4) * 0.62)} kepak={z * 12 + i * 1.3} arah={Math.sin(z * 1.3 + i) * 9} o={jepit(z / 0.14) * jepit((by - 150) / 170)} />;
          })}
        </svg>
      ) : null}

      {diDepanKartu ? null : titik}

      {/* garis lot yang meluruskan niat, lalu menggantung kartu terpilih */}
      {t > CUE.tegakLurus - 0.33 && t < CUE.terbang + 0.04 ? (
        <Benang garis={lot.map(([a, b]) => [a, b - tarikNaik * 1100] as const)} sampai={ulur} warna={W.emasTua} tebal={5.5} pijar={0.12} warnaPijar={W.emas} />
      ) : null}

      {t > CUE.kartuMaju - 0.05 && t < CUE.terbang + 0.1 ? (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - turunKartu, transform: `translateY(${turunKartu * 90}px)`}}>
          {pandu > 0 ? (
            <svg width={1080} height={1920} style={{position: 'absolute', opacity: pandu}}>
              {[ky - 1, ky + KH + 1].map((yy) => <line key={yy} x1={campur(540, 96, pandu)} x2={campur(540, 984, pandu)} y1={yy} y2={yy} stroke={W.emasTua} strokeWidth={2} strokeDasharray="10 10" opacity={0.7} />)}
              {[kx - 1, kx + KW + 1].map((xx) => <line key={xx} y1={campur(802, 600, pandu)} y2={campur(802, 1006, pandu)} x1={xx} x2={xx} stroke={W.emasTua} strokeWidth={2} strokeDasharray="10 10" opacity={0.7} />)}
            </svg>
          ) : null}
          <Kartu
            teks={TUGAS[0]} w={KW} h={KH} ukuran={54} terang={1} centang={cek} pijar={cek * 0.35}
            style={{left: kx, top: ky, transform: `translateY(${(1 - maju) * -90}px) rotate(${(1 - maju) * -8 + (1 - lurus) * -3.2}deg) scale(${campur(0.5, 1, maju) * (1 + denyut(t, CUE.centang + 0.1, 0.06, 0.2) * 0.03)})`, transformOrigin: '50% 0%', opacity: jepit(maju * 3), filter: maju < 0.9 ? `blur(${(0.9 - maju) * 8}px)` : undefined}}
          />
        </div>
      ) : null}
      <Riak x={kotakCek.x} y={kotakCek.y} p={gerak(t, CUE.centang + 0.05, CUE.centang + 0.95)} maks={260} warna={W.emasTua} tebal={5} />

      {/* jejak langkah di jalan */}
      {t > CUE.tapak[0] - 0.07 ? (
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: 1 - gerak(t, CUE.terbit + 0.1, CUE.terbit + 0.7)}}>
          {TAPAK_U.slice(0, 4).map((uu, i) => {
            const q = diJalan(uu);
            const at = CUE.tapak[i] + (i ? 0.22 : 0.02);
            const p = gerak(t, at, at + 0.8);
            const R = campur(48, 12, uu);
            return p > 0 ? (
              <g key={uu}>
                <ellipse cx={q.x} cy={q.y} rx={R * 1.25} ry={R * 0.42} fill={W.emasTua} opacity={0.5} />
                <ellipse cx={q.x} cy={q.y} rx={R * (1.2 + p * 3)} ry={R * (0.4 + p)} fill="none" stroke="#FFFFFF" strokeWidth={4 * (1 - p) + 0.3} opacity={(1 - p) * 0.95} />
              </g>
            ) : null;
          })}
        </svg>
      ) : null}
      {diDepanKartu ? titik : null}

      {/* teks */}
      <Kinetik kata={UCAP.panik} baris={[3, 3]} y={330} ukuran={98} skalaKuat={1.0} jarakBaris={1.12} warna={W.emerald} warnaAksen={W.emasTua} warnaKuat={W.emeraldPekat} sebelum={UCAP.sekaligus} durasiKeluar={0.2}
        tingkah={(tt, at, i) => (i === 5 && tt > at ? {transform: `translateX(${riak(tt * 30, 2) * 7 * jepit(1 - (tt - at) * 3.2)}px)`} : undefined)}
      />
      <Kinetik kata={UCAP.sekaligus} baris={[2, 2]} y={330} ukuran={84} skalaKuat={1.0} jarakBaris={1.12} warna={W.emerald} warnaAksen={W.emasTua} warnaKuat={W.emeraldPekat} keluar={CUE.tegakLurus - 0.39} durasiKeluar={0.24} />
      <Langkah t={t} no={1} kata={UCAP.luruskan} baris={[1, 1]} a={CUE.tegakLurus - 0.14} b={CUE.kartuMaju - 0.31} />
      <Langkah t={t} no={2} kata={UCAP.kerjakan} baris={[3, 2]} a={CUE.kartuMaju - 0.07} b={SAAT.serahkan[0] - 0.3} ukuran={88} />
      <Langkah t={t} no={3} kata={UCAP.serahkan} baris={[3, 2]} a={SAAT.serahkan[0] - 0.06} b={CUE.jalan - 0.2} ukuran={80} />
      <Kinetik kata={UCAP.pelan} baris={[1, 2, 1]} y={330} ukuran={104} skalaAksen={1.62} skalaKuat={1.0} jarakBaris={1.1} warna={W.emerald} warnaAksen={W.emasTua} warnaKuat={W.emeraldPekat} sebelum={UCAP.berkah} durasiKeluar={0.26} masuk="naik" />
    </AbsoluteFill>
  );
};
