import React from 'react';
import { CUE, K, LEBAR, TINGGI } from '../timeline';
import { Batu } from '../komponen/Batu';
import { titikBenang } from '../komponen/Benang';
import { DuniaBeban, Tunas } from '../komponen/DuniaBeban';
import { Pejalan, PUNGGUNG } from '../komponen/Pejalan';
import { acak, acakAntara, E, jepit, lerp, pegas, prog } from '../lib/gerak';
import { jalur } from '../lib/kurva';
import { diLereng, kamLereng, KEPALA, langkahPejalan, pLereng, xPejalan } from '../lib/pose';
import { F, W } from '../lib/tema';
import { useSuara, useT } from '../lib/waktu';

const OMONGAN: { teks: string; x: number; y: number; kiri: boolean; rot: number }[] = [
  { teks: 'Kok gitu-gitu aja?', x: 334, y: 756, kiri: true, rot: -2.4 },
  { teks: 'Telat banget, sih.', x: 694, y: 906, kiri: false, rot: 1.8 },
  { teks: 'Emang bisa?', x: 276, y: 1058, kiri: true, rot: 1.4 },
  { teks: 'Tuh, kan… gagal.', x: 698, y: 1208, kiri: false, rot: -1.7 },
  { teks: 'Udah, nyerah aja.', x: 336, y: 1360, kiri: true, rot: 1.9 },
];

/** "omongan orang yang nggak membangun": satu balon untuk tiap kata, makin riuh. */
const BalonOmongan: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  if (t > CUE.kepala + 0.7) return null;
  return (
    <>
      {OMONGAN.map((o, i) => {
        const a = CUE.balon[i] - 0.05;
        const p = pegas(t - a, 2.7, 0.46);
        const pergi = prog(t, CUE.kepala - 0.12 + i * 0.045, CUE.kepala + 0.38 + i * 0.045, E.in);
        if (t < a) return null;
        const gx = 5 * Math.sin(t * 2.3 + i * 1.7), gy = 6 * Math.cos(t * 1.9 + i * 2.3);
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: lerp(o.x, -30, pergi), top: lerp(o.y, 1002, pergi), width: 0, height: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              transform: `translate(${gx}px, ${gy}px) rotate(${o.rot + Math.sin(t * 2 + i) * 0.7}deg) scale(${(p * (1 - 0.86 * pergi) * (1 + 0.02 * suara)).toFixed(4)})`, opacity: jepit((t - a) / 0.09) * (1 - prog(pergi, 0.55, 1, E.lin)),
              filter: pergi > 0.04 ? `blur(${7 * pergi}px)` : undefined,
            }}
          >
            <div data-teks={`omongan-${i}`} style={{ position: 'relative', flex: 'none', padding: '25px 42px 27px', borderRadius: 40, whiteSpace: 'nowrap', background: 'linear-gradient(170deg, #37535B 0%, #24393F 100%)', boxShadow: '0 22px 46px rgba(0,0,0,.42), inset 0 1.5px 0 rgba(255,255,255,.14)', fontFamily: F.sans, fontWeight: 600, fontSize: 45, lineHeight: '52px', letterSpacing: '-0.02em', wordSpacing: '0.1em', color: '#D6E2DF' }}>
              {o.teks}
              <svg width={54} height={40} style={{ position: 'absolute', bottom: -30, [o.kiri ? 'left' : 'right']: 44, overflow: 'visible', transform: o.kiri ? undefined : 'scaleX(-1)' }}><path d="M2 -4 L50 -4 C 32 10 18 26 -6 34 C 4 22 6 8 2 -4Z" fill="#24393F" /></svg>
            </div>
          </div>
        );
      })}
    </>
  );
};

