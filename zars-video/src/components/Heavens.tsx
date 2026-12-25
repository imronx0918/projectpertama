import React, {useLayoutEffect, useRef} from 'react';
import {C} from '../theme';
import {HEIGHT, WIDTH} from '../timeline';
import {deg, mix, rnd, TAU} from '../lib/anim';
import {khatamPath, LinGrad} from './Svg';

type Star = {r: number; a: number; m: number; c: string; f: number; p: number};
const COLORS = ['#FFFFFF', '#FDF0CF', '#CFEFE4', '#F6DFA8'];
const STARS: Star[] = new Array(430).fill(0).map((_, i) => ({
  r: 70 + Math.sqrt(rnd(`sr${i}`)) * 1500,
  a: rnd(`sa${i}`) * TAU,
  m: Math.pow(rnd(`sm${i}`), 2.2) * 2.7 + 0.7,
  c: COLORS[Math.floor(rnd(`sc${i}`) * COLORS.length)],
  f: rnd(`sf${i}`, 1, 3),
  p: rnd(`sp${i}`) * TAU,
}));

/** Langit malam yang bisa diputar mundur. Panjang jejak bintang = kecepatan putaran sebenarnya. */
export const StarTrails: React.FC<{t: number; angle: (t: number) => number; cx: number; cy: number; opacity: number}> = ({t, angle, cx, cy, opacity}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, WIDTH, HEIGHT);
    const now = angle(t);
    const before = angle(t - 0.3);
    const sweep = before - now; // > 0 karena langit berputar mundur
    g.lineCap = 'round';
    for (const s of STARS) {
      const a = s.a + now;
      const x = cx + Math.cos(a) * s.r;
      const y = cy + Math.sin(a) * s.r;
      const long = Math.abs(sweep) * s.r > 3;
      if (!long && (x < -10 || x > WIDTH + 10 || y < -10 || y > HEIGHT + 10)) continue;
      const tw = long ? 1 : 0.62 + 0.38 * Math.sin(t * s.f + s.p);
      g.globalAlpha = Math.min(1, 0.35 + s.m * 0.26) * tw;
      if (long) {
        // jejak memudar ke belakang: tiga ruas dengan kepekatan berbeda
        for (let k = 0; k < 3; k++) {
          g.globalAlpha = Math.min(1, 0.35 + s.m * 0.26) * [0.85, 0.42, 0.16][k];
          g.strokeStyle = s.c;
          g.lineWidth = s.m * [1.25, 1, 0.8][k];
          g.beginPath();
          g.arc(cx, cy, s.r, a + (sweep * k) / 3, a + (sweep * (k + 1)) / 3, sweep < 0);
          g.stroke();
        }
      } else {
        g.fillStyle = s.c;
        g.beginPath();
        g.arc(x, y, s.m, 0, TAU);
        g.fill();
      }
    }
  }, [t, angle, cx, cy]);
  return <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, opacity}} />;
};

/** Bukit pasir tiga lapis; `rise` 0→1 naik dari bawah dengan paralaks. */
export const Dunes: React.FC<{rise: number; warm: number; shift: number}> = ({rise, warm, shift}) => (
  <g>
    <defs>
      <LinGrad id="d1" stops={[[0, warm > 0.5 ? '#4F6B4E' : '#27483F'], [1, '#0C211C']]} />
      <LinGrad id="d2" stops={[[0, '#1C3F36'], [1, '#081814']]} />
      <LinGrad id="d3" stops={[[0, '#112C26'], [1, '#040B0A']]} />
      <LinGrad id="crest" x1={0} y1={0} x2={1} y2={0} stops={[[0, C.goldLight, 0], [0.5, C.goldLight, 1], [1, C.goldLight, 0]]} />
    </defs>
    <g transform={`translate(${shift * 14},${mix(660, 0, rise)})`}>
      <path d="M-80,1420 C140,1330 300,1312 470,1366 C640,1420 800,1392 1160,1300 V2000 H-80 Z" fill="url(#d1)" />
      <path d="M-80,1420 C140,1330 300,1312 470,1366 C640,1420 800,1392 1160,1300" fill="none" stroke="url(#crest)" strokeWidth={4} opacity={warm * 0.9} />
    </g>
    <g transform={`translate(${shift * 30},${mix(760, 0, rise)})`}>
      <path d="M-80,1500 C120,1522 260,1430 460,1432 C700,1436 860,1530 1160,1452 V2000 H-80 Z" fill="url(#d2)" />
      <path d="M-80,1500 C120,1522 260,1430 460,1432 C700,1436 860,1530 1160,1452" fill="none" stroke="url(#crest)" strokeWidth={3} opacity={warm * 0.5} />
    </g>
    <g transform={`translate(${shift * 56},${mix(860, 0, rise)})`}>
      <path d="M-80,1600 C100,1552 330,1566 540,1616 C760,1668 930,1640 1160,1574 V2000 H-80 Z" fill="url(#d3)" />
    </g>
  </g>
);

const starPoly = (cx: number, cy: number, r: number, n: number, k: number, rot = 0) => {
  const pts: string[] = [];
  let i = 0;
  do {
    const a = rot + (i / n) * TAU - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
    i = (i + k) % n;
  } while (i !== 0);
  return `M${pts.join('L')}Z`;
};

/** Roset geometri Islami yang tergambar dari cahaya. `draw` 0→1. */
export const Rosette: React.FC<{cx: number; cy: number; r: number; draw: number; rot?: number; opacity?: number}> = ({cx, cy, r, draw, rot = 0, opacity = 1}) => {
  const line = (d: string, w: number, from: number, to: number, o = 1) => {
    const p = Math.min(1, Math.max(0, (draw - from) / (to - from)));
    return p > 0 ? <path d={d} fill="none" stroke="url(#ros)" strokeWidth={w} strokeOpacity={o} strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} /> : null;
  };
  const ring = (rr: number) => `M${cx},${cy - rr} A${rr},${rr} 0 1 1 ${cx - 0.01},${cy - rr} Z`;
  return (
    <g opacity={opacity} transform={`rotate(${rot} ${cx} ${cy})`}>
      <defs>
        <linearGradient id="ros" gradientUnits="userSpaceOnUse" x1={cx} y1={cy - r} x2={cx} y2={cy + r}>
          <stop offset={0} stopColor="#FFF3CF" />
          <stop offset={0.6} stopColor={C.gold} />
          <stop offset={1} stopColor={C.goldDeep} />
        </linearGradient>
      </defs>
      {line(ring(r), 2.5, 0, 0.6, 0.6)}
      {line(khatamPath(cx, cy, r * 0.96), 5, 0.05, 0.7)}
      {line(starPoly(cx, cy, r * 0.96, 16, 7), 2, 0.2, 0.95, 0.5)}
      {line(starPoly(cx, cy, r * 0.74, 8, 3, deg(22.5)), 3.4, 0.3, 0.95)}
      {line(khatamPath(cx, cy, r * 0.41), 4, 0.5, 1)}
      {line(ring(r * 0.2), 3, 0.6, 1)}
      {new Array(16).fill(0).map((_, i) => {
        const a = (i / 16) * TAU;
        const on = draw > 0.4 + (i / 16) * 0.5 ? 1 : 0;
        return <circle key={i} cx={cx + Math.sin(a) * r * 1.1} cy={cy - Math.cos(a) * r * 1.1} r={i % 2 ? 3.5 : 6} fill={C.goldLight} opacity={on} />;
      })}
    </g>
  );
};
