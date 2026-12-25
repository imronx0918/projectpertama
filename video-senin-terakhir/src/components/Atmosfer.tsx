import React, {useMemo} from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {acak, riak, riakBertingkat} from '../lib/acak';
import {jepit, kunci} from '../lib/anim';
import {energi, useDetik, waktuDunia} from '../lib/waktu';
import {alfa, campurWarna} from '../lib/warna';
import {suasanaPada, type Suasana} from '../suasana';
import {CUE, SAAT} from '../timeline';
import {Palem} from './Palem';

const LAPIS = [
  {amp: 150, frek: 0.0021, y: -20, p: 0.25, benih: 3},
  {amp: 120, frek: 0.0029, y: 70, p: 0.45, benih: 11},
  {amp: 105, frek: 0.0036, y: 185, p: 0.7, benih: 27},
  {amp: 90, frek: 0.0044, y: 330, p: 1, benih: 41},
  {amp: 120, frek: 0.0038, y: 520, p: 1.3, benih: 58},
  {amp: 150, frek: 0.0031, y: 740, p: 1.6, benih: 73},
];
const N = LAPIS.length - 1;

/** Kerucut gunung api: lereng cekung, puncak agak tumpul (rasa lanskap Nusantara). */
const gunung = (x: number, x0: number, tinggi: number, lebar: number) => tinggi * Math.exp(-Math.max(0, Math.abs(x - x0) - 9) / lebar);

const tinggiPunggung = (l: (typeof LAPIS)[number], i: number, x: number) => {
  const n = riakBertingkat(x * l.frek, l.benih, 5);
  const lembah = Math.exp(-(((x - 540) / 330) ** 2)) * 40 * (1 - jepit(l.p) * 0.5);
  const dasar = -(0.45 + 0.75 * n) * l.amp * 0.62;
  const api = i === 0 ? gunung(x, 226, 196, 92) + gunung(x, 985, 104, 74) + gunung(x, 1100, 60, 90) : 0;
  return dasar * (i === 0 ? 0.5 : 1) + lembah * (i === 0 ? 0.35 : 1) - api;
};

const punggung = (l: (typeof LAPIS)[number], i: number) => {
  let d = '';
  for (let x = -120; x <= 1200; x += 8) d += `${d ? 'L' : 'M'}${x} ${tinggiPunggung(l, i, x).toFixed(1)}`;
  return d;
};

const POHON = [
  {x: 96, s: 0.5}, {x: 142, s: 0.36}, {x: 330, s: 0.3}, {x: 704, s: 0.34}, {x: 900, s: 0.5}, {x: 948, s: 0.4}, {x: 1002, s: 0.56},
];

/** Siluet masjid kecil di bukit kedua. */
const Masjid: React.FC<{warna: string; x: number; y: number; s: number}> = ({warna, x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={warna}>
    <rect x={-34} y={-26} width={68} height={40} />
    <path d="M-24 -26 C-30 -48 -10 -56 0 -72 C10 -56 30 -48 24 -26 Z" />
    <rect x={-0.9} y={-86} width={1.8} height={16} />
    <path d="M3.4 -90 a5 5 0 1 1 -5.6 -5.4 a4 4 0 1 0 5.6 5.4 Z" />
    <rect x={44} y={-84} width={9} height={98} />
    <rect x={41} y={-64} width={15} height={3.4} />
    <path d="M44 -84 C43 -92 47 -95 48.5 -102 C50 -95 54 -92 53 -84 Z" />
    <rect x={-53} y={-60} width={8} height={74} />
    <path d="M-53 -60 C-54 -67 -50 -70 -49 -76 C-48 -70 -44 -67 -45 -60 Z" />
  </g>
);

const Bintang: React.FC<{o: number; t: number}> = ({o, t}) => {
  const b = useMemo(() => {
    const r = acak(77);
    return new Array(96).fill(0).map(() => ({
      x: r() * 1080, y: r() ** 1.35 * 1180, r: 0.9 + r() ** 3 * 2.4, f: 0.4 + r() * 1.3, h: r() * 6.28,
    }));
  }, []);
  if (o < 0.01) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: o}}>
      {b.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#F6EFD9" opacity={0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t * s.f * 2.2 + s.h))} />
      ))}
    </svg>
  );
};

const lapisTopeng = (file: string, w: number, h: number, x: number, y: number, warna: string, o: number): React.CSSProperties => ({
  position: 'absolute',
  inset: 0,
  backgroundColor: warna,
  opacity: o,
  maskImage: `url(${staticFile(file)})`,
  maskSize: `${w}px ${h}px`,
  maskPosition: `${x}px ${y}px`,
  maskRepeat: 'repeat',
});

