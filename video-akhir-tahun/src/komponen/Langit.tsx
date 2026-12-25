import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { SUASANA } from '../timeline';
import { campur, E, lerp, prog } from '../lib/gerak';
import { terang } from '../lib/tema';
import { useSuara, useT } from '../lib/waktu';

const saat = (t: number) => {
  let i = 0;
  while (i < SUASANA.length - 2 && t >= SUASANA[i + 1].t) i++;
  const a = SUASANA[i];
  const b = SUASANA[i + 1];
  const p = prog(t, a.t, b.t, E.lembut);
  return {
    langit: a.langit.map((c, j) => campur(c, b.langit[j], p)),
    cahaya: campur(a.cahaya, b.cahaya, p),
    x: lerp(a.pos[0], b.pos[0], p),
    y: lerp(a.pos[1], b.pos[1], p),
    r: lerp(a.r, b.r, p),
    kuat: lerp(a.kuat, b.kuat, p),
  };
};

const alfa = (rgba: string, a: number) => rgba.replace(/rgba?\(([^)]+)\)/, (_, d: string) => {
  const [r, g, b] = d.split(',').map((x) => x.trim());
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(4)})`;
});

/** Langit + cahaya + kabut: berubah pelan dari 2026 yang redup ke 2027 yang lapang. */
export const Langit: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  const m = saat(t);
  const g = terang(t);
  const k = m.kuat * (1 + 0.07 * suara);
  const kabut = (n: number, w: number, h: number, vx: number, vy: number, o: number): React.CSSProperties => ({
    position: 'absolute', inset: -40, opacity: o,
    backgroundImage: `url(${staticFile(`tekstur/kabut${n}.png`)})`,
    backgroundSize: `${w}px ${h}px`,
    backgroundPosition: `${(t * vx).toFixed(1)}px ${(t * vy).toFixed(1)}px`,
  });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${m.langit[0]} 0%, ${m.langit[1]} 54%, ${m.langit[2]} 100%)` }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle ${m.r}px at ${m.x}px ${m.y}px, ${alfa(m.cahaya, k)} 0%, ${alfa(m.cahaya, k * 0.72)} 18%, ${alfa(m.cahaya, k * 0.4)} 38%, ${alfa(m.cahaya, k * 0.16)} 62%, ${alfa(m.cahaya, k * 0.04)} 82%, ${alfa(m.cahaya, 0)} 100%)`,
        }}
      />
      <div style={kabut(1, 1700, 1150, 9, -3, lerp(0.085, 0.34, g))} />
      <div style={{ ...kabut(2, 2300, 1500, -6, 2, lerp(0.07, 0.3, g)), maskImage: 'linear-gradient(180deg, transparent 20%, #000 75%)' }} />
    </AbsoluteFill>
  );
};

/** Vinyet lembut + grain film tipis di atas semua gambar (di bawah teks). */
export const Lapisan: React.FC<{ frame: number }> = ({ frame }) => {
  const t = useT();
  const g = terang(t);
  // grain ditahan 4 frame & dibuat tipis: cukup mencegah gradasi gelap bergaris, tapi tidak pecah saat dikompres ulang TikTok
  const urut = Math.floor(frame / 4);
  const ox = (urut * 197) % 540;
  const oy = (urut * 311) % 540;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ opacity: lerp(1, 0.16, g), background: 'radial-gradient(120% 78% at 48% 50%, rgba(5,10,9,0) 52%, rgba(5,10,9,0.5) 100%)' }} />
      <AbsoluteFill style={{ opacity: lerp(0.3, 0.24, g), backgroundImage: `url(${staticFile('tekstur/grain.png')})`, backgroundPosition: `${ox}px ${oy}px` }} />
    </AbsoluteFill>
  );
};
