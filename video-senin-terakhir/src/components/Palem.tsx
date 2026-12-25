import React from 'react';

/** Siluet palem sederhana; pelepahnya bergoyang pelan. */
export const Palem: React.FC<{x: number; y: number; s: number; warna: string; cermin?: number; goyang: number}> = ({x, y, s, warna, cermin = 1, goyang}) => (
  <g transform={`translate(${x} ${y}) scale(${s * cermin} ${s})`} stroke={warna} fill="none" strokeLinecap="round">
    <path d="M0 0C6 -46 4 -92 16 -138" strokeWidth={10} />
    <g transform={`translate(16 -138) rotate(${goyang})`} strokeWidth={6.5}>
      {[-168, -142, -112, -84, -56, -28, -2, 18, 196].map((a) => {
        const r = (a * Math.PI) / 180;
        const L = 68;
        const ex = Math.cos(r) * L;
        const ey = Math.sin(r) * L + 26;
        return <path key={a} d={`M0 0Q${Math.cos(r) * L * 0.62} ${Math.sin(r) * L * 0.86 - 9} ${ex} ${ey}`} />;
      })}
    </g>
  </g>
);