/** Partikel cahaya halus: hanyut ke atas, ukuran berbeda untuk kesan kedalaman. */
export const Debu: React.FC<{warna: string; o: number; jumlah?: number; benih?: number}> = ({warna, o, jumlah = 34, benih = 5}) => {
  const t = useDetik();
  const w = waktuDunia(t);
  const p = useMemo(() => {
    const r = acak(benih);
    return new Array(jumlah).fill(0).map((_, i) => ({
      x: r() * 1080, y: r() * 2000, z: 0.3 + r() ** 2 * 1.4, h: r() * 100, i,
    }));
  }, [benih, jumlah]);
  if (o < 0.01) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: o}}>
      <defs>
        <radialGradient id={`debu${benih}`}>
          <stop offset="0" stopColor={warna} stopOpacity={1} />
          <stop offset="0.35" stopColor={warna} stopOpacity={0.5} />
          <stop offset="1" stopColor={warna} stopOpacity={0} />
        </radialGradient>
      </defs>
      {p.map((d) => {
        const y = ((((d.y - w * 34 * d.z) % 2000) + 2000) % 2000) - 40;
        const x = d.x + riak(w * 0.16 + d.h, d.i) * 70;
        const kedip = 0.45 + 0.55 * Math.abs(Math.sin(w * 0.7 + d.h));
        return <circle key={d.i} cx={x} cy={y} r={3 + d.z * 6.5} fill={`url(#debu${benih})`} opacity={kedip * jepit(1.25 - d.z * 0.5)} />;
      })}
    </svg>
  );
};

const Matahari: React.FC<{s: Suasana; x: number; y: number; e: number; t: number}> = ({s, x, y, e, t}) => {
  if (s.matahari < 0.01) return null;
  const n = 1 + e * 0.07;
  const inti = campurWarna(s.cahaya, '#FFFFFF', 0.55);
  return (
    <>
      <div
        style={{
          position: 'absolute', inset: 0, opacity: s.matahari, mixBlendMode: 'screen',
          background: [
            `radial-gradient(circle at ${x}px ${y}px, ${alfa(inti, 0.95)} 0px, ${alfa(s.cahaya, 0.7)} ${70 * n}px, ${alfa(s.cahaya, 0.32)} ${210 * n}px, ${alfa(s.cahaya, 0.1)} ${470 * n}px, ${alfa(s.cahaya, 0)} ${860 * n}px)`,
            `radial-gradient(ellipse 1150px 210px at ${x}px ${y + 14}px, ${alfa(s.cahaya, 0.5)}, ${alfa(s.cahaya, 0)} 72%)`,
          ].join(','),
        }}
      />
      {s.berkas > 0.01 ? (
        <div
          style={{
            position: 'absolute', left: x - 1500, top: y - 1500, width: 3000, height: 3000,
            opacity: s.berkas * s.matahari * (0.75 + e * 0.35), mixBlendMode: 'screen',
            background: `repeating-conic-gradient(from ${t * 1.6}deg, ${alfa(s.cahaya, 0)} 0deg, ${alfa(s.cahaya, 0.34)} 5deg, ${alfa(s.cahaya, 0)} 11deg, ${alfa(s.cahaya, 0.16)} 17deg, ${alfa(s.cahaya, 0)} 24deg)`,
            maskImage: 'radial-gradient(circle, rgba(0,0,0,.95) 4%, rgba(0,0,0,.5) 22%, rgba(0,0,0,0) 52%)',
          }}
        />
      ) : null}
    </>
  );
};

