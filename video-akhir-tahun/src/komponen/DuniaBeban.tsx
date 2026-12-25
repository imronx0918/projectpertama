import React from 'react';
import { LEBAR, TINGGI, CUE } from '../timeline';
import { BATU, kamDunia, kelupas, KAL, mendarat, PUSAT, statusBatu, TANAH_Y, taliY } from '../lib/dunia';
import { acakAntara, campur, E, getar, jepit, lerp, pegas, prog } from '../lib/gerak';
import { topengJudul } from '../lib/pose';
import { terang, W } from '../lib/tema';
import { useSuara, useT } from '../lib/waktu';
import { Batu } from './Batu';
import { Kalender } from './Kalender';

const bukit = (x: number) => TANAH_Y + 22 + 46 * ((x - 515) / 620) ** 2;

/** Tunas kecil yang tumbuh di samping batu yang sudah diletakkan. */
export const Tunas: React.FC<{ x: number; y: number; p: number; s?: number; warna?: string; t: number }> = ({ x, y, p, s = 1, warna = '#A9C79B', t }) => {
  if (p <= 0.01) return null;
  const a = Math.sin(t * 1.4 + x) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * p}) rotate(${a})`}>
      <path d="M0 0 C 2 -18 -3 -34 1 -50" fill="none" stroke={warna} strokeWidth={4.5} strokeLinecap="round" />
      <path d="M1 -48 C 10 -76 38 -78 48 -72 C 42 -50 20 -40 1 -48Z" fill={warna} />
      <path d="M0 -34 C -10 -58 -34 -60 -44 -53 C -38 -34 -18 -25 0 -34Z" fill={warna} opacity={0.82} />
    </g>
  );
};

/** Rumah cerita: benang + kalender + tiga batu + tempat meletakkannya. Dikunjungi lagi tiap satu beban lepas. */
export const DuniaBeban: React.FC<{ masuk?: [number, number]; keluar?: [number, number] }> = ({ masuk, keluar }) => {
  const t = useT();
  const suara = useSuara();
  const g = terang(t);
  /** tanah ikut terang bersama langit, sejak batu terakhir dilepas */
  const gT = prog(t, CUE.lepas[2] - 0.12, CUE.terang + 0.16, E.inOut);
  const k = kamDunia(t);
  const m = masuk ? prog(t, masuk[0], masuk[1], E.lembut) : 1;
  const o = keluar ? prog(t, keluar[0], keluar[1], E.in) : 0;
  const kel = kelupas(t);
  const buka = t < 20 ? prog(t, CUE.hentak - 0.12, CUE.hentak + 0.45, E.out) : 1;
  const yT = taliY(515, t);
  const yKal = yT + KAL.jarak;
  const zoom = prog(k.s, 1.12, 1.95, E.lin);
  /** batu yang sedang jadi fokus kamera; yang lain melembut seperti kedalaman lensa */
  const fokus = t < 20 ? 0 : t < 34 ? 1 : 2;
  const dekat = t < 12 ? 0 : zoom;
  return (
    <div style={{ position: 'absolute', inset: 0, maskImage: topengJudul(t), opacity: m * (1 - o), filter: o > 0.02 || m < 0.98 ? `blur(${(12 * o + 10 * (1 - m)).toFixed(1)}px)` : undefined }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: LEBAR, height: TINGGI, transformOrigin: '0 0', transform: `translate(${PUSAT[0] - k.cx * k.s}px, ${PUSAT[1] - k.cy * k.s}px) scale(${k.s})` }}>
        {/* tanah & tempat menaruh beban */}
        <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: buka }}>
          <defs>
            <linearGradient id="tanah" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={campur('#0F211C', '#9DB7A2', gT)} /><stop offset="0.45" stopColor={campur('#0A1613', '#87A590', gT)} /><stop offset="1" stopColor={campur('#070F0D', '#7C9B86', gT)} /></linearGradient>
            <radialGradient id="kolam"><stop offset="0" stopColor="#F3D592" stopOpacity="0.5" /><stop offset="0.5" stopColor="#E8C37A" stopOpacity="0.16" /><stop offset="1" stopColor="#E8C37A" stopOpacity="0" /></radialGradient>
          </defs>
          <path d={`M -700 ${bukit(-700)} ${Array.from({ length: 41 }, (_, i) => `L ${-700 + i * 60} ${bukit(-700 + i * 60)}`).join(' ')} L 1760 2700 L -700 2700Z`} fill="url(#tanah)" />
          <path d={`M -200 ${bukit(-200)} ${Array.from({ length: 29 }, (_, i) => `L ${-200 + i * 50} ${bukit(-200 + i * 50)}`).join(' ')}`} fill="none" stroke="#6E9080" strokeOpacity={0.32} strokeWidth={2} />
          {BATU.map((b, i) => {
            const a = CUE.taruhDiSini + i * 0.12;
            const p = prog(t, a, a + 0.55, E.out);
            const denyut = 0.5 + 0.5 * Math.sin((t - a) * 4.2 - i * 0.9);
            const kena = getar(t - mendarat(i), 1.1, 0.3);
            const dekat = jepit(1 - (TANAH_Y - 86 - statusBatu(i, t).y) / 620);
            return (
              <g key={i} transform={`translate(${b.x} ${TANAH_Y + 10})`}>
                <ellipse rx={150 * p} ry={40 * p} fill="url(#kolam)" opacity={(0.55 + 0.35 * denyut) * (1 - 0.35 * dekat) + 0.8 * Math.max(0, kena)} />
                <ellipse rx={104} ry={21} fill="none" stroke={W.emas} strokeWidth={2.6} pathLength={1} strokeDasharray={`${p} 1`} opacity={0.85} />
                <ellipse rx={104 + 34 * denyut} ry={21 + 8 * denyut} fill="none" stroke={W.emas} strokeWidth={1.6} opacity={0.34 * (1 - denyut) * p} />
                <ellipse rx={92 * dekat} ry={15 * dekat} fill={campur('#030807', '#24423A', gT)} opacity={0.62 * dekat * (1 - 0.45 * gT)} />
              </g>
            );
          })}
        </svg>

        {/* cahaya 2027 yang bocor dari balik halaman */}
        <div style={{ position: 'absolute', left: 691 - 984, top: yKal + 296 - 984, width: 1968, height: 1968, background: `radial-gradient(circle closest-side, rgba(255,226,150,${(0.62 * jepit(kel * 1.5) * (1 + 0.15 * suara)).toFixed(3)}) 0%, rgba(250,210,130,${(0.2 * jepit(kel * 1.5)).toFixed(3)}) 34%, rgba(240,200,120,0) 62%)` }} />

        {/* tali tiap batu */}
        <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: buka }}>
          {BATU.map((b, i) => {
            const s = statusBatu(i, t);
            const dt = t - CUE.lepas[i];
            if (!s.lepas) {
              const ux = s.x - s.px, uy = s.y - s.py, u = Math.hypot(ux, uy);
              const ex = s.px + (ux / u) * (u - b.r * 0.86), ey = s.py + (uy / u) * (u - b.r * 0.86);
              const pangkal = i === 1 ? 1 - jepit(dekat * 1.6) : 1; // batu 2 menggantung di kalender: saat kalender memudar, pangkal talinya ikut
              return (
                <g key={i} strokeLinecap="round">
                  <linearGradient id={`tali${i}`} gradientUnits="userSpaceOnUse" x1={s.px} y1={s.py} x2={ex} y2={ey}><stop offset="0" stopColor={W.emas} stopOpacity={pangkal} /><stop offset="0.75" stopColor={W.emas} /></linearGradient>
                  <line x1={s.px} y1={s.py} x2={ex} y2={ey} stroke={`url(#tali${i})`} strokeWidth={3} />
                  <circle cx={s.px} cy={s.py} r={3.6} fill={W.emasTerang} opacity={pangkal} />
                  <circle cx={ex} cy={ey} r={4.6} fill={W.emasTerang} />
                </g>
              );
            }
            // ujung tali yang lepas: melenting naik lalu menggantung ringan
            const q = pegas(dt, 2.4, 0.3);
            const pj = lerp(b.tali, b.tali * 0.34, q);
            const an = 0.9 * getar(dt, 1.5, 0.12) + 0.06 * Math.sin(t * 2 + i);
            return <path key={i} d={`M ${s.px} ${s.py} q ${Math.sin(an) * pj * 0.2} ${pj * 0.6} ${Math.sin(an) * pj} ${Math.cos(an) * pj}`} fill="none" stroke={W.emas} strokeWidth={2.6} strokeLinecap="round" opacity={lerp(1, 0.55, q)} />;
          })}
        </svg>

        <div style={{ position: 'absolute', inset: 0, opacity: 1 - prog(dekat, 0.15, 0.8, E.lin), filter: dekat > 0.1 ? `blur(${(7 * dekat).toFixed(1)}px)` : undefined }}><Kalender /></div>

        {BATU.map((b, i) => {
          const s = statusBatu(i, t);
          const a = CUE.batuMenyala[i];
          const nyala = prog(t, a - 0.05, a + 0.22, E.out) * (0.82 + 0.4 * Math.max(0, getar(t - a, 1.4, 0.24)) + 0.12 * Math.sin(t * 2.2 + i) + 0.14 * suara) * (s.lepas ? lerp(1, 0.5, s.diam) : 1);
          return <Batu key={i} i={i + 1} x={s.x} y={s.y} d={b.r * 2} rot={s.rot} nyala={nyala} cahaya={lerp(0.34, 1, prog(t, a - 0.1, a + 0.3, E.out)) * (s.lepas ? lerp(1, 0.8, s.diam) : 1) + 0.12 * zoom + 0.5 * g} opacity={buka * (i === fokus ? 1 : 1 - 0.72 * dekat)} blur={i === fokus ? 0 : 5 * dekat} />;
        })}

        {/* debu & tunas saat batu diletakkan */}
        <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {BATU.map((b, i) => {
            const tl = mendarat(i);
            const dt = t - tl;
            if (dt < 0) return null;
            return (
              <g key={i}>
                {dt < 1.1 && Array.from({ length: 16 }, (_, j) => {
                  const v = acakAntara(j + i * 40, 60, 260);
                  const ar = (j % 2 ? 1 : -1) * v;
                  const p = 1 - Math.exp(-3.4 * dt);
                  return <circle key={j} cx={b.x + ar * p} cy={TANAH_Y + 8 - acakAntara(j * 3 + 7, 8, 62) * p + 30 * dt * dt} r={acakAntara(j + 9, 3, 11) * (0.5 + p)} fill="#D9C79C" opacity={0.3 * (1 - jepit(dt / 1.1))} />;
                })}
                <Tunas x={b.x + (i === 2 ? -92 : 96)} y={TANAH_Y + 24} p={pegas(dt - 0.35, 1.3, 0.5)} s={0.86} t={t} />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
