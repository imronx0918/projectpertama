import React from 'react';
import { bidangBenang } from '../komponen/Benang';
import { Batu } from '../komponen/Batu';
import { Tunas } from '../komponen/DuniaBeban';
import { Pejalan } from '../komponen/Pejalan';
import { CUE, DAHULU, K, LEBAR, PILIHAN, TINGGI } from '../timeline';
import { susunAngka } from '../lib/angka';
import { acak, acakAntara, E, getar, jendela, jepit, lerp, pegas, prog } from '../lib/gerak';
import { jalur } from '../lib/kurva';
import { CAKRAWALA_Y, cakrawala, CX, diFajar, kamFajar, KOMENTAR } from '../lib/pose';
import { F, W } from '../lib/tema';
import { useSuara, useT } from '../lib/waktu';
import { PohonJauh, TITIK_POHON } from './Babak4';

const isi: React.CSSProperties = { position: 'absolute', inset: 0 };
const w27 = K.k27.kata.map((k) => k.mulai);
const w28 = K.k28.kata.map((k) => k.mulai);
const w29 = K.k29.kata.map((k) => k.mulai);
const angka27 = susunAngka('2027', 272, 13);

// ───────────────────────── Fajar 2027 ─────────────────────────
/** Kamera turun ke rumput tempat tiga batu tadi diletakkan. */
const turun = (t: number) => prog(t, CUE.pilihan, CUE.pilihan + 0.85, E.inOut);
const gerakFajar = (t: number): React.CSSProperties => {
  const m = turun(t);
  return { ...isi, opacity: prog(t, CUE.fajar + 0.02, CUE.fajar + 0.6, E.out) * (1 - prog(t, CUE.outro - 0.04, CUE.outro + 0.4, E.lembut)), transform: `translateY(${-250 * m}px) scale(${1 + 0.16 * m})`, transformOrigin: `${CX}px ${CAKRAWALA_Y}px`, filter: m > 0.02 ? `blur(${(9 * m).toFixed(1)}px)` : undefined };
};
const kedalaman = (d: number, t: number): React.CSSProperties => ({ ...isi, transformOrigin: `${CX}px ${CAKRAWALA_Y}px`, transform: `scale(${(1 + (kamFajar(t) - 1) * d).toFixed(5)})` });

const gunung = (x: number, f: number, d: number) => d - 74 * Math.abs(Math.sin(x / (178 * f) + f * 5)) ** 1.5 - 40 * Math.sin(x / (97 * f) + f * 2) - 12 * Math.sin(x / (41 * f));
export const punggungB = (x: number) => 1348 + 26 * Math.sin(x / 205 + 0.5) + 9 * Math.sin(x / 83 + 2);
const punggungC = (x: number) => 1500 - 30 * Math.sin(x / 260 + 1.2) + 10 * Math.sin(x / 90);
const bidangBukit = (f: (x: number) => number) => `${jalur(Array.from({ length: 81 }, (_, i) => { const x = -400 + i * 23; return [x, f(x)] as [number, number]; }))} L1450 2500 L-400 2500Z`;

const Burung: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 9 }, (_, i) => {
      const lahir = i < 4 ? 70.2 + i * 0.22 : 73.2 + (i - 4) * 0.16;
      const dt = t - lahir;
      if (dt < 0) return null;
      const x = -60 + dt * acakAntara(i * 3, 150, 205) + (i % 3) * 34, y = acakAntara(i * 7, 610, 800) - dt * 9 + 12 * Math.sin(dt * 1.4 + i);
      const f = Math.sin(t * acakAntara(i, 9, 12) + i * 2);
      const s = acakAntara(i * 5, 0.8, 1.5);
      return <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d={`M-20 ${-9 * f} Q -9 ${-6 - 5 * f} 0 0 Q 9 ${-6 - 5 * f} 20 ${-9 * f}`} fill="none" stroke="#5E7F70" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" opacity={0.75 * jepit(dt * 3)} />;
    })}
  </>
);

