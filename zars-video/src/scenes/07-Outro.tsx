import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Dust, LeafShadow} from '../components/Atmosphere';
import {LOGO_RATIO} from '../components/Brand';
import {archPath, Glow, khatamPath, Stage} from '../components/Svg';
import {C, FONT} from '../theme';
import {CUES, SCENES, WATERMARK} from '../timeline';
import {clamp, mix, ramp, smooth, soft} from '../lib/anim';
import {useT} from '../lib/time';

/** Ukuran & posisi akhir logo (px). */
const LOGO = {width: 560, y: 836};

/** Outro kalem: watermark yang menemani sepanjang video bergerak ke tengah dan menjadi logo besar. */
export const Outro: React.FC = () => {
  const t = useT();
  const start = SCENES.outro.from;
  const bg = ramp(t, start + 0.2, start + 0.66);
  const go = ramp(t, CUES.logo, CUES.logo + 0.95, smooth);
  const hold = clamp((t - CUES.logo) / (SCENES.outro.to - CUES.logo));
  const draw = ramp(t, CUES.logo + 0.35, CUES.logo + 1.75, smooth);
  const url = ramp(t, CUES.logo + 0.95, CUES.logo + 1.55, soft);
  const shine = ramp(t, CUES.logo + 1.5, CUES.logo + 2.5, smooth);
  const h0 = WATERMARK.height;
  const h = mix(h0, LOGO.width / LOGO_RATIO, go);
  const w = h * LOGO_RATIO;
  const y = mix(WATERMARK.y + h0 / 2, LOGO.y, go);
  const breathe = 1 + 0.022 * hold;
  const logo = staticFile('brand/logo-zars.png');
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: bg}}>
        <AbsoluteFill style={{background: 'radial-gradient(95% 62% at 50% 47%, #FFFDF6 0%, #F9EED6 58%, #EBD8B0 100%)'}} />
        <Stage>
          <g fill="none" stroke="#C79A4E" strokeOpacity={0.16} strokeWidth={3}>
            {[[60, 420, 210], [1030, 1560, 260]].map(([x, yy, r], i) => <g key={i}><path d={khatamPath(x, yy, r, 0.765, t * 0.03)} /><path d={khatamPath(x, yy, r * 0.72, 0.765, -t * 0.04)} /></g>)}
          </g>
          <Glow id="outglow" cx={540} cy={860} r={mix(300, 760, go)} color="#FFF1C2" opacity={0.95 * go} />
          <g transform={`translate(540,900) scale(${breathe}) translate(-540,-900)`} fill="none" stroke="#C9973F" strokeLinecap="round">
            <path d={archPath(540, 1230, 760, 860)} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} opacity={0.75 * Math.min(1, draw * 6)} />
            <path d={archPath(540, 1212, 716, 822)} strokeWidth={2.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={-(1 - draw)} opacity={0.5 * Math.min(1, draw * 6)} />
          </g>
        </Stage>
        <LeafShadow t={t} opacity={0.12} />
        <Dust t={t} color="#D9A441" opacity={0.7} count={42} vy={-16} size={5} seed="od" />
      </AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${breathe})`, transformOrigin: '540px 900px'}}>
        <div style={{position: 'absolute', left: 540 - w / 2, top: y - h / 2, width: w, height: h, opacity: mix(0.9, 1, go)}}>
          <Img src={logo} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
          {/* kilau tipis yang hanya mengenai bentuk logo */}
          <div style={{position: 'absolute', inset: 0, opacity: 0.55 * Math.sin(shine * Math.PI), background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine * 140 - 40}%, #fff ${shine * 140 - 20}%, rgba(255,255,255,0) ${shine * 140}%)`, WebkitMaskImage: `url(${logo})`, maskImage: `url(${logo})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}} />
        </div>
        <div style={{position: 'absolute', left: 540 - 130 * url, top: 984, width: 260 * url, height: 4, borderRadius: 2, background: 'linear-gradient(90deg, rgba(201,151,63,0), #C9973F 30%, #C9973F 70%, rgba(201,151,63,0))'}} />
        <div data-teks="domain" style={{position: 'absolute', left: 240, width: 600, top: 1012 + (1 - url) * 26, textAlign: 'center', opacity: url, fontFamily: FONT.sans, fontWeight: 700, fontSize: 64, lineHeight: '84px', letterSpacing: `${mix(0.16, 0.03, url)}em`, color: C.ink}}>
          zars.my.id
        </div>
      </div>
    </AbsoluteFill>
  );
};