const PROFIL = 'M 128 742 C 124 668 112 624 86 574 C 38 506 10 420 18 318 C 32 134 164 16 330 16 C 470 16 552 94 566 214 C 570 244 564 264 566 288 C 570 318 596 354 612 384 C 622 404 612 416 584 420 C 580 432 588 442 594 452 C 598 462 592 470 580 474 C 592 482 594 492 586 502 C 578 512 580 522 584 538 C 592 578 566 604 520 606 C 474 608 440 612 424 640 C 412 666 416 704 424 742 Z';
const gerakKepala = (t: number): React.CSSProperties => {
  const p = pegas(t - CUE.kepala, 1.5, 0.75);
  const keluar = prog(t, CUE.lereng - 0.02, CUE.lereng + 0.42, E.in);
  return { position: 'absolute', inset: 0, opacity: prog(t, CUE.kepala, CUE.kepala + 0.35, E.out) * (1 - keluar), transform: `translate(${(1 - p) * 70}px, 0)`, filter: keluar > 0.03 ? `blur(${10 * keluar}px)` : undefined };
};
const kepalaTampil = (t: number) => t >= CUE.kepala - 0.05 && t <= CUE.lereng + 0.6;
/** "Nggak semua suara layak dikasih tempat di kepala": ribut di luar, tenang di dalam. */
const Kepala: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  if (!kepalaTampil(t)) return null;
  const saring = prog(t, CUE.saring, CUE.saring + 0.9, E.inOut);
  const tenang = prog(t, K.k12.kata[6].mulai - 0.1, K.k12.kata[7].mulai + 0.35, E.out);
  const s = KEPALA.w / 620;
  return (
    <div style={gerakKepala(t)}>
      <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <linearGradient id="kpl" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3C6467" /><stop offset="0.45" stopColor="#213D41" /><stop offset="1" stopColor="#14282B" /></linearGradient>
          <linearGradient id="kplg" x1="1" y1="0" x2="0" y2="0.8"><stop offset="0" stopColor="#F4DDA8" stopOpacity="0.95" /><stop offset="0.5" stopColor="#CFE0D2" stopOpacity="0.42" /><stop offset="1" stopColor="#CFE0D2" stopOpacity="0.08" /></linearGradient>
          <radialGradient id="kplc"><stop offset="0" stopColor="#FFE3A0" stopOpacity="0.8" /><stop offset="0.35" stopColor="#F4CB7C" stopOpacity="0.38" /><stop offset="0.7" stopColor="#F2C775" stopOpacity="0.1" /><stop offset="1" stopColor="#F2C775" stopOpacity="0" /></radialGradient>
          <clipPath id="kplk"><path d={PROFIL} /></clipPath>
          <linearGradient id="kplm" x1="0" y1="0" x2="0" y2="1"><stop offset="0.72" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
          <mask id="kplq" maskUnits="userSpaceOnUse" x="-50" y="-50" width="720" height="800"><rect x="-50" y="-50" width="720" height="800" fill="url(#kplm)" /></mask>
        </defs>
        <g transform={`translate(${KEPALA.x} ${KEPALA.y}) scale(${s})`} mask="url(#kplq)">
          <path d={PROFIL} fill="url(#kpl)" />
          <g clipPath="url(#kplk)">
            <rect x={-40} y={-40} width={720} height={820} fill="#081315" opacity={0.44 * (1 - saring)} />
            <circle cx={300} cy={262} r={430 * (0.55 + 0.45 * tenang)} fill="url(#kplc)" opacity={0.1 + 0.9 * tenang * (0.9 + 0.2 * suara)} />
          </g>
          <path d={PROFIL} fill="none" stroke="url(#kplg)" strokeWidth={4} />
          {/* perisai lembut di belakang kepala */}
          <path d={PERISAI} fill="none" stroke={W.emas} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={`${saring} 1`} opacity={0.95 * saring * (1 - 0.35 * tenang)} />
          <path d={PERISAI} fill="none" stroke={W.emas} strokeWidth={24} strokeLinecap="round" opacity={0.13 * saring} />
        </g>
      </svg>
    </div>
  );
};
const PERISAI = 'M 34 560 C -34 470 -52 380 -36 288 C -14 150 78 34 214 -8';

/** Potongan omongan dari belakang yang tertahan di batas, dan tunas yang tumbuh di garis yang sudah tenang. */
const IsiKepala: React.FC = () => {
  const t = useT();
  if (!kepalaTampil(t)) return null;
  return (
    <div style={gerakKepala(t)}>
      <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {Array.from({ length: 15 }, (_, i) => {
          const lahir = 31.15 + i * 0.17;
          const dt = t - lahir;
          if (dt < 0 || dt > 1.5) return null;
          const y0 = 1000 + acakAntara(i * 3.7, -235, 215);
          const batas = 324 + 0.0011 * (y0 - 960) ** 2;
          const tiba = 0.55;
          const lolos = lahir + tiba < CUE.saring + 0.25;
          const x = dt < tiba ? lerp(-70, batas - 60, dt / tiba) : lolos ? lerp(batas - 60, batas + 130, (dt - tiba) / 0.45) : batas - 60 - 150 * (1 - Math.exp(-3 * (dt - tiba)));
          const o = dt < tiba ? 1 : 1 - jepit((dt - tiba) / (lolos ? 0.4 : 0.6));
          const u = acakAntara(i, 0.75, 1.15);
          return (
            <g key={i} transform={`translate(${x} ${y0 + (lolos || dt < tiba ? 0 : 70 * (dt - tiba) ** 2)}) rotate(${acakAntara(i + 9, -9, 9)}) scale(${u})`} opacity={o * 0.92}>
              <rect x={-42} y={-24} width={84} height={48} rx={22} fill="#3A5A62" /><path d="M-22 18 L-34 38 L-4 22Z" fill="#3A5A62" />
              {[-20, 0, 20].map((q) => <circle key={q} cx={q} cy={0} r={5} fill="#BFD0CE" />)}
            </g>
          );
        })}
        <Tunas x={596} y={titikBenang((596 + 60) / 1200, t)[1] + 3} p={pegas(t - K.k12.kata[6].mulai + 0.05, 1.7, 0.55)} s={2.05} warna="#D3E6BB" t={t} />
      </svg>
    </div>
  );
};