const FajarLatar: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  if (t < CUE.fajar || t > CUE.outro + 0.5) return null;
  const terbit = prog(t, CUE.fajar - 0.1, 72.4, E.out);
  const sy = lerp(1250, 912, terbit);
  const angka = 1 - prog(t, CUE.pilihan - 0.16, CUE.pilihan + 0.18, E.in);
  return (
    <div style={gerakFajar(t)}>
      {/* matahari */}
      <div style={{ position: 'absolute', left: CX - 760, top: sy - 760, width: 1520, height: 1520, background: 'radial-gradient(circle, rgba(255,250,226,.98) 0%, rgba(255,240,196,.72) 17%, rgba(255,231,170,.34) 34%, rgba(255,228,160,.1) 54%, rgba(255,228,160,0) 70%)', opacity: 0.94 + 0.1 * suara }} />
      <div style={{ position: 'absolute', left: CX - 196, top: sy - 196, width: 392, height: 392, borderRadius: 400, background: 'radial-gradient(circle at 50% 42%, #FFFFFB 0%, #FFFAE4 52%, #FFEFC0 100%)', boxShadow: '0 0 90px 24px rgba(255,246,214,.9)' }} />
      <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible' }}><Burung t={t} /></svg>
      {/* gunung jauh */}
      <div style={kedalaman(0.42, t)}>
        <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible' }}>
          <defs>
            <linearGradient id="fg1" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="960" y2="1200"><stop offset="0" stopColor="#B9D0C2" /><stop offset="1" stopColor="#EFE7CB" /></linearGradient>
            <linearGradient id="fg2" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="1040" y2="1220"><stop offset="0" stopColor="#9FC0AC" /><stop offset="1" stopColor="#DCE0BE" /></linearGradient>
          </defs>
          <path d={bidangBukit((x) => gunung(x, 1.5, 1118))} fill="url(#fg1)" opacity={0.85} />
          <path d={bidangBukit((x) => gunung(x + 300, 1.02, 1166))} fill="url(#fg2)" opacity={0.9} />
        </svg>
      </div>
      {/* 2027 berdiri utuh di cakrawala */}
      <div style={{ ...kedalaman(0.8, t), opacity: angka }}>
        <div data-teks="tahun-2027" style={{ position: 'absolute', left: CX - angka27.lebar / 2, width: angka27.lebar, top: 902, height: 236, fontFamily: F.sans, fontWeight: 800, fontSize: 272, lineHeight: '236px' }}>
          {'2027'.split('').map((c, i) => {
            const a = i < 3 ? w27[5] - 0.02 + i * 0.13 : w27[6];
            const p = pegas(t - a + DAHULU, 1.7, 0.58);
            return <span key={i} style={{ position: 'absolute', left: angka27.posisi[i], top: 0, opacity: prog(t, a - DAHULU, a + 0.16, E.out), transform: `translateY(${(1 - p) * 44}px)`, color: '#1D5141', background: 'linear-gradient(180deg, #2C6B56 20%, #17463A 82%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{c}</span>;
          })}
        </div>
      </div>
      {/* bukit di bawah cakrawala: tepi atasnya = benang */}
      <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible' }}>
        <defs><linearGradient id="fg3" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="1140" y2="1480"><stop offset="0" stopColor="#D9E2BC" /><stop offset="0.35" stopColor="#B7CFA9" /><stop offset="1" stopColor="#94B794" /></linearGradient></defs>
        <path d={`${jalur(Array.from({ length: 61 }, (_, i) => { const x = -90 + i * 21; return [x, cakrawala(x, t)] as [number, number]; }))} L1190 2100 L-90 2100Z`} fill="url(#fg3)" />
      </svg>
      <div style={{ position: 'absolute', left: -80, right: -80, top: 1150, height: 190, background: 'linear-gradient(180deg, rgba(255,250,228,.62), rgba(255,250,228,0))' }} />
    </div>
  );
};

// posisi tiga batu yang ditinggalkan di punggung bukit
const TUMPUK: { x: number; dy: number; d: number; rot: number }[] = [
  { x: 270, dy: -25, d: 66, rot: -0.06 },
  { x: 305, dy: -76, d: 60, rot: 0.05 },
  { x: 338, dy: -22, d: 60, rot: 0.1 },
];
const DB = 1.42;
const diB = (x: number, y: number, t: number) => diFajar(x, y, DB, t);
const pejalanX = (t: number) => 372 + 58 * Math.max(0, Math.min(t, 74.6) - 69.7);

const FajarDepan: React.FC = () => {
  const t = useT();
  if (t < CUE.fajar || t > CUE.outro + 0.5) return null;
  const x = pejalanX(t);
  const langkah = x / 43;
  const m = turun(t);
  if (m > 0.995) return null;
  return (
    <div style={{ ...gerakFajar(t), opacity: Number(gerakFajar(t).opacity) * (1 - prog(m, 0.35, 0.95, E.lin)) }}>
      <div style={kedalaman(DB, t)}>
        <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible' }}>
          <defs><linearGradient id="fg4" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="1335" y2="1690"><stop offset="0" stopColor="#A5C49C" /><stop offset="0.4" stopColor="#7FA888" /><stop offset="1" stopColor="#648F77" /></linearGradient></defs>
          <path d={bidangBukit(punggungB)} fill="url(#fg4)" />
          <path d={jalur(Array.from({ length: 81 }, (_, i) => { const q = -400 + i * 23; return [q, punggungB(q)] as [number, number]; }))} fill="none" stroke="#F3F0C8" strokeOpacity={0.75} strokeWidth={3} />
          {/* rumput di punggung bukit */}
          {Array.from({ length: 90 }, (_, i) => { const q = -60 + i * 13.4 + acak(i) * 9, y = punggungB(q) + 2, h = acakAntara(i * 3.7, 7, 17), b = 3 * Math.sin(t * 1.9 + q / 60); return <path key={i} d={`M${q} ${y} q ${b * 0.3} ${-h * 0.6} ${b} ${-h}`} fill="none" stroke="#7DA584" strokeWidth={2.6} strokeLinecap="round" />; })}
        </svg>
        <div style={{ ...isi, transformOrigin: `${TITIK_POHON.x}px ${TITIK_POHON.y}px`, transform: `translate(${934 - TITIK_POHON.x}px, ${punggungB(934) - TITIK_POHON.y + 4}px) scale(0.27)` }}><PohonJauh t={t} /></div>
        <Pejalan x={x} y={punggungB(x)} s={0.82} t={t} langkah={langkah} gerak={1 - prog(t, 74.2, 74.7)} miring={Math.atan2(punggungB(x + 12) - punggungB(x - 12), 24)} pagi tengadah={prog(t, 74.2, 74.9, E.lembut)} />
        <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible' }}>
          <defs><linearGradient id="fg5" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="1470" y2="1810"><stop offset="0" stopColor="#6E9C80" /><stop offset="1" stopColor="#3F7460" /></linearGradient></defs>
          <path d={bidangBukit(punggungC)} fill="url(#fg5)" />
          {Array.from({ length: 120 }, (_, i) => { const q = -80 + i * 10.4 + acak(i * 2) * 8, y = punggungC(q) + 3, h = acakAntara(i * 2.7, 14, 40), b = 7 * Math.sin(t * 1.7 + q / 70); return <path key={i} d={`M${q} ${y} q ${b * 0.3} ${-h * 0.6} ${b} ${-h}`} fill="none" stroke={i % 3 ? '#5F9076' : '#86AE8B'} strokeWidth={3.4} strokeLinecap="round" />; })}
          {Array.from({ length: 22 }, (_, i) => { const q = 10 + acak(i * 7) * 1060, y = punggungC(q) - acakAntara(i * 3, 20, 46), b = 6 * Math.sin(t * 1.7 + q / 70); return <circle key={i} cx={q + b} cy={y} r={acakAntara(i, 4, 7.5)} fill={i % 3 ? '#FFFDF1' : '#F2D088'} />; })}
        </svg>
      </div>
    </div>
  );
};

// ───────────────────────── Tiga pilihan ─────────────────────────
const KOLOM = [CX - 288, CX, CX + 288];
const BARIS_Y = 906;
const D = 226;
/** Batu di tumpukan -> maju satu per satu tepat di "tiga", "hal", "tadi" -> disorot bergantian -> terangkat di "lepas?". */
const TigaPilihan: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  if (t < CUE.fajar || t > CUE.outro + 0.5) return null;
  const muncul = prog(t, CUE.fajar + 0.2, CUE.fajar + 0.7, E.out);
  const hilang = prog(t, CUE.outro - 0.06, CUE.outro + 0.26, E.inOut);
  const mb = turun(t);
  const lepas = pegas(t - w28[9] + 0.05, 0.95, 0.5);
  const sorot = [
    jendela(t, w28[4] - 0.06, w28[4] + 0.14, w28[5] - 0.02, w28[5] + 0.12),
    jendela(t, w28[5] - 0.02, w28[5] + 0.14, w28[7] - 0.06, w28[7] + 0.08),
    jendela(t, w28[7] - 0.06, w28[7] + 0.12, w28[9] - 0.06, w28[9] + 0.12),
  ];
  const adaSorot = Math.max(...sorot);
  const alas = prog(t, CUE.pilihan + 0.12, CUE.pilihan + 0.9, E.out);
  return (
    <div style={{ ...isi, opacity: muncul * (1 - hilang), transform: `translateY(${60 * hilang}px)` }}>
      {/* rumput dekat tempat batu diletakkan */}
      {alas > 0.001 && (
        <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible', opacity: jepit(alas * 1.6), transform: `translateY(${(1 - alas) * 760}px)` }}>
          <defs><linearGradient id="alas" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="990" y2="1700"><stop offset="0" stopColor="#EDF1DB" /><stop offset="0.25" stopColor="#DDE8CD" /><stop offset="1" stopColor="#BFD5B8" /></linearGradient></defs>
          <path d="M-90 1044 Q 540 964 1170 1044 L1170 2100 L-90 2100Z" fill="url(#alas)" />
          <path d="M-90 1044 Q 540 964 1170 1044" fill="none" stroke="#FFFEF2" strokeWidth={4} />
          {Array.from({ length: 74 }, (_, i) => { const q = -40 + i * 15.6 + acak(i * 5) * 10, y = 1044 - 40 * (1 - ((q - CX) / 630) ** 2) + 3, h = acakAntara(i * 2.1, 10, 30), b = 5 * Math.sin(t * 1.8 + q / 64); return <path key={i} d={`M${q} ${y} q ${b * 0.3} ${-h * 0.6} ${b} ${-h}`} fill="none" stroke="#BCD3B0" strokeWidth={3} strokeLinecap="round" />; })}
        </svg>
      )}
      {PILIHAN.map((o, i) => {
        const tiba = w28[1 + i] + 0.1;
        const m = prog(t, tiba - 0.62, tiba, E.inOut);
        const c = TUMPUK[i];
        const [bx, by0] = diB(c.x, punggungB(c.x) + c.dy, t);
        const sb = 1 + (kamFajar(t) - 1) * DB;
        // ikut kamera turun selama masih di tumpukan
        const sm = 1 + 0.16 * mb;
        const by = CAKRAWALA_Y + (by0 - CAKRAWALA_Y) * sm - 250 * mb, bxx = CX + (bx - CX) * sm;
        const hentak = getar(t - tiba, 2.4, 0.22);
        const s = sorot[i];
        const x = lerp(bxx, KOLOM[i], m);
        const y = lerp(by, BARIS_Y, m) - 150 * Math.sin(Math.PI * m) * (1 - m) + 10 * hentak - 30 * s - lepas * (58 + 7 * Math.sin(t * 1.9 + i * 1.8));
        const d = lerp(c.d * sb * sm, D, m) * (1 + 0.045 * s);
        const redup = 1 - 0.34 * (adaSorot - s) * (1 - lepas);
        const teks = prog(t, tiba - 0.06, tiba + 0.3, E.out);
        const naik = pegas(t - tiba + 0.06, 2.1, 0.6);
        return (
          <React.Fragment key={o.nomor}>
            {m > 0.5 && <div style={{ position: 'absolute', left: KOLOM[i] - 118, top: 1000, width: 236, height: 40, borderRadius: '50%', background: `radial-gradient(ellipse, rgba(52,86,66,${(0.42 * (1 - 0.55 * lepas) * jepit((m - 0.5) * 2.2)).toFixed(3)}) 0%, rgba(52,86,66,0) 70%)`, transform: `scale(${1 - 0.18 * lepas - 0.08 * s})` }} />}
            <div style={{ position: 'absolute', left: x - 260, top: y - 260, width: 520, height: 520, opacity: Math.max(s, 0.85 * lepas) * (0.88 + 0.2 * suara), background: 'radial-gradient(circle, rgba(255,226,140,.95) 0%, rgba(255,222,132,.55) 36%, rgba(255,226,150,0) 66%)' }} />
            {lepas > 0.05 && Array.from({ length: 9 }, (_, j) => { const f = (((t - w28[9]) * 0.7 + acak(j * 3 + i)) % 1 + 1) % 1; return <div key={j} style={{ position: 'absolute', left: KOLOM[i] + acakAntara(j * 5 + i * 9, -96, 96) - 4, top: 1020 - 330 * f, width: 8, height: 8, borderRadius: 8, background: j % 2 ? '#FFFEF4' : '#E2B75D', opacity: Math.sin(Math.PI * f) * jepit(lepas) }} />; })}
            <Batu i={i + 1} x={x} y={y} d={d} rot={lerp(c.rot, [-0.05, 0.03, 0.05][i], m) + 0.02 * Math.sin(t * 1.3 + i * 2) * lepas} nyala={0.9 + 0.5 * Math.max(s, lepas)} cahaya={1.02 + 0.08 * s} pagi opacity={redup} />
            {teks > 0.01 && (
              <div style={{ opacity: teks * redup }}>
                <div data-teks={`pilih-${i}`} style={{ position: 'absolute', left: KOLOM[i] - 60, width: 120, top: 1044, height: 128, display: 'flex', justifyContent: 'center', fontFamily: F.serif, fontSize: 158, lineHeight: '134px', color: W.emasTua, transform: `translateY(${(1 - naik) * 36}px) scale(${1 + 0.12 * s})`, transformOrigin: '50% 80%' }}>{o.nomor}</div>
                <div data-teks={`label-${i}`} style={{ position: 'absolute', left: KOLOM[i] - 150, width: 300, top: 1186, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 37, lineHeight: '46px', letterSpacing: '-0.02em', wordSpacing: '0.1em', whiteSpace: 'nowrap', color: W.tinta, transform: `translateY(${(1 - naik) * 24}px)` }}>{o.label.map((l) => <span key={l}>{l}</span>)}</div>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ───────────────────────── Tulis di komentar ─────────────────────────
const KolomKomentar: React.FC = () => {
  const t = useT();
  if (t < 78.5 || t > CUE.outro + 0.5) return null;
  const masuk = prog(t, 78.6, 78.95, E.out);
  const keluar = prog(t, CUE.outro - 0.08, CUE.outro + 0.16, E.in);
  const kata = K.k29.kata;
  const h = KOMENTAR.y1 - KOMENTAR.y0;
  const denyut = getar(t - w29[2] - 0.1, 2.2, 0.2);
  // kursor mengikuti huruf yang sudah "diketik"
  const huruf = kata.map((k, i) => { const s = k.teks.replace('.', ''); const a = w29[i] - DAHULU, b = i < 2 ? w29[i + 1] - DAHULU : 79.44; return { s, n: Math.round(s.length * prog(t, a, b, E.lin)) }; });
  const aktif = huruf.reduce((s, x) => s + x.n + (x.n === x.s.length ? 1 : 0), 0);
  const penuh = huruf.map((x) => x.s).join(' ');
  return (
    <>
      <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible', opacity: masuk * (1 - keluar) }}>
        <defs><filter id="kmb" x="-20%" y="-80%" width="140%" height="300%"><feGaussianBlur stdDeviation="22" /></filter></defs>
        <path d={jalur(bidangBenang(Math.max(t, 79.0) < CUE.outro ? 79.2 : t), true)} fill="#5F7D66" opacity={0.3} filter="url(#kmb)" transform="translate(0 22)" />
        <path d={jalur(bidangBenang(Math.max(t, 79.0) < CUE.outro ? 79.2 : t), true)} fill="#FFFEF9" opacity={0.96} />
        <g transform={`translate(${KOMENTAR.x0 + 66} ${KOMENTAR.y0 + h / 2})`}>
          <circle r={40} fill="#CFE0C8" />
          <Tunas x={-2} y={25} p={1} s={0.62} warna="#4F8069" t={t} />
        </g>
        <g transform={`translate(${KOMENTAR.x1 - 66} ${KOMENTAR.y0 + h / 2}) scale(${(1 + 0.16 * denyut).toFixed(3)})`}>
          <circle r={41} fill={W.zamrud} />
          <path d="M-17 -1 L19 -16 L6 18 L0 5Z M19 -16 L0 5" fill="none" stroke="#FBE7B8" strokeWidth={4.4} strokeLinejoin="round" strokeLinecap="round" />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: KOMENTAR.x0 + 128, top: KOMENTAR.y0, height: h, display: 'flex', alignItems: 'center', opacity: masuk * (1 - keluar) }}>
        <div data-teks="komentar" style={{ position: 'relative', fontFamily: F.sans, fontWeight: 700, fontSize: 50, letterSpacing: '-0.025em', wordSpacing: '0.1em', lineHeight: '64px', whiteSpace: 'pre', color: '#A9B8AA' }}>
          <span style={{ color: W.tinta }}>{penuh.slice(0, aktif)}</span>
          <span style={{ display: 'inline-block', width: 0, height: 50, position: 'relative' }}><span style={{ position: 'absolute', left: 1, top: 9, width: 4.5, height: 50, background: W.emasBenangTerang, opacity: Math.sin(t * 13) > -0.35 ? 1 : 0 }} /></span>
          {penuh.slice(aktif)}
        </div>
      </div>
    </>
  );
};

export const Babak6Latar: React.FC = () => <FajarLatar />;
export const Babak6: React.FC = () => (
  <>
    <FajarDepan />
    <TigaPilihan />
    <KolomKomentar />
  </>
);
