import React, { useLayoutEffect, useRef } from 'react';
import { staticFile } from 'remotion';
import { bidangBenang, titikBenang } from '../komponen/Benang';
import { Kelupas } from '../komponen/Kelupas';
import { AYAT, CUE, DAHULU, K, LEBAR, TINGGI } from '../timeline';
import { acak, acakAntara, campur, E, jendela, jepit, kunci, lerp, pegas, prog } from '../lib/gerak';
import { jalur } from '../lib/kurva';
import { bentukMihrab, CX, LAMPU, LEMBAR, NAPAS, pAngin, rNapas, yLampu } from '../lib/pose';
import { F, W } from '../lib/tema';
import { useSuara, useT } from '../lib/waktu';

const isi: React.CSSProperties = { position: 'absolute', inset: 0 };

// ───────────────────────── Ayat di dalam mihrab ─────────────────────────
/** Bintang segi delapan; bila disusun rapat, sela-selanya membentuk ubin geometris khas masjid. */
const bintang8 = (cx: number, cy: number, R: number) =>
  jalur(Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8, r = i % 2 ? R * 0.7654 : R; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as [number, number]; }), true);
const UBIN = 133;

const Lentera: React.FC<{ t: number; p: number; suara: number }> = ({ t, p, suara }) => {
  const ayun = 2.2 * Math.sin(t * 1.3);
  return (
    <g transform={`translate(${CX} 326) rotate(${ayun.toFixed(2)})`} opacity={p}>
      <circle cx={0} cy={156} r={170} fill="url(#ltr)" opacity={0.75 + 0.35 * suara} />
      <g fill="none" stroke={W.emasBenangTerang} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <path d={`M0 ${lerp(0, 74, p)} L0 0`} />
        <circle cx={0} cy={84} r={9} />
        <path d="M-15 108 L0 93 L15 108" />
        <path d="M-25 122 C -25 112 -16 108 0 108 C 16 108 25 112 25 122Z" fill="#E9CD90" />
        <path d="M-25 122 L-36 158 L-23 196 L23 196 L36 158 L25 122Z" fill="#FFF4D2" fillOpacity={0.9} />
        <path d="M-9 122 L-13 158 L-8 196 M9 122 L13 158 L8 196" strokeWidth={2} opacity={0.75} />
        <path d="M-23 196 L-14 209 L14 209 L23 196" fill="#E9CD90" />
        <path d="M0 209 L0 224" /><circle cx={0} cy={229} r={4.5} fill={W.emasBenangTerang} stroke="none" />
      </g>
      <ellipse cx={0} cy={160} rx={9} ry={15 + 2 * Math.sin(t * 9)} fill="#FFFDF2" />
    </g>
  );
};

/** Satu baris Arab utuh, dibuka dengan sapuan topeng kanan-ke-kiri (huruf & harakat tidak pernah dipecah). */
const BarisArab: React.FC<{ i: number; teks: string; y: number }> = ({ i, teks, y }) => {
  const t = useT();
  const [a, b] = AYAT.sapu[i];
  const p = prog(t, a, b, E.lembut);
  if (p <= 0) return null;
  const m = lerp(-16, 100, p);
  const sorot = prog(t, K.k22.kata[8].mulai - 0.1, K.k22.kata[8].mulai + 0.35, E.out);
  const kata = teks.split(' ');
  return (
    <div
      lang="ar" dir="rtl" data-teks={`ayat-${i}`}
      style={{
        position: 'absolute', left: CX - 380, width: 760, top: y, height: 230, display: 'block', textAlign: 'center', direction: 'rtl', unicodeBidi: 'isolate',
        fontFamily: F.arab, fontWeight: 400, fontSize: 107, lineHeight: '230px', whiteSpace: 'nowrap', color: W.tinta, letterSpacing: 0,
        maskImage: p < 1 ? `linear-gradient(to left, #000 ${m.toFixed(2)}%, transparent ${(m + 16).toFixed(2)}%)` : undefined,
      }}
    >
      {i === 1 ? <>{kata[0]} <span style={{ color: campur(W.tinta, W.emasTua, sorot) }}>{kata[1]}</span></> : teks}
    </div>
  );
};

