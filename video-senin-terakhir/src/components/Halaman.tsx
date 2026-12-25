import React from 'react';
import {W} from '../theme';

/** Selembar catatan (SVG) — dipakai untuk "catatan amal". Digambar berpusat di 0,0 berukuran 100x134. */
export const Lembar: React.FC<{x: number; y: number; s: number; putar?: number; balik?: number; o?: number; terang?: number}> = ({x, y, s, putar = 0, balik = 1, o = 1, terang = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${putar}) scale(${s * balik} ${s})`} opacity={o}>
    <rect x={-50} y={-67} width={100} height={134} rx={9} fill={terang > 0.5 ? '#FFF8E8' : '#E8DDC2'} />
    <rect x={-50} y={-67} width={100} height={134} rx={9} fill="url(#lembarTepi)" />
    <circle cx={-31} cy={-44} r={6.5} fill={W.emas} />
    <rect x={-17} y={-48} width={48} height={7} rx={3.5} fill="#0C4A3D" opacity={0.62} />
    {[-22, -5, 12, 29, 46].map((yy, i) => (
      <rect key={yy} x={-37} y={yy} width={[74, 62, 70, 50, 34][i]} height={5} rx={2.5} fill="#0C4A3D" opacity={0.26} />
    ))}
  </g>
);

export const DefLembar: React.FC = () => (
  <linearGradient id="lembarTepi" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
    <stop offset="1" stopColor="#C9A65A" stopOpacity={0.2} />
  </linearGradient>
);
