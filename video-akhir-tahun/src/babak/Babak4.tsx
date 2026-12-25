import React from 'react';
import { Img, staticFile } from 'remotion';
import { CUE, K, LEBAR, TINGGI } from '../timeline';
import { DuniaBeban, Tunas } from '../komponen/DuniaBeban';
import { HalamanTahun } from '../komponen/Kalender';
import { KAL, kamDunia, keLayar, taliY } from '../lib/dunia';
import { acak, acakAntara, E, jepit, jendela, lerp, pegas, prog } from '../lib/gerak';
import { jalur } from '../lib/kurva';
import { batang, batangDunia, bola, CHAT, DORONG, KERIKIL, LANTAI, pLantai, pTrampolin, yKerikil } from '../lib/pose';
import { F, W } from '../lib/tema';
import { useSuara, useT } from '../lib/waktu';

const GANTUNG = [92, 82, 214, 252];
/** "kebiasaan menunda hal kecil": kerikil kecil menumpuk, benang makin berat. */
const Kerikil: React.FC = () => {
  const t = useT();
  if (t > 45.2) return null;
  const keluar = prog(t, CUE.chat - 0.06, CUE.chat + 0.3, E.in);
  return (
    <div style={{ opacity: 1 - prog(keluar, 0.4, 1, E.lin) }}>
      {KERIKIL.map((k, i) => {
        const a = CUE.kerikil[i];
        const jatuh = prog(t, a - 0.3, a, E.jatuh);
        if (t < a - 0.3) return null;
        const yT = yKerikil(k.x, t);
        const d = [142, 128, 150, 134][i];
        const y = lerp(yT - 1100, yT - d * 0.33, jatuh) + 900 * keluar * keluar;
        const p = pegas(t - a - 0.02, 2.2, 0.45);
        const ay = 7 * Math.exp(-1.2 * Math.max(0, t - a)) * Math.sin((t - a) * 8);
        return (
          <React.Fragment key={k.tag}>
            <svg width={2} height={2} style={{ position: 'absolute', left: k.x, top: yT + 900 * keluar * keluar, overflow: 'visible', opacity: p }}>
              <line x1={0} y1={0} x2={Math.sin((ay * Math.PI) / 180) * GANTUNG[i]} y2={GANTUNG[i] * p} stroke={W.emas} strokeWidth={2.6} />
            </svg>
            <Img src={staticFile(`tekstur/kerikil${i + 1}.png`)} style={{ position: 'absolute', left: k.x - d / 2, top: y - d / 2, width: d, height: d, transform: `rotate(${lerp(-50, 6 - i * 4, jatuh) + 50 * keluar}deg)`, filter: 'brightness(1.28)' }} />
            {p > 0.02 && (
              <div style={{ position: 'absolute', left: k.x + Math.sin((ay * Math.PI) / 180) * GANTUNG[i], top: yT + GANTUNG[i] * p + 900 * keluar * keluar, width: 0, height: 0, display: 'flex', justifyContent: 'center', transform: `rotate(${-ay}deg) scale(${jepit(p, 0, 1.1)})`, transformOrigin: '0 0' }}>
                <div data-teks={`tag-${i}`} style={{ flex: 'none', padding: '9px 26px 13px', borderRadius: 13, background: `linear-gradient(170deg, #FBF4E4, #E9DDC2)`, boxShadow: '0 16px 30px rgba(0,0,0,.34)', fontFamily: F.tangan, fontSize: 54, lineHeight: '58px', whiteSpace: 'nowrap', color: W.tinta, height: 80 }}>{k.tag}</div>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const PESAN = ['Maaf ya, waktu itu', 'aku yang salah.'];
/** "minta maaf": pesan yang akhirnya terkirim. */
const PesanMaaf: React.FC = () => {
  const t = useT();
  if (t < CUE.chat || t > 46.6) return null;
  const isi = prog(t, CUE.chat + 0.18, CUE.chat + 0.46, E.out);
  const huruf = Math.floor(lerp(0, PESAN.join('').length, prog(t, CUE.chat + 0.24, CUE.kirim - 0.08, E.lin)));
  const kirim = pegas(t - CUE.kirim, 2.6, 0.32);
  const pop = 1 + 0.055 * Math.exp(-6 * Math.max(0, t - CUE.kirim)) * (t > CUE.kirim ? 1 : 0);
  const keluar = prog(t, 46.12, 46.36, E.in);
  const w = CHAT.x1 - CHAT.x0, h = CHAT.y1 - CHAT.y0;
  const balas = pegas(t - CUE.kirim - 0.2, 2.2, 0.5) * (1 - keluar);
  return (
    <>
      <div style={{ position: 'absolute', left: CHAT.x0, top: CHAT.y0, width: w, height: h, borderRadius: 58, opacity: isi * (1 - keluar), transform: `translate(${-380 * keluar}px, ${-390 * keluar}px) scale(${pop * lerp(1, 0.13, keluar)})`, background: 'linear-gradient(165deg, #4C8A70 0%, #2F6350 100%)', boxShadow: `0 40px 80px rgba(0,0,0,.34), 0 0 ${90 * kirim}px rgba(240,205,130,${0.28 * kirim})` }}>
        <svg width={w} height={h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}><path d={`M${w - 34} ${h - 2} L${w - 4} ${h + 44} L${w - 94} ${h - 1}Z`} fill="#2F6350" /></svg>
        <div data-teks="pesan" style={{ position: 'absolute', left: 48, top: 36, fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: '70px', letterSpacing: '-0.025em', wordSpacing: '0.1em', color: W.krem, whiteSpace: 'pre' }}>
          {PESAN[0].slice(0, huruf)}{huruf > PESAN[0].length ? `\n${PESAN[1].slice(0, huruf - PESAN[0].length)}` : ''}
          {t < CUE.kirim && <span style={{ display: 'inline-block', width: 5, height: 56, marginLeft: 6, verticalAlign: '-9px', background: W.emasTerang, opacity: Math.sin(t * 16) > -0.3 ? 1 : 0 }} />}
        </div>
        <svg width={72} height={40} style={{ position: 'absolute', right: 42, bottom: 28, overflow: 'visible', opacity: prog(t, CUE.kirim, CUE.kirim + 0.12) }}>
          {[0, 20].map((x, i) => <path key={x} d={`M${x + 4} 20 l12 12 l24 -27`} fill="none" stroke={W.emasTerang} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(t, CUE.kirim + i * 0.1, CUE.kirim + 0.2 + i * 0.1)} />)}
        </svg>
      </div>
      {balas > 0.01 && (
        <div style={{ position: 'absolute', left: 104, top: 1186, width: 186, height: 98, borderRadius: 49, background: 'linear-gradient(170deg, #EFE6D2, #D9CDB0)', transform: `scale(${balas})`, transformOrigin: '20% 100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, boxShadow: '0 20px 40px rgba(0,0,0,.3)' }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 19, height: 19, borderRadius: 10, background: '#54786A', transform: `translateY(${-8 * Math.max(0, Math.sin(t * 11 - i * 0.9))}px)` }} />)}
        </div>
      )}
    </>
  );
};

/** "mulai lagi setelah jatuh": tepat di kata "jatuh" ia menyentuh benang, lalu melesat lebih tinggi. */
const Bola: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  if (t < CUE.bola[0] - 0.42 || t > 48.5) return null;
  const b = bola(t);
  const tekan = jepit(b.dalam / 178);
  const o = prog(t, CUE.bola[0] - 0.42, CUE.bola[0] - 0.3, E.lin) * (1 - prog(t, 48.2, 48.34, E.lin));
  return (
    <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: o }}>
      <defs><radialGradient id="bola" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFFBEA" /><stop offset="0.35" stopColor="#FBE0A0" /><stop offset="1" stopColor="#C8923D" /></radialGradient><radialGradient id="bolah"><stop offset="0.3" stopColor="#FBD98F" stopOpacity="0.34" /><stop offset="0.6" stopColor="#FBD98F" stopOpacity="0.1" /><stop offset="1" stopColor="#FBD98F" stopOpacity="0" /></radialGradient></defs>
      {Array.from({ length: 9 }, (_, i) => { const q = bola(t - (i + 1) * 0.021); return <circle key={i} cx={q.x} cy={q.y} r={40 - i * 3.6} fill="#F5D38E" opacity={0.15 * (1 - i / 9)} />; })}
      {CUE.bola.map((c, i) => { const p = prog(t, c + 0.05, c + 0.75, E.out); const [bx, by] = pTrampolin((bola(c + 0.08).x + 60) / 1200, c + 0.08); return p > 0 && p < 1 ? <ellipse key={i} cx={bx} cy={by} rx={(150 + 130 * i) * p} ry={(30 + 24 * i) * p} fill="none" stroke={W.emasTerang} strokeWidth={5 * (1 - p)} opacity={1 - p} /> : null; })}
      <circle cx={b.x} cy={b.y} r={150 + 20 * suara} fill="url(#bolah)" />
      <ellipse cx={b.x} cy={b.y + 8 * tekan} rx={44 * (1 + 0.32 * tekan)} ry={44 * (1 - 0.26 * tekan)} fill="url(#bola)" />
    </svg>
  );
};

// ── 28 kepingan: berantakan -> rapi seperti kalender -> menyala tiap hari -> jadi daun ──
const KOL = 7, BAR = 4, SISI = 86, JEDA = 21;
const TAJUK: [number, number, number, number] = [515, 902, 318, 238];
const WARNA = ['#A9C7B2', '#EDE2CA', '#6F9C88', '#DDBA74', '#CBDAC6', '#4F7E6C', '#E3D3AE'];
const KEPING = Array.from({ length: KOL * BAR }, (_, i) => {
  const k = i % KOL, b = Math.floor(i / KOL);
  const a = i * 2.39996, r = Math.sqrt((i + 0.6) / (KOL * BAR));
  return {
    i, warna: WARNA[Math.floor(acak(i * 9.1) * WARNA.length)],
    grid: [155 + SISI / 2 + k * (SISI + JEDA), 862 + SISI / 2 + b * (SISI + JEDA)] as [number, number],
    acak: [515 + acakAntara(i * 3.3, -380, 380), 1010 + acakAntara(i * 5.7, -250, 330), acakAntara(i * 7.9, -75, 75)] as [number, number, number],
    daun: [TAJUK[0] + Math.cos(a) * r * TAJUK[2] * 0.86, TAJUK[1] + Math.sin(a) * r * TAJUK[3] * 0.86, acakAntara(i * 2.7, -70, 70)] as [number, number, number],
    urut: b * KOL + k,
  };
});
export const TITIK_POHON = { x: 515, y: LANTAI };
const DAUN = Array.from({ length: 128 }, (_, i) => {
  const a = i * 2.39996 + 0.7, r = Math.sqrt((i + 0.5) / 128);
  return { x: TAJUK[0] + Math.cos(a) * r * TAJUK[2] * (1 + 0.12 * Math.sin(a * 3)), y: TAJUK[1] + Math.sin(a) * r * TAJUK[3] * (1 + 0.1 * Math.cos(a * 4)), s: acakAntara(i * 1.9, 34, 64), rot: acakAntara(i * 4.1, 0, 360), w: ['#8FB58A', '#B9CF9B', '#E6C67C', '#6E9A78', '#D8DDA8', '#F2DDA0'][Math.floor(acak(i * 6.3) * 6)], r };
});
/** cabang: [posisi di batang, kendali x, kendali y, ujung x, ujung y] */
const CABANG: [number, number, number, number, number][] = [[0.5, -96, -34, -206, -196], [0.56, 104, -28, 214, -178], [0.64, -84, -60, -158, -224], [0.69, 90, -56, 168, -214], [0.78, -50, -70, -92, -214], [0.82, 50, -70, 84, -206]];
const TERBANG = 53.86;
/** Pohon yang sama, dilihat dari jauh (dipakai lagi di fajar 2027). Pangkalnya di TITIK_POHON. */
export const PohonJauh: React.FC<{ t: number }> = ({ t }) => (
  <>
    <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <path d={`M488 ${LANTAI + 4} C 504 1400 502 1240 508 960 L 522 960 C 528 1240 526 1400 545 ${LANTAI + 4}Z`} fill="#9C6F38" />
      {CABANG.slice(0, 4).map(([v, dx, dy, ex, ey], i) => { const [x, y] = batang.di(v); return <path key={i} d={`M${x} ${y} Q ${x + dx} ${y + dy * 0.55} ${x + ex} ${y + ey}`} fill="none" stroke="#A9793E" strokeWidth={14 - i} strokeLinecap="round" />; })}
    </svg>
    {DAUN.map((d, i) => <div key={i} style={{ position: 'absolute', left: d.x - d.s * 0.65 + 4 * Math.sin(t * 1.6 + d.y / 130), top: d.y - d.s * 0.65, width: d.s * 1.3, height: d.s * 1.3, borderRadius: '6% 74% 6% 74%', background: `linear-gradient(135deg, ${d.w}, rgba(40,80,62,.35)), ${d.w}`, transform: `rotate(${d.rot + 5 * Math.sin(t * 2 + i)}deg)` }} />)}
  </>
);

/** Tepi kiri/kanan batang: lebar di pangkal, meruncing ke tajuk, ikut bergoyang bersama benang. */
const batangTepi = (t: number, p: number, sisi: 1 | -1) =>
  Array.from({ length: 25 }, (_, i) => {
    const v = i / 24;
    const [x, y] = batangDunia(0.4 + 0.6 * v, t);
    return [x + (sisi * p * (15 + 40 * (1 - v) ** 3.2 - 7 * v)) / 2, y + (i === 0 ? 3 : 0)] as [number, number];
  });

const Kepingan: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  if (t < CUE.ubin - 0.05 || t > 55.7) return null;
  const keluar = prog(t, 55.3, 55.56, E.in);
  const tajuk = prog(t, 54.1, 55.0, E.out);
  const batangP = prog(t, 54.0, 55.0, E.lembut);
  const angin = (x: number) => 5 * Math.sin(t * 1.6 + x / 130);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - keluar, transform: `scale(${DORONG.s(t) - 0.12 * keluar})`, transformOrigin: `${DORONG.x}px ${DORONG.y}px`, filter: keluar > 0.03 ? `blur(${8 * keluar}px)` : undefined }}>
      <div style={{ position: 'absolute', left: TAJUK[0] - 620, top: TAJUK[1] - 600, width: 1240, height: 1240, background: 'radial-gradient(circle, rgba(255,232,170,.62) 0%, rgba(250,218,150,.24) 36%, rgba(250,218,150,0) 66%)', opacity: tajuk * (0.92 + 0.2 * suara) }} />
      <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <linearGradient id="btg" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={LANTAI} y2={960}><stop offset="0" stopColor="#A9773A" /><stop offset="0.6" stopColor="#CF9F55" /><stop offset="1" stopColor="#EBCB8A" /></linearGradient>
          <linearGradient id="tnh" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#12332A" stopOpacity="0.55" /><stop offset="1" stopColor="#12332A" stopOpacity="0" /></linearGradient>
          <linearGradient id="tnhg" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor={W.emas} /><stop offset="0.7" stopColor={W.emas} stopOpacity="0.75" /><stop offset="1" stopColor={W.emas} stopOpacity="0.3" /></linearGradient>
        </defs>
        {/* tanah tempat semuanya bertumbuh; separuh benang menjadi batang, separuh lagi tetap jadi garis tanah */}
        <path d={`${jalur(Array.from({ length: 61 }, (_, i) => pLantai(i / 60, t)))} L1170 1990 L-90 1990Z`} fill="url(#tnh)" opacity={prog(t, 48.5, 49.4, E.out)} />
        <path d={jalur(Array.from({ length: 31 }, (_, i) => { const u = 0.479 + (0.521 * i) / 30; return pLantai(u, t); }))} fill="none" stroke="url(#tnhg)" strokeWidth={4.6} strokeLinecap="round" opacity={prog(t, 50.98, 51.25, E.lin)} />
        {batangP > 0.01 && (
          <path d={`${jalur([...batangTepi(t, batangP, -1), ...batangTepi(t, batangP, 1).reverse()], true)}`} fill="url(#btg)" />
        )}
        <Tunas x={515} y={LANTAI} p={pegas(t - CUE.tunas + 0.08, 1.8, 0.5) * (1 - prog(t, 54.1, 54.5))} s={1.7} warna="#C9DDA6" t={t} />
        {CABANG.map(([v, dx, dy, ex, ey], i) => {
          const [x, y] = batang.di(v);
          const p = prog(t, 54.15 + i * 0.07, 54.85 + i * 0.07, E.out);
          return <path key={i} d={`M${x} ${y} Q ${x + dx} ${y + dy * 0.55} ${x + ex} ${y + ey}`} fill="none" stroke="#D3A55B" strokeWidth={13 - i * 1.2} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} opacity={p > 0.01 ? 0.95 * batangP : 0} />;
        })}
      </svg>
      {DAUN.map((d, i) => {
        const p = pegas(t - (54.32 + d.r * 0.42 + acak(i) * 0.22), 2.1, 0.55);
        if (p < 0.01) return null;
        return <div key={i} style={{ position: 'absolute', left: d.x - d.s / 2 + angin(d.y), top: d.y - d.s / 2, width: d.s, height: d.s, borderRadius: '6% 74% 6% 74%', background: `linear-gradient(135deg, ${d.w}, rgba(40,80,62,.35)), ${d.w}`, transform: `rotate(${d.rot + 5 * Math.sin(t * 2 + i)}deg) scale(${p})`, opacity: 0.94 }} />;
      })}
      {KEPING.map((k) => {
        const lahir = CUE.ubin + 0.06 + k.i * 0.007;
        const p0 = pegas(t - lahir, 2.0, 0.62);
        if (t < lahir) return null;
        const p1 = pegas(t - (CUE.rapi - 0.03 + k.urut * 0.043), 2.5, 0.62);
        const mulai = k.i === 0 ? CUE.daunPertama + 0.02 : TERBANG + 0.2 + k.i * 0.029;
        const p2 = prog(t, mulai, mulai + 0.52, E.inOut);
        const [ax, ay, ar] = k.acak;
        const x1 = lerp(lerp(690, ax, p0), k.grid[0], p1), y1 = lerp(lerp(640, ay, p0), k.grid[1], p1);
        const x = lerp(x1, k.daun[0], p2) + Math.sin(Math.PI * p2) * (k.daun[0] < 515 ? -46 : 46) + angin(y1) * p2;
        const y = lerp(y1, k.daun[1], p2) - Math.sin(Math.PI * p2) * 70;
        const rot = lerp(lerp(ar + 14 * Math.sin(t * 1.3 + k.i), 0, p1), k.daun[2], p2);
        // gelombang kecil "hari demi hari" lewat di atas petak yang sudah rapi
        const kol = k.i % KOL;
        const riak = Math.max(0, Math.sin(((t - 50.95) * 3.1 - (kol + Math.floor(k.i / KOL) * 0.7) * 0.42) * Math.PI)) * jendela(t, 50.95, 51.2, 52.5, 52.9);
        const berani = k.i === 0 ? prog(t, K.k20.kata[5].mulai - 0.05, K.k20.kata[5].mulai + 0.2, E.out) : 0;
        const nyala = Math.max(riak * 0.75, berani, prog(t, mulai - 0.14, mulai + 0.05, E.lin));
        const redup = k.i > 0 ? 1 - 0.55 * jendela(t, K.k20.kata[5].mulai - 0.05, K.k20.kata[5].mulai + 0.2, TERBANG, TERBANG + 0.25) : 1;
        const s = lerp(p0 * (1 + 0.32 * berani * (1 - p2) + 0.05 * riak), 0.84, p2);
        const c = lerp(24, 6, p2), c2 = lerp(24, 74, p2);
        return (
          <div key={k.i} style={{ position: 'absolute', left: x - SISI / 2, top: y - SISI / 2, width: SISI, height: SISI, borderRadius: `${c}% ${c2}% ${c}% ${c2}%`, background: k.warna, opacity: redup, transform: `rotate(${rot}deg) scale(${s})`, boxShadow: `0 ${14 * (1 - p1) + 5}px ${26 * (1 - p1) + 12}px rgba(0,0,0,${0.24 * (1 - p2)}), 0 0 ${54 * nyala}px rgba(250,214,140,${0.7 * nyala})`, zIndex: k.i === 0 ? 3 : 1 }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', background: 'linear-gradient(145deg, #FFF1C9, #EBC172)', opacity: nyala }} />
            <div style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', background: 'linear-gradient(150deg, rgba(255,255,255,.3), rgba(255,255,255,0) 45%, rgba(20,50,40,.16))' }} />
          </div>
        );
      })}
    </div>
  );
};

export const Babak4: React.FC = () => (
  <>
    <Kerikil />
    <PesanMaaf />
    <Bola />
    <Kepingan />
  </>
);

/** Rumah cerita, kunjungan terakhir: beban ketiga lepas, halaman terbang ke kamera dan jadi terang. */
export const Lepas3: React.FC = () => {
  const t = useT();
  const p = prog(t, CUE.terang - 0.1, CUE.terang + 0.26, E.in);
  const o = 1 - prog(t, CUE.terang + 0.3, CUE.terang + 0.62, E.lembut);
  const y0 = keLayar(kamDunia(t), [515, taliY(515, t) + KAL.jarak + KAL.h / 2])[1];
  return (
    <>
      {t < CUE.terang + 0.3 && <DuniaBeban masuk={[55.28, 55.56]} />}
      {p > 0.001 && o > 0.001 && (
        <div style={{ position: 'absolute', left: 515 - KAL.w / 2, top: lerp(y0, 960, p) - KAL.h / 2, width: KAL.w, height: KAL.h, opacity: o, transform: `rotate(${lerp(1, -5, p)}deg) scale(${lerp(1, 8.6, p)})`, overflow: 'hidden', borderRadius: 4, background: '#F6F0E1' }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - prog(t, CUE.terang + 0.08, CUE.terang + 0.2, E.lin) }}><HalamanTahun tahun="2026" t={t} polos /></div>
        </div>
      )}
    </>
  );
};
