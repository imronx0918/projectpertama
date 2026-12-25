import React from 'react';
import { Img, staticFile } from 'remotion';
import { CUE, DOMAIN } from '../timeline';
import { E, lerp, pegas, prog } from '../lib/gerak';
import { CX, GARIS_LOGO } from '../lib/pose';
import { F, W } from '../lib/tema';
import { useT } from '../lib/waktu';

const LW = 640, LH = (LW * 258) / 758;
const KIRI = CX - LW / 2, ATAS = GARIS_LOGO.y - 52 - LH;
const lapis = (nama: string, gaya: React.CSSProperties) => <Img key={nama} src={staticFile(`brand/logo-${nama}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: LW, height: LH, ...gaya }} />;

/** Penutup hening: benang menjadi garis bawah logo ZARS. */
export const Outro: React.FC = () => {
  const t = useT();
  const a = CUE.outro;
  if (t < a) return null;
  const p = (d: number) => pegas(t - a - d, 1.15, 0.86);
  const o = (d: number, l = 0.4) => prog(t, a + d, a + d + l, E.out);
  const dekat = lerp(1, 1.022, prog(t, a, a + 3.65, E.lin));
  const dom = prog(t, a + 0.8, a + 1.4, E.out);
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${dekat.toFixed(5)})`, transformOrigin: `${CX}px ${GARIS_LOGO.y}px` }}>
      <div style={{ position: 'absolute', left: CX - 640, top: GARIS_LOGO.y - 760, width: 1280, height: 1280, opacity: o(0.1, 1.2) * (0.85 + 0.1 * Math.sin(t * 1.5)), background: 'radial-gradient(circle, rgba(255,255,252,.95) 0%, rgba(255,253,244,.55) 34%, rgba(255,253,244,0) 66%)' }} />
      <div style={{ position: 'absolute', left: KIRI, top: ATAS, width: LW, height: LH }}>
        {lapis('merah', { opacity: o(0.28), transform: `translate(${(1 - p(0.28)) * -70}px, ${(1 - p(0.28)) * 26}px)` })}
        {lapis('oranye', { opacity: o(0.4), transform: `translate(${(1 - p(0.4)) * 54}px, ${(1 - p(0.4)) * -54}px)` })}
        {lapis('rs', { opacity: o(0.52), transform: `translateY(${(1 - p(0.52)) * 44}px)` })}
        {lapis('domain', { opacity: o(0.68, 0.5), transform: `translateX(${(1 - p(0.68)) * -26}px)` })}
      </div>
      <div style={{ position: 'absolute', left: CX - 380, width: 760, top: GARIS_LOGO.y + 34, display: 'flex', justifyContent: 'center', opacity: dom }}>
        <div data-teks="domain" style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 60, lineHeight: '76px', letterSpacing: `${lerp(0.16, 0.03, dom).toFixed(4)}em`, color: W.tintaLembut, whiteSpace: 'nowrap' }}>{DOMAIN}</div>
      </div>
    </div>
  );
};