const Terjemah: React.FC = () => {
  const t = useT();
  const baris: [string, number][][] = [[]];
  AYAT.arti.forEach((k) => (k[0] === '|' ? baris.push([]) : baris[baris.length - 1].push(k)));
  const tampil = prog(t, 57.36, 57.8, E.out);
  return (
    <div style={{ position: 'absolute', left: CX - 380, width: 760, top: 1112, opacity: tampil, transform: `translateY(${(1 - tampil) * 22}px)` }}>
      {baris.map((br, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'center' }}>
          <div data-teks={`arti-${i}`} style={{ display: 'flex', gap: 13, alignItems: 'baseline', height: 66, lineHeight: '66px', fontFamily: F.sans, fontWeight: 600, fontSize: 46, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
            {br.map(([kt, a]) => {
              const n = prog(t, a - DAHULU, a + 0.2, E.out);
              const aks = kt.startsWith('*');
              return <span key={kt} style={{ color: campur('#A7B5A4', aks ? W.emasTua : W.tinta, n), fontFamily: aks ? F.serif : undefined, fontStyle: aks ? 'italic' : undefined, fontWeight: aks ? 400 : undefined, fontSize: aks ? 62 : undefined, letterSpacing: aks ? '-0.01em' : undefined }}>{aks ? kt.slice(1) : kt}</span>;
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

/** "Allah nggak pernah membebani seseorang di luar batas kesanggupannya." */
const Mihrab: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  if (t < CUE.mihrab || t > CUE.halaman + 0.5) return null;
  const masuk = prog(t, CUE.mihrab + 0.04, CUE.mihrab + 0.7, E.lembut);
  const keluar = prog(t, CUE.halaman + 0.02, CUE.halaman + 0.46, E.lembut);
  // jendela cahaya terbuka dari garis yang sudah tenang: bentuknya selalu sama dengan benang
  const bidang = jalur(bidangBenang(t), true);
  const dinding = `M-120 -120H1200V2040H-120Z ${bidang}`;
  const konten = 1 - prog(t, AYAT.keluar - 0.06, AYAT.keluar + 0.22, E.in);
  const rujuk = prog(t, AYAT.rujukanMasuk, AYAT.rujukanMasuk + 0.6, E.out);
  const dekat = 1 + 0.05 * prog(t, CUE.mihrab, CUE.halaman, E.lin);
  return (
    <>
      <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible', opacity: masuk * (1 - keluar) }}>
        <defs>
          <linearGradient id="ddg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#A9C0AE" /><stop offset="0.5" stopColor="#C1CFBB" /><stop offset="1" stopColor="#93AE99" /></linearGradient>
          <linearGradient id="mhr" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="300" y2="1490"><stop offset="0" stopColor="#FFFDF3" /><stop offset="0.5" stopColor="#FFFCF2" /><stop offset="1" stopColor="#F4EBD3" /></linearGradient>
          <radialGradient id="ltr"><stop offset="0" stopColor="#FFE59C" stopOpacity="0.85" /><stop offset="0.4" stopColor="#FFE9AE" stopOpacity="0.35" /><stop offset="1" stopColor="#FFF0C4" stopOpacity="0" /></radialGradient>
          <pattern id="khatam" width={UBIN} height={UBIN} patternUnits="userSpaceOnUse" x={CX - UBIN / 2} y={895 - UBIN / 2}>
            <path d={bintang8(UBIN / 2, UBIN / 2, UBIN / 2)} fill="none" stroke={W.emasBenangTerang} strokeWidth={1.7} />
            <path d={bintang8(UBIN / 2, UBIN / 2, UBIN * 0.27)} fill="none" stroke={W.emasBenangTerang} strokeWidth={1.2} />
          </pattern>
          <pattern id="khatam2" width={UBIN} height={UBIN} patternUnits="userSpaceOnUse" x={CX - UBIN / 2} y={895 - UBIN / 2}>
            <path d={bintang8(UBIN / 2, UBIN / 2, UBIN / 2)} fill="none" stroke="#FFFDF2" strokeWidth={2} />
            <path d={bintang8(UBIN / 2, UBIN / 2, UBIN * 0.27)} fill="none" stroke="#FFFDF2" strokeWidth={1.4} />
          </pattern>
          <radialGradient id="mrd" gradientUnits="userSpaceOnUse" cx={CX} cy="960" r="640" gradientTransform={`translate(${CX} 0) scale(0.72 1) translate(${-CX} 0)`}><stop offset="0.6" stopColor="#000" /><stop offset="1" stopColor="#fff" /></radialGradient>
          <mask id="mtp" maskUnits="userSpaceOnUse" x="0" y="0" width={LEBAR} height={TINGGI}><rect width={LEBAR} height={TINGGI} fill="url(#mrd)" /></mask>
          <clipPath id="mkl"><path d={bidang} /></clipPath>
          <filter id="bur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22" /></filter>
        </defs>
        {/* dinding: sage lembut dengan ubin bintang delapan */}
        <path d={dinding} fillRule="evenodd" fill="url(#ddg)" opacity={0.92} />
        <g opacity={0.42}><path d={dinding} fillRule="evenodd" fill="url(#khatam2)" transform={`translate(${CX} 895) scale(${dekat}) translate(${-CX} -895)`} /></g>
        {/* ruang cahaya di dalam lengkung */}
        <g clipPath="url(#mkl)">
          <path d={bidang} fill="url(#mhr)" />
          <g mask="url(#mtp)" opacity={0.3 * prog(t, 57.3, 58.6, E.lembut)}><rect x={0} y={200} width={LEBAR} height={1400} fill="url(#khatam)" transform={`translate(${CX} 895) scale(${(2 - dekat).toFixed(4)}) translate(${-CX} -895)`} /></g>
          <path d={bidang} fill="none" stroke="#5C7D69" strokeWidth={26} filter="url(#bur)" opacity={0.6} />
        </g>
        {[26, 42].map((d, i) => <path key={d} d={jalur(bentukMihrab(d))} fill="none" stroke={W.emasBenangTerang} strokeWidth={i ? 1.6 : 2.6} opacity={(i ? 0.5 : 0.72) * konten} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(t, 57.5 + i * 0.14, 58.5 + i * 0.14, E.lembut)} />)}
        <Lentera t={t} p={prog(t, 57.52, 58.15, E.out) * konten} suara={suara} />
      </svg>
      <div style={{ ...isi, opacity: konten, filter: konten < 0.98 ? `blur(${(8 * (1 - konten)).toFixed(1)}px)` : undefined }}>
        <BarisArab i={0} teks={AYAT.arab[0]} y={620} />
        <BarisArab i={1} teks={AYAT.arab[1]} y={846} />
        <Terjemah />
        <div style={{ position: 'absolute', left: CX - 380, width: 760, top: 1350, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: rujuk }}>
          <div style={{ width: 64 * rujuk, height: 2.4, background: W.emasBenangTerang }} />
          <div data-teks="rujukan" style={{ fontFamily: F.sans, fontWeight: 700, fontSize: 36, lineHeight: '48px', letterSpacing: '0.005em', color: W.tintaLembut, whiteSpace: 'nowrap' }}>{AYAT.rujukan}</div>
          <div style={{ width: 64 * rujuk, height: 2.4, background: W.emasBenangTerang }} />
        </div>
      </div>
    </>
  );
};

// ───────────────────────── Halaman baru yang menunggu ─────────────────────────
const LW = LEMBAR.x1 - LEMBAR.x0, LH = LEMBAR.y1 - LEMBAR.y0;
/** "sebelum membuka halaman baru": sudutnya terangkat, terlihat "baru", lalu sengaja diturunkan dulu. */
const HalamanMenunggu: React.FC = () => {
  const t = useT();
  if (t < CUE.halaman || t > CUE.napas + 0.8) return null;
  const w = K.k23.kata;
  const masuk = prog(t, CUE.halaman + 0.04, CUE.halaman + 0.5, E.lembut);
  const lebur = prog(t, CUE.napas + 0.3, CUE.napas + 0.75, E.lin);
  const k = kunci(t, [[w[2].mulai - 0.14, 0], [w[2].mulai + 0.3, 0.2], [w[3].mulai, 0.19], [w[4].mulai + 0.2, 0.4], [K.k23.selesai - 0.02, 0.41], [CUE.napas + 0.02, 0]], E.lembut);
  const bidang = jalur(bidangBenang(t), true);
  const bayang = masuk * (1 - prog(t, CUE.napas, CUE.napas + 0.4));
  return (
    <div style={{ ...isi, opacity: 1 - lebur }}>
      <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible' }}>
        <defs>
          <linearGradient id="krg" x1="0.2" x2="0.4" y1="0" y2="1"><stop offset="0" stopColor="#FFFDF5" /><stop offset="0.62" stopColor="#F8F1E1" /><stop offset="1" stopColor="#EFE4CB" /></linearGradient>
          <pattern id="krt" width={620} height={620} patternUnits="userSpaceOnUse" x={CX - 310} y={710}><image href={staticFile('tekstur/kertas.png')} width={620} height={620} /></pattern>
          <filter id="krb" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="30" /></filter>
        </defs>
        <path d={bidang} fill="#5F7D66" filter="url(#krb)" transform="translate(0 34)" opacity={0.36 * bayang} />
        <path d={bidang} fill="url(#krg)" opacity={masuk} />
        <path d={bidang} fill="url(#krt)" opacity={masuk} />
      </svg>
      {k > 0.004 && (
        <div style={{ position: 'absolute', left: LEMBAR.x0, top: LEMBAR.y0, width: LW, height: LH }}>
          <Kelupas
            id="hal" w={LW} h={LH} k={k} radius={2} balik={['#D5C6A0', '#FFFCF0', '#EEE3C8']}
            depan={<div style={{ ...isi, background: `url(${staticFile('tekstur/kertas.png')}) -10px 70px/620px, linear-gradient(168deg, #FFFDF5 0%, #F8F1E1 62%, #EFE4CB 100%)` }} />}
            belakang={
              <div style={{ ...isi, background: 'radial-gradient(circle at 78% 86%, #FFFFFF 0%, #FFF3CC 34%, #F9DC97 100%)' }}>
                <div data-teks="baru" style={{ position: 'absolute', right: 26, bottom: 30, fontFamily: F.serif, fontStyle: 'italic', fontSize: 108, lineHeight: '112px', color: W.emasTua, opacity: prog(k, 0.3, 0.39, E.lin) }}>baru</div>
              </div>
            }
          />
        </div>
      )}
    </div>
  );
};

// ───────────────────────── Tarik napas ─────────────────────────
const CincinNapas: React.FC = () => {
  const t = useT();
  if (t < CUE.napas || t > CUE.hembus + 1.4) return null;
  const masuk = prog(t, CUE.napas + 0.3, CUE.napas + 0.75, E.lin);
  const lepas = prog(t, CUE.hembus, CUE.hembus + 1.1, E.out);
  const r = rNapas(t);
  const hirup = prog(t, K.k24.mulai, K.k24.selesai + 0.2, E.lembut);
  return (
    <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible', opacity: masuk }}>
      <defs>
        <radialGradient id="npsa"><stop offset="0" stopColor="#FFFFFA" stopOpacity="0.95" /><stop offset="0.55" stopColor="#FBF9EA" stopOpacity="0.62" /><stop offset="0.86" stopColor="#E3ECD9" stopOpacity="0.5" /><stop offset="1" stopColor="#D2E0CD" stopOpacity="0.75" /></radialGradient>
        <radialGradient id="npsb"><stop offset="0.45" stopColor="#FFFDF0" stopOpacity="0.75" /><stop offset="1" stopColor="#FFFDF0" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx={NAPAS.x} cy={NAPAS.y} r={r * lerp(1.35, 1.75, hirup)} fill="url(#npsb)" opacity={1 - lepas} />
      {/* gema cincin: tertinggal sedikit di belakang tarikan napas */}
      {[1, 2, 3, 4].map((j) => { const q = rNapas(t - 0.13 * j) * (1 + 0.135 * j * lerp(0.72, 1, hirup)) + 260 * lepas * j * 0.4; return <circle key={j} cx={NAPAS.x} cy={NAPAS.y} r={q} fill="none" stroke={j % 2 ? '#FFFFFA' : W.emasBenangTerang} strokeWidth={j % 2 ? 3 : 1.8} opacity={(0.62 - 0.12 * j) * (1 - lepas)} />; })}
      <circle cx={NAPAS.x} cy={NAPAS.y} r={r * (1 + 0.35 * lepas)} fill="url(#npsa)" opacity={1 - lepas} />
      {/* butir cahaya ikut tertarik masuk */}
      {Array.from({ length: 46 }, (_, i) => {
        const a0 = CUE.napas + 0.12 + acak(i * 3.3) * 1.15, d = 0.95;
        const p = (t - a0) / d;
        if (p <= 0 || p >= 1) return null;
        const q = p * p * (3 - 2 * p);
        const a = acak(i * 7.1) * Math.PI * 2 + 0.7 * q, R = lerp(acakAntara(i, 560, 760), r * 0.42, q);
        return <circle key={i} cx={NAPAS.x + R * Math.cos(a)} cy={NAPAS.y + R * Math.sin(a) * 1.08} r={acakAntara(i * 2.2, 3, 7.5) * (1 - 0.5 * q)} fill={i % 3 ? '#FFFEF4' : W.emasBenangTerang} opacity={Math.sin(Math.PI * p) * 0.9} />;
      })}
    </svg>
  );
};

// ───────────────────────── 2026 terurai jadi debu ─────────────────────────
const UK = 206;
const LT = 700, TT = 260;
const tulis = (g: CanvasRenderingContext2D, x: number, y: number, warna: string) => {
  g.font = `800 ${UK}px "Plus Jakarta Sans"`;
  (g as unknown as { letterSpacing: string }).letterSpacing = '-10px';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = warna;
  g.fillText('2026', x, y);
};
type Butir = { x: number; y: number; n: number };
let butir: Butir[] | null = null;
/** Titik-titik di dalam bentuk angka 2026 (sekali hitung). */
const ambilButir = () => {
  if (butir) return butir;
  const c = document.createElement('canvas');
  c.width = LT; c.height = TT;
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g) return [];
  tulis(g, LT / 2, TT / 2, '#000');
  const d = g.getImageData(0, 0, LT, TT).data;
  const o: Butir[] = [];
  for (let y = 2; y < TT; y += 4) for (let x = 2; x < LT; x += 4) if (d[(y * LT + x) * 4 + 3] > 120) o.push({ x: x - LT / 2, y: y - TT / 2, n: o.length });
  return (butir = o);
};
const LUAS = 288; // setengah lebar angka
const LEPAS_LAMA = 0.92;

/** "ikhlaskan yang sudah lewat": angkanya tidak dihapus, tapi pergi pelan bersama angin. */
const AngkaTahun: React.FC = () => {
  const t = useT();
  const ref = useRef<HTMLCanvasElement>(null);
  const aktif = t > CUE.halaman + 0.2 && t < CUE.hembus + 2.4;
  useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g || !aktif) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, LEBAR, TINGGI);
    const masuk = prog(t, CUE.halaman + 0.3, CUE.halaman + 0.75, E.out);
    const redup = lerp(0.92, 0.72, prog(t, CUE.napas, CUE.napas + 0.8));
    const keCincin = prog(t, CUE.napas, CUE.napas + 0.6);
    const y = lerp(982, NAPAS.y, keCincin);
    const s = lerp(lerp(0.94, 1, masuk), lerp(0.72, 1.06, prog(t, K.k24.mulai + 0.1, K.k24.selesai + 0.2, E.lembut)), keCincin);
    const mulai = CUE.hembus + 0.02;
    const maju = (t - mulai) / LEPAS_LAMA; // 0..1: garis lepas bergerak dari kanan ke kiri
    const xf = lerp(LUAS + 40, -LUAS - 40, maju);
    g.setTransform(s, 0, 0, s, NAPAS.x, y);
    if (maju < 1) {
      g.globalAlpha = masuk * redup;
      tulis(g, 0, 0, '#4C6B5E');
      if (maju > 0) {
        const gr = g.createLinearGradient(xf - 46, 0, xf + 22, 0);
        gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = gr;
        g.fillRect(-LUAS - 90, -TT / 2, 2 * LUAS + 180, TT);
        g.globalCompositeOperation = 'source-over';
      }
    }
    if (maju > 0) {
      for (const b of ambilButir()) {
        const a1 = acak(b.n * 1.31), a2 = acak(b.n * 2.77), a3 = acak(b.n * 4.13);
        const dt = t - (mulai + ((LUAS + 40 - b.x) / (2 * LUAS + 80)) * LEPAS_LAMA - 0.03 + a1 * 0.16);
        const hidup = 0.95 + 0.75 * a2;
        if (dt <= 0 || dt >= hidup) continue;
        const q = dt / hidup;
        const px = b.x + (70 + 120 * a3) * dt + (300 + 260 * a2) * dt * dt + 20 * Math.sin(b.y * 0.03 + dt * 5 + a1 * 3) * q;
        const py = b.y - (30 + 70 * a1) * dt - (60 + 150 * a3) * dt * dt + 26 * Math.sin(b.x * 0.018 - dt * 4.2 + a2 * 2) * q;
        const u = lerp(4.6, 1.5, q);
        g.globalAlpha = redup * (1 - q * q) * jepit(dt / 0.05);
        g.fillStyle = a3 > 0.55 ? '#B98A38' : a3 > 0.3 ? '#7E9C86' : '#4C6B5E';
        g.beginPath();
        g.arc(px, py, u / 1.65, 0, 6.2832);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }, [t, aktif]);
  return aktif ? <canvas ref={ref} width={LEBAR} height={TINGGI} style={isi} /> : null;
};

const DAUN = Array.from({ length: 16 }, (_, i) => ({ lahir: 65.82 + acak(i * 5.1) * 1.05, dy: acakAntara(i * 2.9, -330, 330), s: acakAntara(i * 1.7, 24, 46), r: acak(i * 9.7) * 360, w: ['#7FA089', '#C9A25A', '#9DB893', '#E0C58A'][i % 4] }));
const Angin: React.FC = () => {
  const t = useT();
  if (t < CUE.hembus - 0.02 || t > 68.1) return null;
  const o = jendela(t, CUE.hembus, CUE.hembus + 0.35, 67.2, 67.8);
  return (
    <>
      <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible', opacity: o }}>
        {[-300, -196, -96, 118, 214, 318].map((dy, i) => {
          const d = jalur(Array.from({ length: 41 }, (_, j) => { const [x, y] = pAngin(j / 40, t - 0.12 * i); return [x, y + dy + 18 * Math.sin(j * 0.2 + i)] as [number, number]; }));
          const f = ((t - CUE.hembus) * acakAntara(i * 3, 0.62, 0.95) + acak(i * 8) * 0.5) % 1.5;
          return <path key={dy} d={d} fill="none" stroke={i % 2 ? '#FFFEF5' : W.emasBenangTerang} strokeWidth={i % 2 ? 4 : 2.4} strokeLinecap="round" opacity={i % 2 ? 0.85 : 0.5} pathLength={1} strokeDasharray={`${0.16 + 0.05 * (i % 3)} 3`} strokeDashoffset={0.2 - f} />;
        })}
      </svg>
      {DAUN.map((d, i) => {
        const p = (t - d.lahir) / 1.35;
        if (p <= 0 || p >= 1) return null;
        const [x, y] = pAngin(p, t);
        return <div key={i} style={{ position: 'absolute', left: x - d.s / 2, top: y + d.dy + 30 * Math.sin(p * 7 + i) - d.s / 2, width: d.s, height: d.s, borderRadius: '6% 74% 6% 74%', background: `linear-gradient(135deg, ${d.w}, rgba(60,90,70,.4)), ${d.w}`, transform: `rotate(${d.r + 420 * p}deg) rotateX(${340 * p}deg)`, opacity: Math.sin(Math.PI * p) ** 0.5 * o }} />;
      })}
    </>
  );
};

// ───────────────────────── Syukuri yang masih ada ─────────────────────────
const w26 = K.k26.kata.map((k) => k.mulai);
const BOHLAM: [number, number][] = [[128, w26[0]], [334, w26[1]], [540, w26[2] - 0.06], [746, w26[3]], [952, w26[4]]];
/** Label yang dulu bertuliskan "nanti" kini berisi hal-hal yang masih ada. */
const MASIH: { x: number; teks: string; tali: number; a: number }[] = [
  { x: 229, teks: 'keluarga', tali: 246, a: w26[1] + 0.04 },
  { x: 440, teks: 'teman', tali: 268, a: w26[2] - 0.08 },
  { x: 634, teks: 'sehat', tali: 160, a: w26[3] + 0.02 },
  { x: 808, teks: 'hari ini', tali: 346, a: w26[4] },
];
const UntaianLampu: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  if (t < CUE.lampu || t > CUE.fajar + 0.6) return null;
  const masuk = prog(t, CUE.lampu + 0.18, CUE.lampu + 0.5, E.out);
  const keluar = prog(t, CUE.fajar - 0.08, CUE.fajar + 0.3, E.in);
  // di awal, bohlam menempel pada benang yang sedang berubah bentuk dari angin menjadi untaian
  const yB = (x: number) => (t < CUE.lampu + 0.6 ? titikBenang((x - LAMPU.xs[0]) / 1170, t)[1] : yLampu(x, t));
  return (
    <div style={{ ...isi, opacity: masuk * (1 - keluar), transform: `translateY(${-160 * keluar}px)`, filter: keluar > 0.03 ? `blur(${9 * keluar}px)` : undefined }}>
      {BOHLAM.map(([x, a], i) => {
        const n = pegas(t - a + 0.03, 2.6, 0.5) * (0.95 + 0.12 * suara + 0.04 * Math.sin(t * 6 + i * 2));
        const y = yB(x);
        return <div key={i} style={{ position: 'absolute', left: x - 260, top: y + 48 - 260, width: 520, height: 520, background: 'radial-gradient(circle, rgba(255,240,178,.95) 0%, rgba(255,226,142,.5) 20%, rgba(255,222,138,.17) 44%, rgba(255,222,138,0) 68%)', opacity: jepit(n) * 0.95, transform: `scale(${0.6 + 0.4 * n})` }} />;
      })}
      <svg width={LEBAR} height={TINGGI} style={{ ...isi, overflow: 'visible' }}>
        <defs><radialGradient id="bhl" cx="0.5" cy="0.62" r="0.62"><stop offset="0" stopColor="#FFFFFB" /><stop offset="0.5" stopColor="#FFF3C6" /><stop offset="1" stopColor="#F6CE73" /></radialGradient></defs>
        {[CX - 300, CX, CX + 300].map((x) => <circle key={x} cx={x} cy={yB(x)} r={7} fill={W.emasBenangTerang} />)}
        {/* lampu peri kecil di sepanjang benang */}
        {Array.from({ length: 24 }, (_, i) => { const x = 28 + i * 44.6; const p = prog(t, 67.62 + i * 0.045, 67.85 + i * 0.045, E.out); const y = yB(x) + 7; return <g key={i} opacity={p}><circle cx={x} cy={y} r={13} fill="#FFE9A8" opacity={0.42} /><circle cx={x} cy={y} r={4.6 + Math.sin(t * 5 + i * 1.9)} fill="#FFFDF0" /></g>; })}
        {BOHLAM.map(([x, a], i) => {
          const y = yB(x);
          const n = prog(t, a - 0.05, a + 0.12, E.out);
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${(3 * Math.sin(t * 1.9 + i * 1.3)).toFixed(2)}) scale(1.24)`}>
              <rect x={-11} y={0} width={22} height={21} rx={5} fill="#2F5B4B" />
              <path d="M-13 20 C -30 38 -32 58 -20 72 C -11 82 11 82 20 72 C 32 58 30 38 13 20Z" fill="#F7F4E4" fillOpacity={0.55} stroke="#7C947F" strokeWidth={2.4} />
              <path d="M-13 20 C -30 38 -32 58 -20 72 C -11 82 11 82 20 72 C 32 58 30 38 13 20Z" fill="url(#bhl)" stroke="#E7B95C" strokeWidth={2.4} opacity={n} />
              <path d="M-7 34 L-5 52 L0 44 L5 52 L7 34" fill="none" stroke={n > 0.5 ? '#E3A63C' : '#8C9C86'} strokeWidth={2.2} strokeLinejoin="round" />
            </g>
          );
        })}
        {MASIH.map((m, i) => { const p = pegas(t - m.a, 2.2, 0.46); return p > 0.01 ? <line key={i} x1={m.x} y1={yB(m.x)} x2={m.x + sudutTag(t, m.a, i) * m.tali} y2={yB(m.x) + m.tali * p} stroke={W.emasBenangTerang} strokeWidth={2.6} opacity={jepit(p)} /> : null; })}
      </svg>
      {MASIH.map((m, i) => {
        const p = pegas(t - m.a, 2.2, 0.46);
        if (p < 0.02) return null;
        const s = sudutTag(t, m.a, i);
        return (
          <div key={m.teks} style={{ position: 'absolute', left: m.x + s * m.tali, top: yB(m.x) + m.tali * p, width: 0, height: 0, display: 'flex', justifyContent: 'center', transform: `rotate(${(-s * 57.3).toFixed(2)}deg) scale(${jepit(p, 0, 1.12).toFixed(3)})`, transformOrigin: '0 0' }}>
            <div data-teks={`masih-${i}`} style={{ flex: 'none', height: 86, padding: '10px 28px 14px', borderRadius: 14, background: 'linear-gradient(170deg, #FFFEF8, #F6EDD8)', boxShadow: '0 18px 34px rgba(70,90,60,.26), 0 3px 8px rgba(70,90,60,.16)', fontFamily: F.tangan, fontSize: 58, lineHeight: '62px', whiteSpace: 'nowrap', color: W.tinta }}>{m.teks}</div>
          </div>
        );
      })}
    </div>
  );
};
const sudutTag = (t: number, a: number, i: number) => 0.14 * Math.exp(-1.6 * Math.max(0, t - a)) * Math.sin((t - a) * 7) + 0.018 * Math.sin(t * 1.7 + i);

/** Di belakang benang. */
export const Babak5Latar: React.FC = () => (
  <>
    <Mihrab />
    <HalamanMenunggu />
    <CincinNapas />
  </>
);
export const Babak5: React.FC = () => (
  <>
    <AngkaTahun />
    <Angin />
    <UntaianLampu />
  </>
);
