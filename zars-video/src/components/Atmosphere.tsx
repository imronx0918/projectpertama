import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HEIGHT, WIDTH} from '../timeline';
import {rnd, TAU} from '../lib/anim';

/** Grain film tipis. Selain rasa sinematik, ini mencegah gradasi gelap pecah bergaris setelah dikompresi. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.06}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const w = 540;
    const h = 960;
    const img = ctx.createImageData(w, h);
    let s = (frame % 12) * 7919 + 101;
    for (let i = 0; i < img.data.length; i += 4) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const v = s >>> 24;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [frame]);
  return (
    <AbsoluteFill style={{mixBlendMode: 'overlay', opacity}}>
      <canvas ref={ref} width={540} height={960} style={{width: WIDTH, height: HEIGHT}} />
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{strength?: number; color?: string}> = ({strength = 0.55, color = '3,10,9'}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(120% 78% at 50% 46%, rgba(${color},0) 48%, rgba(${color},${strength}) 100%)`,
    }}
  />
);

type DustProps = {
  t: number;
  color: string;
  count?: number;
  opacity?: number;
  /** Arah gerak px/detik */
  vx?: number;
  vy?: number;
  size?: number;
  seed?: string;
};

/** Partikel cahaya yang melayang. Waktu `t` bisa dibekukan dari luar (dipakai saat "berhenti sebentar"). */
export const Dust: React.FC<DustProps> = ({
  t,
  color,
  count = 46,
  opacity = 0.7,
  vx = 6,
  vy = -16,
  size = 3.2,
  seed = 'dust',
}) => (
  <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
    {new Array(count).fill(0).map((_, i) => {
      const depth = rnd(`${seed}d${i}`, 0.35, 1);
      const wrap = (v: number, m: number) => ((v % m) + m) % m;
      const x = wrap(rnd(`${seed}x${i}`) * WIDTH + t * vx * depth + Math.sin(t * 0.6 + i) * 18 * depth, WIDTH + 40) - 20;
      const y = wrap(rnd(`${seed}y${i}`) * HEIGHT + t * vy * depth, HEIGHT + 40) - 20;
      const tw = 0.55 + 0.45 * Math.sin(t * rnd(`${seed}f${i}`, 0.8, 2.2) + rnd(`${seed}p${i}`) * TAU);
      return <circle key={i} cx={x} cy={y} r={size * depth} fill={color} opacity={opacity * depth * tw} />;
    })}
  </svg>
);

/** Bayangan dedaunan yang jatuh di dinding krem dan berayun pelan, seolah ada pohon di luar jendela. */
export const LeafShadow: React.FC<{t: number; opacity?: number}> = ({t, opacity = 0.13}) => (
  <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, filter: 'blur(9px)', opacity}}>
    {[
      {x: -30, y: 1980, a: 8, s: 1.15, n: 9},
      {x: 1130, y: 1880, a: -52, s: 1, n: 8},
      {x: 1120, y: -40, a: -158, s: 0.95, n: 8},
    ].map((b, i) => (
      <g key={i} transform={`translate(${b.x},${b.y}) rotate(${b.a + Math.sin(t * 0.7 + i * 2) * 2.4}) scale(${b.s})`} fill="#6B4A1E">
        <path d="M0,0 Q40,-300 10,-640" fill="none" stroke="#6B4A1E" strokeWidth={9} />
        {new Array(b.n).fill(0).map((_, k) => {
          const y = -90 - k * 64;
          const side = k % 2 ? 1 : -1;
          const r = side * (52 - k * 2) + Math.sin(t * 1.1 + k + i) * 4;
          return <path key={k} d="M0,0 C-44,-50 -40,-140 0,-196 C40,-140 44,-50 0,0 Z" transform={`translate(${18 - k * 1.5},${y}) rotate(${r}) scale(${1 - k * 0.045})`} />;
        })}
      </g>
    ))}
  </svg>
);
