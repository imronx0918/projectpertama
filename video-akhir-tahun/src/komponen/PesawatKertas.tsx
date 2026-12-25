import React from 'react';
import { E, jepit, lerp } from '../lib/gerak';

type P = [number, number];
const N: P = [118, -78], FW: P = [-122, -4], L: P = [-34, 30], B: P = [36, 58], Kk: P = [-18, 96], M: P = [6, 47];
const w2 = 215, h2 = 262;
const TR: P = [w2, -h2], TL: P = [-w2, -h2], BL: P = [-w2, h2], BR: P = [w2, h2], C: P = [-20, 70];
/** Tiga bidang yang ubinnya persis selembar kertas, lalu melipat jadi pesawat. */
const BIDANG: { dari: P[]; ke: P[]; w: [string, string] }[] = [
  { dari: [BL, BR, C], ke: [Kk, M, L], w: ['#F1E8D4', '#A8976F'] },
  { dari: [TR, TL, BL, C], ke: [N, FW, FW, L], w: ['#F6EEDC', '#FFFAEB'] },
  { dari: [TR, C, BR], ke: [N, L, B], w: ['#EEE4CD', '#DCCDA6'] },
];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const camp = (a: string, b: string, p: number) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], p))).join(',')})`; };

/** lipat 0 = selembar kertas, 1 = pesawat. sudut = arah terbang (rad). */
export const PesawatKertas: React.FC<{ x: number; y: number; s?: number; lipat?: number; sudut?: number; putar?: number; opacity?: number }> = ({ x, y, s = 1, lipat = 1, sudut = -0.58, putar = 0, opacity = 1 }) => (
  <svg width={2} height={2} style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity }}>
    <g transform={`rotate(${putar + ((sudut + 0.584) * lipat * 180) / Math.PI}) scale(${s})`}>
      {BIDANG.map((b, i) => {
        const p = E.inOut(jepit(lipat * 1.5 - (i === 0 ? 0 : i === 1 ? 0.18 : 0.42)));
        const q = b.dari.map((a, j) => [lerp(a[0], b.ke[j][0], p), lerp(a[1], b.ke[j][1], p)]);
        const c = camp(b.w[0], b.w[1], p);
        return <polygon key={i} points={q.map((r) => r.map((v) => v.toFixed(1)).join(',')).join(' ')} fill={c} stroke={c} strokeWidth={1.4} strokeLinejoin="round" />;
      })}
    </g>
  </svg>
);