const punggung = (x: number, f: number, d: number) => d + 88 * Math.sin(x / (250 * f) + f * 3) + 46 * Math.sin(x / (110 * f) + f * 7) + 20 * Math.sin(x / (47 * f) + f);
const lerengTampil = (t: number) => t >= CUE.lereng && t <= 41.1;
const gerakLereng = (t: number): React.CSSProperties => {
  const keluar = prog(t, 40.5, 40.84, E.in);
  return { position: 'absolute', inset: 0, opacity: prog(t, CUE.lereng + 0.04, CUE.lereng + 0.5, E.out) * (1 - keluar), filter: keluar > 0.03 ? `blur(${9 * keluar}px)` : undefined };
};
const LAPIS = [
  { f: 1.5, par: 0.05, y: 1040, w: ['#2B4A52', '#1C343A'] },
  { f: 1.05, par: 0.11, y: 1150, w: ['#22414A', '#152A2F'] },
  { f: 0.78, par: 0.2, y: 1270, w: ['#1A343A', '#0F2024'] },
];
/** "Yang paham beratnya langkahmu cuma kamu… dan Allah yang selalu melihat usahamu dalam diam." */
const LerengLatar: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  if (!lerengTampil(t)) return null;
  const k = kamLereng(t);
  const x = xPejalan(t);
  const buka = prog(t, CUE.langitTerbuka, CUE.langitTerbuka + 1.5, E.lembut);
  const [px, py] = diLereng(x, t);
  const garis = Array.from({ length: 61 }, (_, i) => pLereng(i / 60, t));
  return (
    <div style={gerakLereng(t)}>
      <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          {LAPIS.map((l, i) => <linearGradient key={i} id={`gn${i}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={l.w[0]} /><stop offset="0.5" stopColor={l.w[1]} /><stop offset="1" stopColor={l.w[1]} stopOpacity="0" /></linearGradient>)}
          <linearGradient id="lrg" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={py - 100} y2={py + 620}><stop offset="0" stopColor="#1C3A3C" /><stop offset="0.35" stopColor="#10262A" /><stop offset="1" stopColor="#081517" /></linearGradient>
          <radialGradient id="lrgc"><stop offset="0" stopColor="#FFE9B4" stopOpacity="0.55" /><stop offset="0.4" stopColor="#FFE2A2" stopOpacity="0.2" /><stop offset="1" stopColor="#FFE2A2" stopOpacity="0" /></radialGradient>
          <clipPath id="lrgk"><path d={`${jalur(garis)} L1160 1990 L-60 1990Z`} /></clipPath>
        </defs>
        {/* bintang: langit terbuka saat nama Allah disebut */}
        {Array.from({ length: 110 }, (_, i) => {
          const a = acak(i * 2.3) * 1140 - 30, b = acak(i * 4.9) ** 1.3 * 1050;
          const p = prog(t, CUE.langitTerbuka + acak(i) * 1.1, CUE.langitTerbuka + 0.6 + acak(i) * 1.1, E.out);
          return <circle key={i} cx={a} cy={b} r={acakAntara(i * 1.3, 1, 3.4) * p} fill="#FFF6DD" opacity={jepit((0.4 + 0.5 * Math.sin(t * acakAntara(i, 1, 3) + i)) * 0.8 * p + 0.12 * p)} />;
        })}
        {LAPIS.map((l, i) => {
          const pts = Array.from({ length: 49 }, (_, j) => { const sx = -60 + j * 25; return [sx, punggung(sx / lerp(1, k.s, 0.35) + x * l.par * 4, l.f, l.y) - 40 * buka] as [number, number]; });
          return <path key={i} d={`${jalur(pts)} L1160 1960 L-60 1960Z`} fill={`url(#gn${i})`} opacity={0.9} />;
        })}
      </svg>
      {/* cahaya turun pelan dari atas: hanya gradasi, tanpa tepi dan tanpa bentuk */}
      <div style={{ position: 'absolute', inset: -60, opacity: buka * (0.88 + 0.16 * suara), background: `radial-gradient(ellipse 760px 1560px at ${px + 40}px -260px, rgba(255,240,202,.6) 0%, rgba(255,235,188,.4) 26%, rgba(255,230,172,.2) 52%, rgba(255,228,165,.06) 78%, rgba(255,228,165,0) 100%)` }} />
      <div style={{ position: 'absolute', left: px - 460, top: py - 560, width: 920, height: 920, opacity: buka * (0.75 + 0.2 * suara), background: 'radial-gradient(circle, rgba(255,232,178,.34) 0%, rgba(255,228,165,.13) 38%, rgba(255,228,165,0) 68%)' }} />
      <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <path d={`${jalur(garis)} L1160 1990 L-60 1990Z`} fill="url(#lrg)" />
        <g clipPath="url(#lrgk)"><ellipse cx={px} cy={py + 10} rx={430} ry={250} fill="url(#lrgc)" opacity={0.75 * buka} /></g>
      </svg>
    </div>
  );
};
const Lereng: React.FC = () => {
  const t = useT();
  if (!lerengTampil(t)) return null;
  const k = kamLereng(t);
  const x = xPejalan(t);
  const buka = prog(t, CUE.langitTerbuka, CUE.langitTerbuka + 1.5, E.lembut);
  const [px, py] = diLereng(x, t);
  const sk = 0.98 * k.s;
  const miring = Math.atan2(diLereng(x + 20, t)[1] - diLereng(x - 20, t)[1], 40 * k.s);
  const terakhir = Math.floor(langkahPejalan(t));
  return (
    <div style={gerakLereng(t)}>
      <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {/* jejak langkah: satu per satu menyala */}
        {Array.from({ length: Math.max(0, terakhir + 6) }, (_, j) => {
          const n = terakhir - j;
          const wx = (n - 0.096) * 52 + 26;
          const [fx, fy] = diLereng(wx, t, 15);
          if (fx < -40) return null;
          const nyala = prog(t, K.k14.kata[4].mulai + (10 - j) * 0.085, K.k14.kata[4].mulai + 0.25 + (10 - j) * 0.085, E.out);
          const a = (Math.atan2(diLereng(wx + 15, t)[1] - diLereng(wx - 15, t)[1], 30 * k.s) * 180) / Math.PI;
          return (
            <g key={n} transform={`translate(${fx} ${fy}) rotate(${a}) scale(${k.s})`}>
              <ellipse rx={30} ry={13} fill={W.emas} opacity={0.32 * nyala} />
              <ellipse rx={13} ry={4.6} fill={nyala > 0.02 ? W.emasTerang : '#050E10'} opacity={lerp(0.55, 1, nyala)} />
            </g>
          );
        })}
      </svg>
      <Batu i={2} x={px + PUNGGUNG[0] * sk - 10 * k.s} y={py + PUNGGUNG[1] * sk + 2 * Math.cos(langkahPejalan(t) * Math.PI * 2) * k.s} d={104 * sk} rot={0.16 + 0.02 * Math.sin(langkahPejalan(t) * Math.PI)} nyala={0.9} cahaya={lerp(1.05, 1.25, buka)} />
      <Pejalan x={px} y={py} s={sk} t={t} langkah={langkahPejalan(t)} gerak={1 - prog(t, 40.05, 40.6)} beban={1} miring={miring} tengadah={prog(t, 39.9, 40.5, E.lembut)} />
    </div>
  );
};

/** Lapisan di belakang benang. */
export const Babak3Latar: React.FC = () => (
  <>
    <Kepala />
    <LerengLatar />
  </>
);
export const Babak3: React.FC = () => (
  <>
    <IsiKepala />
    <BalonOmongan />
    <Lereng />
  </>
);
/** Rumah cerita, kunjungan ke-3: beban kedua lepas. */
export const Lepas2: React.FC = () => <DuniaBeban masuk={[40.54, 40.84]} keluar={[42.1, 42.44]} />;