/** Dunia latar yang hidup sepanjang video: satu fajar panjang dari awal sampai akhir. */
export const Atmosfer: React.FC<{matahariX?: number}> = ({matahariX = 540}) => {
  const t = useDetik();
  const w = waktuDunia(t);
  const s = suasanaPada(t);
  const e = energi(t);
  const garis = useMemo(() => LAPIS.map(punggung), []);
  // dorongan kamera sangat pelan supaya latar tidak pernah diam
  const zoom = kunci(t, [[0, 1.0], [CUE.rem - 0.04, 1.05], [CUE.niatMuncul - 0.08, 1.05], [SAAT.jujur[0] - 0.15, 1.1], [CUE.cakrawalaRedup + 0.5, 1.02], [CUE.benangKencang + 0.13, 1.0], [CUE.keluarGerbang + 0.7, 1.0], [CUE.fajar - 0.05, 1.02], [SAAT.panik[0] - 0.19, 1.07], [CUE.jalan - 0.2, 1.0], [CUE.outro + 0.05, 1.06]]);
  const ufuk = s.ufukY;
  return (
    <AbsoluteFill style={{backgroundColor: s.atas, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `540px ${Math.min(1500, ufuk)}px`}}>
        <AbsoluteFill
          style={{background: `linear-gradient(to bottom, ${s.atas} 0px, ${s.tengah} ${ufuk * 0.48}px, ${s.bawah} ${ufuk * 0.84}px, ${s.ufuk} ${ufuk}px, ${s.ufuk} 100%)`}}
        />
        <Bintang o={s.bintang} t={w} />
        <div style={{...lapisTopeng('tex/awan.webp', 2700, 1150, -w * 9, 60, s.awan, s.kuatAwan * 0.75), mixBlendMode: 'soft-light'}} />
        <div style={{...lapisTopeng('tex/awan.webp', 2100, 760, -w * 17 - 700, ufuk - 760, s.awan, s.kuatAwan * 0.8)}} />
        <Matahari s={s} x={matahariX} y={ufuk + s.matahariY} e={e} t={w} />
        {s.bukit > 0.01 ? (
          <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible', opacity: s.bukit}}>
            <defs>
              {LAPIS.map((l, i) => {
                const c = campurWarna(s.bukitJauh, s.bukitDekat, i / N);
                return (
                  <linearGradient key={i} id={`bk${i}`} x1="0" y1={-l.amp} x2="0" y2={430} gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor={c} />
                    <stop offset="1" stopColor={campurWarna(c, i >= N - 1 ? s.bukitDekat : s.bukitJauh, 0.55)} />
                  </linearGradient>
                );
              })}
              <radialGradient id="rim" cx={matahariX} cy={0} r={520} gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor={s.cahaya} stopOpacity={0.95} />
                <stop offset="1" stopColor={s.cahaya} stopOpacity={0} />
              </radialGradient>
            </defs>
            {LAPIS.map((l, i) => {
              const geser = Math.sin(w * 0.05) * 14 * l.p;
              return (
                <g key={i} transform={`translate(${geser} ${ufuk + l.y})`}>
                  {i === 1 ? <Masjid warna={campurWarna(s.bukitJauh, s.bukitDekat, 1.25 / N)} x={806} y={tinggiPunggung(l, 1, 806) - 4} s={1.02} /> : null}
                  {i === 3
                    ? POHON.map((o, k) => (
                        <Palem key={o.x} x={o.x} y={tinggiPunggung(l, 3, o.x) + 5} s={o.s} cermin={k % 2 ? -1 : 1} warna={campurWarna(s.bukitJauh, s.bukitDekat, 3 / N)} goyang={Math.sin(w * 0.9 + k) * 2.5} />
                      ))
                    : null}
                  <path d={`${garis[i]}L1200 1500L-120 1500Z`} fill={`url(#bk${i})`} />
                  {i < 3 ? <path d={garis[i]} fill="none" stroke="url(#rim)" strokeWidth={2.4} opacity={jepit(s.matahari) * (0.75 - i * 0.2)} /> : null}
                </g>
              );
            })}
          </svg>
        ) : null}
        <div
          style={{
            ...lapisTopeng('tex/kabut.webp', 2400, 420, -w * 24, ufuk + 40, campurWarna(s.awan, s.ufuk, 0.45), (0.18 + s.kuatAwan * 0.5) * s.bukit),
            top: ufuk - 60, bottom: 'auto', height: 520,
            maskImage: `url(${staticFile('tex/kabut.webp')}), linear-gradient(to bottom, transparent, black 30%, black 55%, transparent)`,
            maskPosition: `${-w * 24}px 0px, 0 0`, maskSize: '2400px 520px, 100% 100%', maskComposite: 'intersect',
          }}
        />
      </AbsoluteFill>
      <Debu warna={campurWarna(s.cahaya, '#FFFFFF', 0.15)} o={0.35 + s.matahari * 0.4} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 78% 66% at 50% 47%, rgba(0,0,0,0) 45%, rgba(2,10,10,${0.72 * s.vinyet}) 118%)`}} />
    </AbsoluteFill>
  );
};

/** Grain film tipis: memberi tekstur sekaligus mencegah gradasi "bergaris" setelah kompresi TikTok. */
export const Grain: React.FC<{o?: number}> = ({o = 0.06}) => {
  const t = useDetik();
  const f = Math.floor(t * 15);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile('tex/grain.png')})`,
        backgroundPosition: `${(f * 197) % 540}px ${(f * 331) % 540}px`,
        mixBlendMode: 'overlay',
        opacity: o,
        pointerEvents: 'none',
      }}
    />
  );
};
