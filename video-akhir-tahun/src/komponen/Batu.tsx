import React from 'react';
import { Img, staticFile } from 'remotion';
import { letak } from '../lib/gerak';

/** Ukuran gambar tetap; besar-kecilnya lewat scale supaya perubahan ukuran pun mulus. */
const DASAR = 400;

/** Batu beban berukir emas. d = diameter tampak (px). */
export const Batu: React.FC<{
  i: number | 'retak'; x: number; y: number; d: number; rot?: number;
  /** 0..1: ukiran emas menyala */ nyala?: number;
  /** 0..1: kecerahan batu */ cahaya?: number;
  /** pakai pencahayaan pagi */ pagi?: boolean;
  /** topeng CSS untuk lapisan emas (dipakai kintsugi) */ topeng?: string;
  opacity?: number; blur?: number;
}> = ({ i, x, y, d, rot = 0, nyala = 1, cahaya = 1, pagi = false, topeng, opacity = 1, blur = 0 }) => {
  if (opacity <= 0.003) return null;
  const s = (d * 1.17) / DASAR;
  const nama = i === 'retak' ? 'batu-retak' : `batu${i}${pagi ? '-pagi' : ''}`;
  const emas = staticFile(`tekstur/${nama}-emas.png`);
  const penuh: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%' };
  const mask = topeng ? { maskImage: topeng, WebkitMaskImage: topeng } : {};
  return (
    <div style={{ ...letak(x - DASAR / 2, y - DASAR / 2, `rotate(${rot.toFixed(5)}rad) scale(${s.toFixed(5)})`), width: DASAR, height: DASAR, opacity, filter: blur > 0.1 ? `blur(${(blur / s).toFixed(2)}px)` : undefined }}>
      <div data-fokus={`batu-${i}`} style={{ position: 'absolute', inset: '7.3%' }} />
      <Img src={staticFile(`tekstur/${nama}.png`)} style={{ ...penuh, filter: cahaya !== 1 ? `brightness(${cahaya})` : undefined }} />
      {nyala > 0.01 && (
        <>
          <Img src={emas} style={{ ...penuh, ...mask, opacity: 0.75 * Math.min(1, nyala), filter: 'blur(12px) brightness(1.5)' }} />
          <Img src={emas} style={{ ...penuh, ...mask, opacity: Math.min(1, nyala), filter: nyala > 1 ? `brightness(${1 + (nyala - 1) * 0.5})` : undefined }} />
        </>
      )}
    </div>
  );
};
