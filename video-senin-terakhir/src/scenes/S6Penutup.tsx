import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kinetik} from '../components/Kinetik';
import {Riak, Titik} from '../components/Titik';
import {riak} from '../lib/acak';
import {campur, denyut, gerak, jepit, kurva, pegas} from '../lib/anim';
import {lintas} from '../lib/lintasan';
import {energi, useDetik} from '../lib/waktu';
import {alfa, campurWarna} from '../lib/warna';
import {FONT, W} from '../theme';
import {CUE, SAAT, UCAP} from '../timeline';
import {SERAH_TITIK} from './S5Langkah';

/** Kursor pada kolom komentar; saat outro ia menyusut jadi titik di zars.my.id (Watermark.tsx). */
export const KURSOR = {x: 292, y: 1079, tinggi: 88, lebar: 10};

const MX = 540;
const MY = 1312;

/** 52 Senin yang di awal padam, kini kembali menyala sebagai 4 busur sinar matahari (4 x 13). */
const SinarSenin: React.FC<{t: number}> = ({t}) => {
  if (t < CUE.terbit + 0.39 || t > CUE.kolomKomentar + 0.41) return null;
  const e = energi(t);
  const angkat = gerak(t, CUE.ringan, CUE.kolomKomentar - 0.2, 0, 1, kurva.halus);
  const bubar = gerak(t, CUE.kolomKomentar - 0.82, CUE.kolomKomentar - 0.08, 0, 1, kurva.masuk);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>
      {new Array(52).fill(0).map((_, i) => {
        const b = Math.floor(i / 13);
        const k = i % 13;
        const a = Math.PI + ((k + 0.5) / 13) * Math.PI;
        const at = CUE.terbit + 0.7 + b * 0.16 + Math.abs(k - 6) * 0.03;
        const p = pegas(t, at, 170, 15);
        if (p <= 0) return null;
        const R = (196 + b * 70) * (0.55 + 0.45 * p) + Math.sin(t * 1.5 + b) * 3;
        const x = MX + Math.cos(a) * R + riak(t * 0.5 + i, i) * 16 * angkat;
        const y = MY + Math.sin(a) * R - angkat * (26 + ((i * 7) % 10) * 7) - bubar * (240 + ((i * 13) % 10) * 34);
        const r = (15 - b * 2.1) * p * (1 + e * 0.12) + denyut(t, SAAT.berkah[8] + 0.03 + b * 0.07, 0.08, 0.3) * 6;
        return (
          <g key={i} opacity={(1 - bubar) * jepit(p * 1.5)}>
            <circle cx={x} cy={y} r={r * 2.4} fill={W.emas} opacity={0.2} />
            <circle cx={x} cy={y} r={r} fill={campurWarna('#E3A63C', '#F6CE7A', b / 3)} />
          </g>
        );
      })}
    </svg>
  );
};

const IkonKomentar: React.FC<{s: number; warna: string}> = ({s, warna}) => (
  <svg width={s} height={s} viewBox="0 0 48 48" fill="none" stroke={warna} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 6C13 6 5 13.4 5 22.6C5 28 7.8 32.7 12.2 35.7L10.8 43L18.8 38.7C20.5 39 22.2 39.2 24 39.2C35 39.2 43 31.8 43 22.6C43 13.4 35 6 24 6Z" />
    <path d="M16 22.6H16.1M24 22.6H24.1M32 22.6H32.1" strokeWidth={5.6} />
  </svg>
);

