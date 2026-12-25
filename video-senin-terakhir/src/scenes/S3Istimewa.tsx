import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Benang} from '../components/Benang';
import {Kinetik} from '../components/Kinetik';
import {Riak, Titik} from '../components/Titik';
import {campur, denyut, gerak, getar, jepit, kurva} from '../lib/anim';
import {jelma, khatam, tali} from '../lib/bentuk';
import {lintas} from '../lib/lintasan';
import {energi, useDetik} from '../lib/waktu';
import {campurWarna} from '../lib/warna';
import {W} from '../theme';
import {CUE, SAAT, UCAP} from '../timeline';
import {benangBlues} from './S2Blues';
import {garisGerbang} from './S3Gerbang';

export const UFUK = 1240;

/** Hiasan khatam (bintang segi delapan) yang mekar dari titik emas, garis demi garis. */
const Khatam: React.FC<{t: number; x: number; y: number; at: number; o: number}> = ({t, x, y, at, o}) => {
  if (o <= 0.01) return null;
  const e = energi(t);
  const lapis: [number, number, number, number][] = [
    // r, rasio dalam, arah putar, tebal
    [92, 0.765, 1, 4.6], [150, 0.54, -0.6, 3.6], [212, 0.765, 0.45, 3], [268, 0.62, -0.3, 2.2],
  ];
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: o, overflow: 'visible'}}>
      {lapis.map(([r, d, arah, sw], i) => {
        const p = gerak(t, at + i * 0.12, at + i * 0.12 + 0.72, 0, 1, kurva.lembut);
        const R = r * (0.7 + 0.3 * p) * (1 + e * 0.02 + denyut(t, SAAT.istimewa[3] + 0.03 + i * 0.04, 0.07, 0.3) * 0.08);
        return (
          <path key={r} d={khatam(x, y, R, d, arah * (t - at) * 0.16 + (1 - p) * arah * 0.9)} fill="none" stroke={i % 2 ? W.emasTerang : W.emas} strokeWidth={sw} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.95 - i * 0.16} />
        );
      })}
      {new Array(16).fill(0).map((_, i) => {
        const a = (i / 16) * Math.PI * 2 + (t - at) * 0.05;
        const p = gerak(t, at + 0.35 + (i % 4) * 0.05, at + 1.2 + (i % 4) * 0.05);
        const r0 = 292;
        const L = (i % 2 ? 26 : 54) * p * (1 + e * 0.3);
        return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * (r0 + L)} y2={y + Math.sin(a) * (r0 + L)} stroke={W.emas} strokeWidth={2.4} strokeLinecap="round" opacity={0.75 * p} />;
      })}
    </svg>
  );
};

/** 3a — benang yang lunglai ditarik kencang, jadi garis ufuk, dan fajar mulai terbuka. */
export const S3Istimewa: React.FC = () => {
  const t = useDetik();
  const T0 = CUE.benangKencang;
  const tarik = gerak(t, T0 - 0.02, T0 + 0.2, 0, 1, kurva.halus);
  const petik = getar(t, T0 + 0.18, 7.5, 3.4);
  const kencang = tali(-60, 1140, UFUK, 0, 0.5, (u) => Math.sin(u * Math.PI) * petik * 62 + Math.sin(u * Math.PI * 3) * getar(t, T0 + 0.18, 13, 4.6) * 20);
  const jadiGerbang = gerak(t, CUE.gerbang1, CUE.gerbang1 + 0.55, 0, 1, kurva.halus);
  const g = jelma(jelma(benangBlues(Math.min(t, T0)), kencang, tarik), garisGerbang(), jadiGerbang);

  const mekar = SAAT.istimewa[0] + 0.02;
  const hilang = 1 - gerak(t, CUE.gerbang1 - 0.25, CUE.gerbang1 + 0.15, 0, 1, kurva.halus);
  const pos = lintas(t, [[T0, 540, 1476], [T0 + 0.18, 540, UFUK + 10], [T0 + 0.85, 540, 905], [SAAT.istimewa[0] - 0.13, 540, 930], [CUE.gerbang1 - 0.05, 540, 930], [CUE.gerbang1 + 0.6, 540, 940]], (p) => (t < T0 + 0.2 ? p * p : t < SAAT.istimewa[0] - 0.54 ? 1 - (1 - p) ** 3 : kurva.halus(p)));
  const kilau = denyut(t, T0 + 0.16, 0.05, 0.7);
  const bangun = gerak(t, T0, T0 + 0.35); // terang benang & titik menyambung dari babak 2

  return (
    <AbsoluteFill>
      <Khatam t={t} x={540} y={930} at={mekar} o={hilang} />
      <Benang garis={g} warna={campurWarna('#9DB0AE', W.emasTerang, gerak(t, T0, T0 + 0.5))} tebal={5 + kilau * 2} pijar={campur(0.28, 0.4, bangun) + kilau * 1.2} warnaPijar={campurWarna('#9DB0AE', W.emas, bangun)} o={1 - gerak(t, CUE.gerbang1 + 0.5, CUE.gerbang1 + 0.64, 0, 1, kurva.linear)} />
      <Riak x={540} y={UFUK} p={gerak(t, T0 + 0.16, T0 + 1.5)} maks={760} pipih={0.16} tebal={7} />
      <Riak x={540} y={930} p={gerak(t, SAAT.istimewa[3] + 0.01, SAAT.istimewa[3] + 1.03)} maks={500} tebal={5} />
      <Titik x={pos.x} y={pos.y} r={campur(20, 27, gerak(t, T0, T0 + 0.6)) + denyut(t, SAAT.istimewa[3] + 0.01, 0.08, 0.35) * 13} cahaya={campur(0.32, 1, gerak(t, T0, T0 + 0.5))} o={t < CUE.gerbang1 + 0.6 ? campur(0.63, 1, bangun) : 0} />

      <Kinetik kata={UCAP.dalamIslam} baris={[1, 2]} y={330} ukuran={118} warna={W.krem} warnaAksen={W.emas} sebelum={UCAP.istimewa} durasiKeluar={0.26} />
      <Kinetik kata={UCAP.istimewa} baris={[3, 1]} y={318} ukuran={92} skalaAksen={2.42} jarakBaris={1.1} warna={W.krem} warnaAksen={W.emas} keluar={CUE.gerbang1 - 0.23} durasiKeluar={0.28} bayanganTeks={`0 0 ${jepit((t - SAAT.istimewa[3]) * 2) * 60}px rgba(244,199,110,.35)`} />
    </AbsoluteFill>
  );
};
