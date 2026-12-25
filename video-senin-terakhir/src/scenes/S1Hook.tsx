import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kartu, TUGAS} from '../components/Kartu';
import {Kinetik} from '../components/Kinetik';
import {Riak, Titik} from '../components/Titik';
import {campur, denyut, gerak, getar, jendela, jepit, kurva, pegas} from '../lib/anim';
import {lintas} from '../lib/lintasan';
import {useDetik} from '../lib/waktu';
import {alfa} from '../lib/warna';
import {FONT, W} from '../theme';
import {CUE, SAAT, UCAP} from '../timeline';

// 52 Senin sepanjang 2026 (5 Jan … 28 Des) = 4 baris x 13 minggu; tersisa satu.
const KOL = 13;
const JARAK = 66;
const GX = 540 - (JARAK * (KOL - 1)) / 2;
const GY = 1000;
const AKHIR = {x: GX + 12 * JARAK, y: GY + 3 * JARAK};
export const TITIK_NIAT = {x: 896, y: 1040};

const PetaSenin: React.FC<{t: number}> = ({t}) => {
  const lari = jepit((t - CUE.gasPol) / 0.42);
  if (lari >= 1) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {new Array(51).fill(0).map((_, i) => {
        const k = i % KOL;
        const b = Math.floor(i / KOL);
        const padam = (i / 51) * CUE.gridPadamSelesai - 0.12; // gelombang sudah berjalan di frame 0
        const p = jepit((t - padam) / 0.16);
        const letup = denyut(t, padam, 0.04, 0.12);
        const cepat = lari ** 2 * (900 + 700 * ((i * 37) % 10) / 10);
        return (
          <rect
            key={i}
            x={GX + k * JARAK - 11 - letup * 3} y={GY + b * JARAK - 11 - letup * 3 - cepat}
            width={22 + letup * 6} height={22 + letup * 6 + lari ** 1.4 * 420} rx={14}
            fill={p > 0.5 ? alfa('#CFE6DA', 0.2) : '#F2EAD6'} stroke={alfa('#CFE6DA', 0.28 * p)} strokeWidth={1.5}
            opacity={(1 - lari ** 3) * (0.95 - 0.1 * p)}
          />
        );
      })}
    </svg>
  );
};