/** Kolom komentar kosong: sengaja hanya berisi "1." supaya penonton yang mengisi. */
const Kolom: React.FC<{t: number}> = ({t}) => {
  const p = pegas(t, CUE.kolomKomentar, 170, 25);
  if (p <= 0) return null;
  const satu = pegas(t, SAAT.prioritas[3] - 0.05, 260, 15);
  const tekan = denyut(t, SAAT.komentar[2] + 0.02, 0.06, 0.16);
  const nyala = gerak(t, CUE.kirim, CUE.kirim + 0.3);
  return (
    <div
      data-qa="KOLOM"
      style={{
        position: 'absolute', left: 130, top: 912, width: 820, height: 268, borderRadius: 48, boxSizing: 'border-box', padding: '38px 44px', background: 'linear-gradient(170deg,#FFFFFF,#FFFBF0)',
        boxShadow: `0 34px 70px rgba(110,85,30,.20), 0 4px 12px rgba(110,85,30,.10), 0 0 0 ${3 * nyala}px ${alfa(W.emas, 0.9)}`,
        opacity: jepit(p * 3) * (1 - gerak(t, CUE.outro, CUE.outro + 0.28)), transform: `scale(${campur(0.1, 1, p) - tekan * 0.012}, ${campur(0.22, 1, p) - tekan * 0.012})`, transformOrigin: '162px 167px', fontFamily: FONT.sans, color: W.emerald,
      }}
    >
      <div style={{fontWeight: 600, fontSize: 42, letterSpacing: '-0.02em', color: alfa(W.emerald, 0.72), opacity: gerak(t, CUE.kolomKomentar + 0.2, CUE.kolomKomentar + 0.45)}}>Prioritas utamaku hari ini:</div>
      <div style={{display: 'flex', alignItems: 'center', marginTop: 30, height: 96}}>
        <span style={{fontFamily: FONT.aksen, fontStyle: 'italic', fontWeight: 620, fontSize: 104, lineHeight: 1, color: W.emasTua, transform: `scale(${satu})`, transformOrigin: '0% 80%', display: 'inline-block', fontVariationSettings: '"SOFT" 60, "WONK" 1, "opsz" 144'}}>1.</span>
        <span style={{flex: 1, marginLeft: 92, height: 5, borderRadius: 3, alignSelf: 'flex-end', marginBottom: 12, background: `linear-gradient(to right, ${alfa(W.emerald, 0.26)} ${gerak(t, CUE.ketik + 0.3, CUE.ketik + 1.4, 0, 100)}%, transparent ${gerak(t, CUE.ketik + 0.3, CUE.ketik + 1.4, 0, 100)}%)`}} />
        <div style={{width: 88, height: 88, borderRadius: '50%', marginLeft: 30, background: campurWarna('#DCE7DD', W.emerald, nyala), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + tekan * 0.14})`}}>
          <svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke={campurWarna('#5E8175', W.emasTerang, nyala)} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M12 19.5V5M5.5 11.5L12 5L18.5 11.5" /></svg>
        </div>
      </div>
    </div>
  );
};

export const S6Penutup: React.FC = () => {
  const t = useDetik();
  const e = energi(t);
  const pos = lintas(t, [[SERAH_TITIK, 541, 1101], [CUE.terbit + 1.2, MX, MY - 66], [CUE.kolomKomentar - 0.8, MX, MY - 74], [CUE.kolomKomentar - 0.68, MX, MY - 74], [CUE.kolomKomentar + 0.08, KURSOR.x, KURSOR.y, 120]]);
  const r = t < CUE.kolomKomentar - 0.71 ? campur(12.7, 74, gerak(t, SERAH_TITIK, CUE.terbit + 1.6, 0, 1, kurva.halus)) * (1 + e * 0.03) : campur(74, 15, gerak(t, CUE.kolomKomentar - 0.7, CUE.kolomKomentar + 0.05, 0, 1, kurva.halus));
  const jadiCaret = gerak(t, CUE.kolomKomentar + 0.2, CUE.kolomKomentar + 0.5, 0, 1, kurva.halus);
  const kedip = t > CUE.ketik + 0.01 ? (Math.floor((t - CUE.ketik) * 2.1) % 2 ? 0.25 : 1) : 1;
  const cta = pegas(t, CUE.kirim - 0.08, 260, 17);
  const ajak = Math.abs(Math.sin((t - CUE.kirim) * 5.2)) * 9 * jepit((t - CUE.kirim - 0.4) * 4);
  return (
    <AbsoluteFill>
      <SinarSenin t={t} />
      <Riak x={MX} y={MY - 70} p={gerak(t, SAAT.berkah[8] + 0.01, CUE.kolomKomentar - 0.2)} maks={620} warna={W.emas} tebal={8} />
      <Kolom t={t} />
      {jadiCaret < 1 ? <Titik x={pos.x} y={pos.y} r={r} siang cahaya={0.9} o={t < SERAH_TITIK ? 0 : 1 - jadiCaret} /> : null}
      {jadiCaret > 0 && t < CUE.outro ? <div style={{position: 'absolute', left: KURSOR.x - KURSOR.lebar / 2, top: KURSOR.y - (KURSOR.tinggi / 2) * jadiCaret, width: KURSOR.lebar, height: KURSOR.tinggi * jadiCaret, borderRadius: 5, background: W.emas, opacity: kedip * jadiCaret, boxShadow: `0 0 18px ${alfa(W.emas, 0.8)}`}} /> : null}

      <Kinetik kata={UCAP.berkah} baris={[3, 3, 2, 2]} y={322} ukuran={77} skalaAksen={1.5} jarakBaris={1.14} rapat={1.04} warna={W.emerald} warnaAksen={W.emasTua} sebelum={UCAP.prioritas} durasiKeluar={0.26}
        tingkah={(tt, at, i) => (i === 6 && tt > at ? {transform: `translateY(${-10 * gerak(tt, at, at + 0.8) + Math.sin((tt - at) * 3) * 4}px)`} : undefined)}
      />
      <Kinetik kata={UCAP.prioritas} baris={[2, 2, 1, 1]} y={318} ukuran={112} skalaAksen={1.3} skalaKuat={1} jarakBaris={1.07} warna={W.emerald} warnaAksen={W.emasTua} warnaKuat={W.emeraldPekat} keluar={CUE.outro - 0.16} durasiKeluar={0.26} />

      {cta > 0 ? (
        <div style={{position: 'absolute', left: 130, width: 820, top: 1248, display: 'flex', justifyContent: 'center', opacity: jepit(cta * 1.6) * (1 - gerak(t, CUE.outro, CUE.outro + 0.3))}}>
          <div data-qa="CTA" style={{display: 'flex', alignItems: 'center', gap: 26, padding: '30px 52px 32px 42px', borderRadius: 90, background: `linear-gradient(170deg, ${W.emeraldCerah}, ${W.emerald} 70%)`, color: '#FFF9EA', fontFamily: FONT.sans, fontWeight: 800, fontSize: 66, letterSpacing: '-0.035em', whiteSpace: 'nowrap', transform: `translateY(${(1 - cta) * 60 - ajak}px) scale(${campur(0.8, 1, cta)})`, boxShadow: '0 26px 50px rgba(12,74,61,.35)'}}>
            <IkonKomentar s={68} warna={W.emasTerang} />
            <span style={{display: 'flex', gap: '0.24em'}}>
              {UCAP.komentar.map(([k, at]) => <span key={k} style={{opacity: 0.28 + 0.72 * jepit((t - at + 0.05) / 0.12)}}>{k}</span>)}
            </span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
