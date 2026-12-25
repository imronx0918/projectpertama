import React from 'react';
import {HEIGHT, WIDTH} from '../timeline';

/** Kanvas vektor seukuran layar; semua ilustrasi memakai koordinat 1080×1920. */
export const Stage: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg
    width={WIDTH}
    height={HEIGHT}
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}
  >
    {children}
  </svg>
);

/** Cahaya bulat lembut tanpa filter blur (jauh lebih ringan saat render). */
export const Glow: React.FC<{id: string; cx: number; cy: number; r: number; color: string; opacity?: number; core?: number}> = ({
  id,
  cx,
  cy,
  r,
  color,
  opacity = 1,
  core = 0,
}) => (
  <g opacity={opacity}>
    <defs>
      <radialGradient id={id}>
        <stop offset={0} stopColor={color} stopOpacity={1} />
        <stop offset={core} stopColor={color} stopOpacity={1} />
        <stop offset={core + (1 - core) * 0.35} stopColor={color} stopOpacity={0.42} />
        <stop offset={core + (1 - core) * 0.68} stopColor={color} stopOpacity={0.11} />
        <stop offset={1} stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
  </g>
);

export const LinGrad: React.FC<{id: string; stops: [number, string, number?][]; x1?: number; y1?: number; x2?: number; y2?: number}> = ({
  id,
  stops,
  x1 = 0,
  y1 = 0,
  x2 = 0,
  y2 = 1,
}) => (
  <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
    {stops.map(([o, c, a], i) => (
      <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />
    ))}
  </linearGradient>
);

/**
 * Lengkung jendela bergaya mihrab. Bentuk ini jadi benang merah video:
 * selalu ada di ruangan sejak awal, dan akhirnya menggantikan layar HP.
 */
export const archPath = (cx: number, base: number, w: number, h: number): string => {
  const l = cx - w / 2;
  const r = cx + w / 2;
  const spring = base - h * 0.6;
  const top = base - h;
  return [
    `M${l},${base}`,
    `L${l},${spring}`,
    `C${l},${spring - h * 0.2} ${cx - w * 0.24},${top + h * 0.115} ${cx},${top}`,
    `C${cx + w * 0.24},${top + h * 0.115} ${r},${spring - h * 0.2} ${r},${spring}`,
    `L${r},${base}`,
    'Z',
  ].join(' ');
};

/** Bintang delapan (khatam) sebagai path tertutup. */
export const khatamPath = (cx: number, cy: number, r: number, inner = 0.765, rot = 0): string => {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = rot + (i * Math.PI) / 8 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * inner;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
};