const DaftarNgebut: React.FC<{t: number}> = ({t}) => {
  if (t < CUE.gasPol) return null;
  const T = CUE.rem - CUE.gasPol;
  const p = jepit((t - CUE.gasPol) / T);
  const VMAX = 5600;
  const v = t < CUE.rem ? VMAX * p * p : 0;
  const geser = (VMAX * T * p ** 3) / 3 + 86 * getar(t, CUE.rem, 3.4, 7);
  const diam = gerak(t, CUE.rem + 0.06, CUE.rem + 0.62, 0, 1, kurva.halus);
  const o = gerak(t, CUE.gasPol, CUE.gasPol + 0.35) * (1 - gerak(t, SAAT.satuHal[0] - 0.43, SAAT.satuHal[0] + 0.17, 0, 1, kurva.halus)) * (1 - diam * 0.68);
  if (o < 0.005) return null;
  const pitch = 138;
  const awal = 1500;
  const i0 = Math.floor((geser - awal + 380) / pitch);
  return (
    <AbsoluteFill style={{opacity: o, maskImage: 'linear-gradient(to bottom, transparent 770px, black 990px, black 1500px, transparent 1880px)'}}>
      <svg width={0} height={0}>
        <filter id="lajuBlur" x="-10%" y="-60%" width="120%" height="220%">
          <feGaussianBlur stdDeviation={`${diam * 9} ${(v * 0.0052 + diam * 9).toFixed(2)}`} />
        </filter>
      </svg>
      <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '540px 900px'}}>
        <AbsoluteFill style={{transform: `rotateX(26deg) scale(${1.06 - diam * 0.05})`, transformOrigin: '540px 1500px', filter: v > 40 || diam > 0.02 ? 'url(#lajuBlur)' : undefined}}>
          {new Array(14).fill(0).map((_, k) => {
            const i = i0 + k;
            if (i < 0) return null;
            const y = awal + i * pitch - geser;
            return (
              <Kartu key={i} teks={TUGAS[i % TUGAS.length]} label={['H-1', '08.00', 'urgent', 'telat', ''][i % 5]} w={800} h={112} ukuran={44} style={{left: 140, top: y}} />
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Garis-garis laju di tepi layar. */
const GarisLaju: React.FC<{t: number}> = ({t}) => {
  const o = jendela(t, CUE.gasPol + 0.38, CUE.rem + 0.02, 0.5, 0.05);
  if (o <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: o * 0.7}}>
      {new Array(22).fill(0).map((_, i) => {
        const s = (i * 0.618) % 1;
        const x = i % 2 ? 26 + s * 96 : 962 + s * 96;
        const L = 220 + s * 460;
        const y = 1920 - (((t * (2600 + s * 2600) + i * 311) % (1920 + L)) as number);
        return <rect key={i} x={x} y={y} width={2.5 + s * 2.5} height={L} rx={3} fill={i % 5 === 0 ? W.emas : '#CFE6DA'} opacity={0.14 + s * 0.3} />;
      })}
    </svg>
  );
};

/** Tombol jeda + cincin napas; dua batangnya menyatu menjadi "satu hal": titik emas. */
const Jeda: React.FC<{t: number}> = ({t}) => {
  const m = pegas(t, CUE.rem + 0.26, 260, 20);
  const satu = gerak(t, SAAT.satuHal[0] - 0.28, SAAT.satuHal[0] + 0.14, 0, 1, kurva.halus);
  if (m <= 0 || t > SAAT.satuHal[0] + 0.2) return null;
  const keliling = 2 * Math.PI * 148;
  const sisa = gerak(t, CUE.rem + 0.4, SAAT.satuHal[0] - 0.18, 1, 0, kurva.linear);
  const napas = 1 + 0.035 * Math.sin((t - CUE.rem) * 3.4);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <g transform={`translate(540 1090) scale(${m * napas})`}>
        <circle r={148} fill={alfa('#0B2B27', 0.86 * (1 - satu))} stroke={alfa('#CFE6DA', 0.18 * (1 - satu))} strokeWidth={3} />
        <circle r={148} fill="none" stroke={W.emas} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${keliling * sisa} ${keliling}`} transform="rotate(-90)" opacity={(1 - satu) * 0.95} />
        {[-1, 1].map((s) => (
          <rect key={s} x={s * 33 * (1 - satu) - 16 - satu * 6} y={-58 + satu * 36} width={32 + satu * 12} height={116 - satu * 72} rx={16 + satu * 6} fill={satu > 0.02 ? W.emasTerang : W.krem} />
        ))}
      </g>
    </svg>
  );
};

export const S1Hook: React.FC = () => {
  const t = useDetik();
  const tag = pegas(t, CUE.tanggalMuncul - 0.04, 190, 20);
  const keluarTag = gerak(t, CUE.gasPol - 0.05, CUE.gasPol + 0.25, 0, 1, kurva.masuk);

  // Titik emas: Senin terakhir → melesat → "satu hal" → meluruskan kata → hening → titik pada "Niat."
  const pos = lintas(t, [
    [0, AKHIR.x, AKHIR.y], [CUE.gasPol, AKHIR.x, AKHIR.y], [CUE.gasPol + 0.43, AKHIR.x, -160],
    [SAAT.satuHal[0] + 0.1, 540, -160], [SAAT.satuHal[0] + 0.12, 540, 1090], [SAAT.satuHal[5] - 0.08, 540, 1090], [SAAT.satuHal[5] + 0.24, 540, 878], [SAAT.satuHal[5] + 0.56, 540, 1090], [CUE.hening + 0.04, 540, 1090], [CUE.niatMuncul - 0.06, 540, 640],
    [CUE.niatMuncul + 0.12, 770, 560], [CUE.titikMendarat, TITIK_NIAT.x, TITIK_NIAT.y],
  ], (p) => (t > CUE.niatMuncul + 0.13 ? p * p : t > SAAT.satuHal[5] - 0.08 && t <= SAAT.satuHal[5] + 0.25 ? 1 - (1 - p) ** 2 : t > SAAT.satuHal[5] + 0.25 && t < SAAT.satuHal[5] + 0.56 ? p * p : t > CUE.gasPol - 0.01 && t < CUE.gasPol + 0.47 ? p * p : kurva.halus(p)));
  const nyala = gerak(t, CUE.gridPadamSelesai - 0.57, CUE.gridPadamSelesai - 0.02);
  const r = t < CUE.gasPol + 0.47 ? 12 + nyala * 11 + denyut(t, CUE.gridPadamSelesai, 0.06, 0.25) * 9 : t < CUE.niatMuncul - 0.09 ? 24 : 32;
  const gepeng = 1 - 0.38 * Math.exp(-Math.max(0, t - CUE.titikMendarat) * 13) * (t >= CUE.titikMendarat ? 1 : 0);
  const guncang = 9 * getar(t, CUE.niatMuncul + 0.02, 11, 9) + 7 * getar(t, CUE.titikMendarat, 12, 10);
  const tampilTitik = t < CUE.gasPol + 0.47 || t > SAAT.satuHal[0] + 0.1;

  const lurus = pegas(t, SAAT.satuHal[5] + 0.28, 260, 14);
  const ketuk = denyut(t, SAAT.satuHal[5] + 0.26, 0.03, 0.12);
  const pn = pegas(t, CUE.niatMuncul - 0.04, 480, 27);
  const redup = gerak(t, SAAT.jujur[0] - 0.23, SAAT.jujur[0] + 0.05, 0, 1, kurva.halus);

  return (
    <AbsoluteFill style={{transform: `translateY(${guncang}px)`}}>
      <PetaSenin t={t} />
      <GarisLaju t={t} />
      <DaftarNgebut t={t} />
      <Jeda t={t} />

      {/* hook: teks sudah terbaca sejak frame pertama */}
      <Kinetik kata={UCAP.seninTerakhir} baris={[2, 1, 2]} y={338} ukuran={132} skalaAksen={1.72} tebal={800} warna={W.krem} warnaAksen={W.emas} bayang={0.74} sebelum={UCAP.ngebut} durasiKeluar={0.22} />
      {tag > 0 && keluarTag < 1 ? (
        <div style={{position: 'absolute', inset: 0, opacity: (1 - keluarTag) * jepit(tag * 1.4), transform: `translateY(${keluarTag * -260}px)`}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <path d={`M${AKHIR.x} ${AKHIR.y + 40}V${AKHIR.y + 40 + 58 * tag}`} stroke={W.emas} strokeWidth={3} strokeLinecap="round" />
          </svg>
          <div data-qa="TANGGAL" style={{position: 'absolute', right: 130, top: 1308 + (1 - tag) * 30, textAlign: 'right', fontFamily: FONT.sans, color: W.krem}}>
            <div style={{fontWeight: 800, fontSize: 88, letterSpacing: '-0.035em', lineHeight: 1}}>28 DES 2026</div>
            <div style={{fontWeight: 600, fontSize: 37, marginTop: 14, color: alfa(W.krem, 0.78), letterSpacing: '-0.01em'}}>Senin ke-52 dari 52</div>
          </div>
        </div>
      ) : null}

      {/* ngebut */}
      <Kinetik
        kata={UCAP.ngebut} baris={[2, 1, 3]} y={322} ukuran={80} skalaKuat={2.5} tebal={700} warna={W.krem} warnaAksen={W.emas} warnaKuat="#FFFFFF" masuk="hentak"
        sebelum={UCAP.berhenti} durasiKeluar={0.14}
        tingkah={(tt, at, i) => {
          if (i !== 2) return {transform: `translateX(${(1 - gerak(tt, at - 0.05, at + 0.22)) * (i === 0 || i === 3 ? -44 : -20)}px) skewX(-7deg)`}; // tidak melintasi kata di kirinya
          const m = gerak(tt, at - 0.06, at + 0.26);
          const g = jepit(1 - (tt - at) / 0.9) * 0.6 + 0.4;
          return {
            transform: `translateX(${(tt - at) * 26}px) scaleX(${campur(0.16, 1, m)}) skewX(${campur(-38, -13, m)}deg)`, transformOrigin: '0% 80%', letterSpacing: '-0.05em', marginBottom: 36,
            textShadow: [1, 2, 3, 4, 5].map((k) => `${-k * 19 * g}px 0 ${alfa('#BFE6D3', 0.2 / k)}`).join(','),
          };
        }}
      />

      {/* rem mendadak */}
      <Kinetik kata={UCAP.berhenti} baris={[1, 1]} y={432} ukuran={150} jarakBaris={1.02} tebal={800} warna={W.krem} warnaAksen={W.emas} masuk="hentak" sebelum={UCAP.satuHal} durasiKeluar={0.24} />

      {/* satu hal yang perlu dibenerin: katanya miring, lalu diluruskan titik */}
      <Kinetik
        kata={UCAP.satuHal} baris={[3, 2, 2]} y={420} ukuran={116} skalaKuat={1} jarakBaris={1.14} tebal={700} warna={W.krem} warnaAksen={W.emas} warnaKuat={W.emasTerang} keluar={CUE.hening} durasiKeluar={0.36}
        tingkah={(tt, at, i) => (i === 5 && tt > at - 0.05 ? {transform: `translateY(${(1 - lurus) * 20 - ketuk * 3}px) rotate(${(1 - lurus) * 8.5}deg)`, transformOrigin: '3% 78%'} : undefined)}
      />

      {/* NIAT. */}
      <Riak x={TITIK_NIAT.x} y={TITIK_NIAT.y} p={gerak(t, CUE.titikMendarat, CUE.titikMendarat + 1.18)} maks={900} tebal={9} />
      <Riak x={TITIK_NIAT.x} y={TITIK_NIAT.y} p={gerak(t, CUE.titikMendarat + 0.1, CUE.titikMendarat + 1.38)} maks={620} tebal={5} />
      {t > CUE.niatMuncul - 0.05 && redup < 1 ? (
        <div
          data-qa="NIAT"
          style={{
            position: 'absolute', left: 130, top: 672, width: 780, fontFamily: FONT.aksen, fontStyle: 'italic', fontWeight: 560 + 120 * jepit(pn), fontSize: 430, lineHeight: 1, letterSpacing: '-0.045em',
            fontVariationSettings: '"SOFT" 40, "WONK" 1, "opsz" 144', color: W.krem, whiteSpace: 'nowrap',
            opacity: jepit((t - CUE.niatMuncul + 0.05) / 0.05) * (1 - redup), transform: `scale(${1 + (1 - pn) * 0.24 + (t - CUE.niatMuncul - 0.02) * 0.014})`, transformOrigin: '23% 62%',
            filter: redup > 0 ? `blur(${redup * 14}px)` : pn < 0.8 ? `blur(${(0.8 - pn) * 16}px)` : undefined, textShadow: `0 0 90px ${alfa(W.emas, 0.45)}`,
          }}
        >
          Niat
        </div>
      ) : null}
      {tampilTitik && t < SAAT.jujur[0] - 0.16 ? <Titik x={pos.x} y={pos.y - (t >= CUE.titikMendarat - 0.03 ? r : 0)} r={r} cahaya={t < CUE.gasPol + 0.47 ? 0.45 + nyala * 0.55 : 1} gepeng={gepeng} /> : null}
      {t < CUE.gasPol ? <Riak x={AKHIR.x} y={AKHIR.y} p={((t - CUE.gridPadamSelesai + 0.02) % 0.85) / 0.85} maks={120} tebal={4} /> : null}
    </AbsoluteFill>
  );
};
