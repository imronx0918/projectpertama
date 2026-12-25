import React from 'react';
import {Img, staticFile} from 'remotion';
import {WATERMARK, WIDTH} from '../timeline';
import {mix, ramp, soft} from '../lib/anim';
import {useT} from '../lib/time';

/** Rasio berkas logo resmi (758×259). */
export const LOGO_RATIO = 758 / 259;

/** Watermark logo ZARS di sepanjang video. Berhenti saat outro mengambil alih posisinya. */
export const Watermark: React.FC<{until: number}> = ({until}) => {
  const t = useT();
  const w = WATERMARK;
  if (!w.show || t < w.from || t >= until) return null;
  const enter = ramp(t, w.from, w.from + 0.6, soft);
  const dim = Math.min(ramp(t, w.hadis.from, w.hadis.from + 0.5), 1 - ramp(t, w.hadis.to, w.hadis.to + 0.5));
  const color = ramp(t, w.toColor, w.toColor + 0.6);
  const base = mix(w.opacity, w.hadis.opacity, dim) * enter;
  const width = w.height * LOGO_RATIO;
  const style: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%'};
  return (
    <div style={{position: 'absolute', left: (WIDTH - width) / 2, top: w.y, width, height: w.height}}>
      <Img src={staticFile('brand/logo-zars-putih.png')} style={{...style, opacity: base * (1 - color)}} />
      <Img src={staticFile('brand/logo-zars.png')} style={{...style, opacity: mix(base, 0.9, color) * color}} />
    </div>
  );
};

