import {HeartPulse, Hourglass} from 'lucide-react';
import React from 'react';
import {colorMix, mix} from '../lib/anim';
import {Glow} from './Svg';

export type OrbKind = 'sehat' | 'luang';

const PAL = {
  sehat: {hi: '#E6FBF0', mid: '#63CBA2', low: '#1B7A60', glow: '#6FE0B4', icon: '#0C4637'},
  luang: {hi: '#FFF6DA', mid: '#E8C46E', low: '#A67B2C', glow: '#F6CF78', icon: '#5E4310'},
} as const;

/** Dua nikmat sebagai dua cahaya: kesehatan (hijau) dan waktu luang (emas). `lit` 0 = padam. */
export const Orb: React.FC<{kind: OrbKind; x: number; y: number; r: number; lit?: number; id?: string; halo?: number; icon?: number}> = ({
  kind,
  x,
  y,
  r,
  lit = 1,
  id = kind,
  halo = 1,
  icon = 1,
}) => {
  const p = PAL[kind];
  const Icon = kind === 'sehat' ? HeartPulse : Hourglass;
  const s = r * 1.02;
  const c = (on: string, off: string) => colorMix(lit, [off, on]);
  return (
    <g>
      <Glow id={`${id}-glow`} cx={x} cy={y} r={r * 3.1} color={p.glow} opacity={0.62 * lit * halo} />
      <defs>
        <radialGradient id={`${id}-ball`} cx="36%" cy="28%" r="82%">
          <stop offset={0} stopColor={c(p.hi, '#3A544D')} />
          <stop offset={0.46} stopColor={c(p.mid, '#223A34')} />
          <stop offset={1} stopColor={c(p.low, '#13251F')} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id}-ball)`} />
      <circle cx={x} cy={y} r={r - 1.5} fill="none" stroke="#fff" strokeOpacity={mix(0.14, 0.5, lit)} strokeWidth={3} />
      <ellipse cx={x - r * 0.3} cy={y - r * 0.5} rx={r * 0.34} ry={r * 0.17} fill="#fff" opacity={mix(0.05, 0.42, lit)} transform={`rotate(-24 ${x - r * 0.3} ${y - r * 0.5})`} />
      <g opacity={icon}>
        <Icon x={x - s / 2} y={y - s / 2} width={s} height={s} color={c(p.icon, '#5F7C73')} strokeWidth={1.9} />
      </g>
    </g>
  );
};

/** Posisi kedua cahaya di panel hadis; Babak 4 meneruskannya dari titik yang sama. */
export const ORB_AT = {
  sehat: {x: 726, y: 988, r: 63},
  luang: {x: 354, y: 988, r: 63},
};
