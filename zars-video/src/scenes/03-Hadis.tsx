import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Dust, Vignette} from '../components/Atmosphere';
import {HadithPanel} from '../components/Hadith';
import {Dunes, Rosette, StarTrails} from '../components/Heavens';
import {Kinetic} from '../components/Kinetic';
import {PhoneBack} from '../components/Phone';
import {Glow, Stage} from '../components/Svg';
import {C, FONT} from '../theme';
import {at, CUES, endOf} from '../timeline';
import {clamp, hit, mix, ramp, rush, smooth, soft, TAU} from '../lib/anim';
import {useT} from '../lib/time';
import {useVoice} from '../lib/voice';

const POLE = {x: 540, y: 560};

/** Sudut langit: berputar mundur selama "jauh sebelum ada istilah weekend", lalu tenang. */
const skyAngle = (t: number) => {
  const [a, b] = CUES.langitMundur;
  return -2.7 * ramp(t, a - 0.1, b, smooth) + t * 0.006;
};

const starClip = (cx: number, cy: number, r: number, rot: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = rot + (i / 16) * TAU - Math.PI / 2;
    const rr = i % 2 ? r * 0.765 : r;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)}px ${(cy + Math.sin(a) * rr).toFixed(1)}px`);
  }
  return `polygon(${pts.join(',')})`;
};

/** Penghitung waktu mundur: 1 → ±1.400 tahun yang lalu. */
const YearsAgo: React.FC<{t: number}> = ({t}) => {
  const [a, b] = CUES.langitMundur;
  const show = ramp(t, a - 0.05, a + 0.3, soft) * (1 - ramp(t, b + 0.02, b + 0.3));
  if (show <= 0) return null;
  const p = ramp(t, a, b - 0.32, smooth);
  const n = Math.max(1, Math.round(1400 * p));
  const ticks = new Array(60).fill(0).map((_, i) => (i / 60) * TAU);
  return (
    <>
      <Stage>
        <g opacity={show} transform={`rotate(${(-skyAngle(t) * -180) / Math.PI} ${POLE.x} ${POLE.y})`}>
          {ticks.map((k, i) => (
            <line
              key={i}
              x1={POLE.x + Math.sin(k) * 196} y1={POLE.y - Math.cos(k) * 196}
              x2={POLE.x + Math.sin(k) * (i % 5 ? 208 : 222)} y2={POLE.y - Math.cos(k) * (i % 5 ? 208 : 222)}
              stroke={C.goldLight} strokeWidth={i % 5 ? 2 : 4} strokeLinecap="round" opacity={i % 5 ? 0.4 : 0.85}
            />
          ))}
        </g>
      </Stage>
      <div style={{position: 'absolute', left: POLE.x - 190, width: 380, top: POLE.y - 72, textAlign: 'center', fontFamily: FONT.sans, opacity: show, color: C.goldLight}}>
        <div data-teks="tahun" style={{fontSize: 92, fontWeight: 300, letterSpacing: '-0.05em', lineHeight: '92px', fontVariantNumeric: 'tabular-nums'}}>
          {p >= 1 ? '±' : ''}{n.toLocaleString('id-ID')}
        </div>
        <div data-teks="tahun" style={{fontSize: 32, fontWeight: 600, letterSpacing: '0.01em', color: C.fog, marginTop: 4}}>tahun yang lalu</div>
      </div>
    </>
  );
};

export const Hadis: React.FC = () => {
  const t = useT();
  const voice = useVoice();
  const [o0, o1] = CUES.bukaPanel;
  const open = ramp(t, o0, o1, rush);
  const spark = ramp(t, CUES.percik - 0.2, CUES.percik + 0.4, soft);
  const sky = ramp(t, at('hadisPadahal') + 0.5, at('hadisWeekend') + 0.5);
  const rise = ramp(t, at('hadisWeekend') + 0.2, endOf('hadisWeekend') + 0.5, soft);
  const dawn = ramp(t, CUES.rasulullah - 0.25, CUES.rasulullah + 1.5, smooth);
  const draw = ramp(t, CUES.rasulullah - 0.05, CUES.rasulullah + 2.1, (x) => x);
  const kena = CUES.kenaBanget + 0.05;
  const beam = ramp(t, at('hadisRasulullah', 5), kena + 0.12, smooth);
  const kick = hit(t, kena, 0.5);
  const sparkY = mix(990, POLE.y + 180, spark);
  const settle = ramp(t, at('hadisWeekend') - 0.1, at('hadisWeekend') + 0.5, smooth);
  const sy = mix(sparkY, POLE.y, settle);
  const flick = 0.94 + 0.05 * Math.sin(t * 6.1) + 0.04 * Math.sin(t * 13.7) + 0.32 * voice;
  const screenOn = clamp(ramp(t, CUES.rasulullah + 0.9, CUES.rasulullah + 1.4) - ramp(t, kena + 0.25, kena + 1.2)) + kick * 0.4;
  const camZoom = 1 + 0.03 * ramp(t, 19.4, 24.2, (x) => x) + open * 0.9;

  return (
    <AbsoluteFill style={{backgroundColor: C.void}}>
      {open < 1 ? (
        <AbsoluteFill style={{transform: `scale(${camZoom})`, transformOrigin: `${POLE.x}px ${POLE.y}px`}}>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, #050F0F 0%, #0A2622 52%, #133E35 78%)', opacity: sky}} />
          <AbsoluteFill style={{background: 'radial-gradient(74% 26% at 50% 72%, rgba(244,205,130,.72) 0%, rgba(217,150,80,.32) 42%, rgba(217,150,80,0) 100%)', opacity: dawn}} />
          <StarTrails t={t} angle={skyAngle} cx={POLE.x} cy={POLE.y} opacity={sky * (1 - 0.35 * dawn)} />
          <Stage>
            {/* cahaya turun ke HP kecil: "kena banget sama kebiasaan kita" */}
            <defs>
              <linearGradient id="ray" x1={0} y1={0} x2={0} y2={1}>
                <stop offset={0} stopColor={C.goldLight} stopOpacity={0.62} />
                <stop offset={1} stopColor={C.goldLight} stopOpacity={0.05} />
              </linearGradient>
              <clipPath id="rayclip"><rect x={0} y={POLE.y} width={1080} height={940 * beam} /></clipPath>
            </defs>
            <g clipPath="url(#rayclip)">
              <path d={`M${POLE.x - 12},${POLE.y} H${POLE.x + 12} L${POLE.x + 118},1500 H${POLE.x - 118} Z`} fill="url(#ray)" opacity={0.36 * dawn} />
            </g>
            <Dunes rise={rise} warm={dawn} shift={(t - 20) * -0.35} />
            {rise > 0.2 ? (
              <g transform={`translate(540,${mix(1900, 1486, rise)})`}>
                <Glow id="lost" cx={0} cy={0} r={190} color={kick > 0.2 ? C.goldLight : C.screen} opacity={0.6 * clamp(screenOn)} />
                <g transform="scale(1,0.4) rotate(-24)">
                  <PhoneBack w={92} h={176} id="lostphone" />
                  <rect x={-40} y={-82} width={80} height={164} rx={13} fill="#06110F" />
                  <rect x={-40} y={-82} width={80} height={164} rx={13} fill={C.screen} opacity={clamp(screenOn)} />
                </g>
                {[0, 0.16, 0.32].map((d, i) => {
                  const q = clamp((t - kena - d) / 1.05);
                  return q > 0 && q < 1 ? <ellipse key={i} cx={0} cy={0} rx={60 + soft(q) * 330} ry={(60 + soft(q) * 330) * 0.3} fill="none" stroke={C.goldLight} strokeWidth={6 * (1 - q)} opacity={0.85 * (1 - q)} /> : null;
                })}
              </g>
            ) : null}
            <Glow id="spark" cx={POLE.x} cy={sy} r={mix(90, 250, settle) * flick * (1 + dawn * 0.4)} color={C.goldLight} opacity={spark * mix(0.9, mix(0.2, 0.55, dawn), settle)} />
            <circle cx={POLE.x} cy={sy} r={6.5 * spark * flick * Math.max(1 - settle, dawn)} fill="#FFFBEF" />
            <Rosette cx={POLE.x} cy={POLE.y} r={226} draw={draw} rot={(t - 19.5) * 4} opacity={0.95} />
          </Stage>
          <YearsAgo t={t} />
          <Vignette strength={0.5} />
        </AbsoluteFill>
      ) : null}

      {open < 0.6 ? (
        <>
          <Kinetic id="hadisPadahal" y={858} size={128} weight={500} lines={[[0]]} enter="blur" exit={at('hadisWeekend') - 0.14} exitMode="blur" />
          <Kinetic
            id="hadisWeekend" y={862} size={76} weight={600} lineHeight={1.14} lines={[[0, 1], [2, 3], [4]]} enter="blur"
            styles={{4: {text: '“weekend,”', size: 128, weight: 800, outline: 6, outlineFill: '#0B2823', color: C.goldLight, tracking: '-0.02em'}}}
            exit={endOf('hadisWeekend') + 0.12} exitMode="blur"
          />
          <Kinetic
            id="hadisRasulullah" y={862} size={70} weight={600} lineHeight={1.18} lines={[[0], [1, 2], [3, 4]]}
            styles={{
              0: {
                text: <>Rasulullah <span style={{fontFamily: FONT.arab, fontWeight: 400, letterSpacing: 0, fontSize: '0.92em'}}>ﷺ</span></>,
                size: 112, weight: 800, fill: `linear-gradient(180deg,#FFF6DC 0%,${C.goldLight} 45%,${C.gold} 100%)`,
              },
              3: {size: 92, weight: 800}, 4: {size: 92, weight: 800},
            }}
            exit={at('hadisRasulullah', 5) - 0.14}
          />
          <Kinetic
            id="hadisRasulullah" y={872} size={74} weight={600} lineHeight={1.16} lines={[[5], [6, 7], [8, 9, 10]]}
            styles={{6: {size: 124, weight: 800, color: C.goldLight}, 7: {size: 124, weight: 800, color: C.goldLight}}}
            exit={endOf('hadisRasulullah') + 0.32}
          />
          <Kinetic id="hadisBeliau" y={884} size={104} weight={600} lines={[[0, 1]]} enter="blur" exit={CUES.bukaPanel[1] - 0.4} exitMode="blur" />
        </>
      ) : null}

      {t > o0 ? (
        <AbsoluteFill style={{clipPath: open < 1 ? starClip(POLE.x, POLE.y, 40 + open * 2100, open * 0.7) : undefined}}>
          <HadithPanel t={t} />
        </AbsoluteFill>
      ) : null}
      <Dust t={t} color={C.goldLight} opacity={0.5 * ramp(t, 19, 21)} count={40} vy={-14} seed="gold" />
      <Kinetic id="kontrasCoba" y={1462} size={80} weight={800} lines={[[0, 1, 2]]} enter="rise" exit={CUES.tutupPanel[1] - 0.2} />
      <AbsoluteFill style={{backgroundColor: C.void, opacity: 1 - ramp(t, CUES.percik - 0.2, CUES.percik + 0.1)}} />
    </AbsoluteFill>
  );
};
