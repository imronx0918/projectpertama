import React from 'react';
import {energi, useDetik} from '../lib/waktu';
import {alfa} from '../lib/warna';
import {W} from '../theme';

/** Titik Niat: tokoh utama video. Cahayanya bernapas mengikuti suara narator. */
export const Titik: React.FC<{
  x: number;
  y: number;
  r?: number;
  o?: number;
  /** kuat cahaya 0..1+ */
  cahaya?: number;
  warna?: string;
  gepeng?: number;
  /** true untuk latar terang: pijar memakai blend normal agar tetap terlihat */
  siang?: boolean;
}> = ({x, y, r = 22, o = 1, cahaya = 1, warna = W.emas, gepeng = 1, siang = false}) => {
  const e = energi(useDetik());
  if (o <= 0.003 || r <= 0) return null;
  const R = r * (6.4 + e * 2.4);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: o}}>
      <div
        style={{
          position: 'absolute', left: -R, top: -R, width: R * 2, height: R * 2, opacity: Math.min(1, cahaya), mixBlendMode: siang ? 'normal' : 'screen',
          background: `radial-gradient(circle, ${alfa(warna, siang ? 0.5 : 0.72)} 0%, ${alfa(warna, siang ? 0.26 : 0.3)} 22%, ${alfa(warna, 0.09)} 48%, ${alfa(warna, 0)} 70%)`,
        }}
      />
      <div
        style={{
          position: 'absolute', left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: '50%',
          transform: gepeng === 1 ? undefined : `scale(${1 / Math.sqrt(gepeng)}, ${gepeng})`, transformOrigin: '50% 100%',
          background: `radial-gradient(circle at 38% 32%, #FFF6DC 0%, ${W.emasTerang} 30%, ${warna} 68%, #D99A3A 100%)`,
          boxShadow: siang ? `0 ${r * 0.25}px ${r * 0.8}px rgba(150,95,15,.35)` : undefined,
        }}
      />
    </div>
  );
};

/** Riak cahaya melingkar (dampak saat titik mendarat). */
export const Riak: React.FC<{x: number; y: number; p: number; maks: number; warna?: string; tebal?: number; pipih?: number}> = ({x, y, p, maks, warna = W.emas, tebal = 5, pipih = 1}) =>
  p <= 0 || p >= 1 ? null : (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <ellipse cx={x} cy={y} rx={maks * p} ry={maks * p * pipih} fill="none" stroke={warna} strokeWidth={tebal * (1 - p) + 0.4} opacity={(1 - p) ** 1.4 * 0.9} />
    </svg>
  );
