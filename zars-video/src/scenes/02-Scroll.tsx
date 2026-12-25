import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Dust, Vignette} from '../components/Atmosphere';
import {CalendarDust, PAGE} from '../components/CalendarDust';
import {Kinetic} from '../components/Kinetic';
import {ClutterChip, Feed, PhoneBack, PhoneFront, SCREEN_H} from '../components/Phone';
import {Glow, LinGrad, Stage} from '../components/Svg';
import {C, FONT} from '../theme';
import {at, CUES, endOf, HEIGHT, TEXT_TOP} from '../timeline';
import {clamp, colorMix, hit, mix, pop, ramp, rnd, rush, smooth, soft} from '../lib/anim';
import {useT} from '../lib/time';

const GEBER = at('scrollJempol', 5); // kata "scroll."

/** Posisi feed: satu geseran per ketukan kata, lalu kebablasan di kata "scroll". */
const feedAt = (t: number) => {
  let s = 2;
  CUES.swipes.forEach((c, i) => {
    if (i < CUES.swipes.length - 1) s += ramp(t, c - 0.05, c + 0.26, soft);
  });
  return s + ramp(t, GEBER - 0.06, GEBER + 1.25, smooth) * 13;
};

const clockAt = (t: number) => {
  const m = Math.round(mix(7 * 60 + 5, 16 * 60 + 38, ramp(t, at('scrollJempol', 1), GEBER + 1.1, smooth)));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`;
};

const Thumb: React.FC<{t: number}> = ({t}) => {
  // 0 = siap di bawah, 1 = selesai menyapu ke atas
  let y = 0;
  let lift = 0;
  CUES.swipes.forEach((c, i) => {
    if (i === CUES.swipes.length - 1) return;
    y = Math.max(y, ramp(t, c - 0.05, c + 0.2, soft) - ramp(t, c + 0.2, c + 0.42, smooth));
    lift = Math.max(lift, ramp(t, c + 0.16, c + 0.26) - ramp(t, c + 0.36, c + 0.46));
  });
  if (t > GEBER - 0.06) {
    const ph = ((t - GEBER + 0.06) / 0.2) % 1;
    y = ph < 0.6 ? soft(ph / 0.6) : 1 - (ph - 0.6) / 0.4;
    lift = ph < 0.6 ? 0 : 1;
  }
  const tx = mix(668, 632, y) + lift * 18;
  const ty = mix(1372, 1120, y);
  const bx = 842;
  const by = mix(1480, 1448, y);
  const ang = Math.atan2(ty - by, tx - bx) * (180 / Math.PI);
  return (
    <g>
      <SkinGrad />
      <path d={`M${bx - 16},${by + 30} Q${mix(770, 752, y)},${mix(1420, 1330, y)} ${tx - 10},${ty + 26}`} stroke="#000" strokeOpacity={0.3 - lift * 0.14} strokeWidth={118} strokeLinecap="round" fill="none" transform={`translate(${-lift * 8},${lift * 16})`} />
      <path d={`M1010,1720 C980,1620 930,1560 ${bx + 22},${by + 24}`} stroke="url(#skin2)" strokeWidth={176} strokeLinecap="round" fill="none" />
      <path d={`M${bx},${by} Q${mix(776, 758, y)},${mix(1408, 1318, y)} ${tx},${ty}`} stroke="url(#skin2)" strokeWidth={122} strokeLinecap="round" fill="none" />
      <path d={`M${bx + 34},${by - 66} q-30,18 -34,54`} stroke="#8E5A3B" strokeOpacity={0.45} strokeWidth={6} strokeLinecap="round" fill="none" />
      <g transform={`translate(${tx},${ty}) rotate(${ang})`}>
        <path d="M34,-31 C58,-20 58,14 34,25 L-6,24 C-20,12 -20,-18 -6,-30 Z" fill="#F3CDB0" />
        <path d="M34,-31 C58,-20 58,14 34,25" fill="none" stroke="#FFEBDC" strokeWidth={6} strokeLinecap="round" />
      </g>
    </g>
  );
};

const SkinGrad: React.FC = () => (
  <defs>
    <linearGradient id="skin2" gradientUnits="userSpaceOnUse" x1={600} y1={1100} x2={1000} y2={1660}>
      <stop offset={0} stopColor="#E3AA82" />
      <stop offset={0.5} stopColor={C.skin} />
      <stop offset={1} stopColor="#94603F" />
    </linearGradient>
    <linearGradient id="cuff" gradientUnits="userSpaceOnUse" x1={860} y1={1600} x2={1080} y2={1900}>
      <stop offset={0} stopColor="#F1E4C8" />
      <stop offset={1} stopColor="#9F8B65" />
    </linearGradient>
  </defs>
);

/** Telapak & jari di belakang HP, supaya jelas ini HP yang digenggam dan jempol yang menggeser. */
const HandBehind: React.FC = () => (
  <g>
    <SkinGrad />
    <path d="M1120,1900 C1060,1760 960,1660 800,1560" stroke="url(#skin2)" strokeWidth={250} strokeLinecap="round" fill="none" />
    <path d="M1190,2010 L1010,1770" stroke="url(#cuff)" strokeWidth={330} strokeLinecap="butt" fill="none" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(0,${i * 92})`}>
        <path d="M360,1150 L292,1138" stroke="#B57A53" strokeWidth={74} strokeLinecap="round" />
        <path d="M352,1144 L290,1134" stroke="#D59C72" strokeWidth={56} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

/** Kata "scroll." berputar seperti feed sebelum berhenti pas saat selesai diucapkan. */
const ReelWord: React.FC<{t: number; y: number}> = ({t, y}) => {
  const a = GEBER - 0.08;
  if (t < a) return null;
  const n = 7;
  const p = ramp(t, a, a + 0.62, soft);
  const pos = p * n;
  const v = (ramp(t + 1 / 60, a, a + 0.62, soft) - ramp(t - 1 / 60, a, a + 0.62, soft)) * n * 190;
  const H = 206;
  const out = ramp(t, CUES.mundurKeBadan, CUES.mundurKeBadan + 0.28);
  return (
    <div
      style={{
        position: 'absolute', left: 130, width: 820, top: y, height: H, overflow: 'hidden', opacity: 1 - out,
        maskImage: 'linear-gradient(180deg, transparent 0%, #000 12%, #000 90%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 12%, #000 90%, transparent 100%)',
      }}
    >
      <svg width={820} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <filter id="reelblur" x="-5%" y="-40%" width="110%" height="180%">
            <feGaussianBlur stdDeviation={`0 ${Math.min(26, v * 0.16).toFixed(1)}`} />
          </filter>
        </defs>
        <g filter={v > 6 ? 'url(#reelblur)' : undefined}>
          {[Math.floor(pos), Math.floor(pos) + 1].map((k) =>
            k > n ? null : (
              <text key={k} data-teks={k === n && p > 0.98 ? 'scroll' : undefined} x={410} y={150 + (k - pos) * 206} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={178} letterSpacing={-8} fill={C.screen}>
                scroll.
              </text>
            ),
          )}
        </g>
      </svg>
    </div>
  );
};

const FeedShot: React.FC<{t: number}> = ({t}) => {
  const s = feedAt(t);
  const v = (feedAt(t + 1 / 60) - feedAt(t - 1 / 60)) * 30; // postingan/detik
  const open = ramp(t, at('scrollJempol') - 0.14, at('scrollJempol') + 0.42, soft);
  const back = ramp(t, CUES.mundurKeBadan, CUES.mundurKeBadan + 0.5, smooth);
  const zoom = mix(2.3, 0.9, open) * mix(1, 0.37, back);
  const y = mix(960, 1108, open) + mix(0, 360, back);
  const handIn = ramp(t, at('scrollJempol') + 0.02, at('scrollJempol') + 0.42, soft);
  const hand = `translate(${mix(300, 0, handIn) + back * 480},${mix(120, 0, handIn) + back * 260})`;
  const kick = CUES.swipes.reduce((m, c) => m + hit(t, c, 0.12), 0);
  return (
    <>
      <Stage>
        <Glow id="feedglow" cx={540} cy={y} r={900 * mix(1, 0.7, back)} color={C.screenDeep} opacity={0.34 + 0.05 * Math.sin(t * 17)} />
        <g opacity={1 - back} transform={hand}><HandBehind /></g>
        <g transform={`translate(540,${y - kick * 7}) scale(${zoom}) rotate(${mix(0, -2.2, open) * (1 - back)})`} opacity={1 - ramp(t, CUES.mundurKeBadan + 0.3, CUES.mundurKeBadan + 0.5)}>
          <PhoneFront>
            <Feed scroll={s} blur={clamp(v * 3.4, 0, 60) * (SCREEN_H / 1026)} clock={clockAt(t)} />
          </PhoneFront>
        </g>
        <g opacity={1 - back} transform={hand}>
          <Thumb t={t} />
        </g>
      </Stage>
      <Kinetic id="scrollJempol" y={TEXT_TOP} size={74} weight={700} lines={[[0, 1], [2, 3, 4]]} lineHeight={1.12} exit={CUES.mundurKeBadan} shadow="0 4px 30px rgba(0,0,0,.6)" />
      <ReelWord t={t} y={424} />
    </>
  );
};

const BODY =
  'M96,2000 C100,1520 176,1262 330,1176 C400,1138 446,1112 468,1066 C500,1106 580,1106 612,1066 C634,1112 680,1138 750,1176 C904,1262 980,1520 984,2000 Z';
const HOOD =
  'M540,582 C414,582 356,690 360,812 C363,906 372,990 398,1066 C420,1124 488,1142 540,1142 C592,1142 660,1124 682,1066 C708,990 717,906 720,812 C724,690 666,582 540,582 Z';
const HEAD = {cx: 540, cy: 836, rx: 134, ry: 168};
const N_CHIP = 34;

const BodyShot: React.FC<{t: number}> = ({t}) => {
  const inP = ramp(t, CUES.mundurKeBadan + 0.05, CUES.mundurKeBadan + 0.6, soft);
  if (inP <= 0) return null;
  const [e0, e1] = CUES.energiTurun;
  const energy = mix(0.84, 0.09, ramp(t, e0, e1 + 0.12, smooth));
  const level = mix(1690, 1128, energy);
  const [k0, k1] = CUES.kepalaPenuh;
  const crowd = ramp(t, k0, k1, (x) => x);
  const penuh = at('scrollPikiran', 3);
  const shake = clamp((t - penuh) * 3, 0, 1) * (1 + hit(t, penuh, 0.4));
  const wob = Math.sin(t * 47) * 5 * shake;
  const headS = 1 + 0.035 * crowd + 0.075 * pop(t, penuh, {damping: 7, stiffness: 180});
  const wave = (x: number) => Math.sin(x * 0.013 + t * 4.4) * 13 + Math.sin(x * 0.029 - t * 3.1) * 6;
  const xs = new Array(22).fill(0).map((_, i) => 70 + i * 45);
  const liquid = `M60,2000 L${xs.map((x) => `${x},${(level + wave(x)).toFixed(1)}`).join(' L')} L1020,2000 Z`;
  const tint = colorMix(energy / 0.84, ['#E0745A', '#D6A651', '#74D6B4'], [0, 0.4, 1]);
  const stress = ramp(t, penuh - 0.2, penuh + 0.25);

  return (
    <>
      <Stage style={{transform: `scale(${mix(1.16, 1, inP) + (t - 9) * 0.008})`, transformOrigin: '540px 1100px', opacity: inP}}>
        <defs>
          <clipPath id="bodyClip"><path d={BODY} /></clipPath>
          <LinGrad id="body" stops={[[0, '#6F7560'], [0.5, '#3B4A40'], [1, '#1A2A25']]} />
          <LinGrad id="hoodDark" stops={[[0, '#DCCDAA'], [0.55, '#AFA27F'], [1, '#7D775E']]} />
          <LinGrad id="faceG" stops={[[0, '#A66E4A'], [0.6, '#C68B62'], [1, '#D9A883']]} />
          <clipPath id="faceC"><ellipse cx={HEAD.cx} cy={HEAD.cy} rx={HEAD.rx} ry={HEAD.ry} /></clipPath>
          <LinGrad id="sink" stops={[[0, C.void, 0], [0.75, C.void, 0.94], [1, C.void, 1]]} />
          <LinGrad id="liq" stops={[[0, tint, 0.95], [1, tint, 0.28]]} />
        </defs>
        <Glow id="chest" cx={540} cy={1420} r={620} color={C.screenDeep} opacity={0.42} />
        <Glow id="stress" cx={540} cy={800} r={520} color="#C2553B" opacity={0.34 * stress} />
        <path d={BODY} fill="url(#body)" />
        <g clipPath="url(#bodyClip)">
          <path d={liquid} fill="url(#liq)" />
          {new Array(14).fill(0).map((_, i) => {
            const p = (t * rnd(`bs${i}`, 0.25, 0.6) + rnd(`bp${i}`)) % 1;
            const y = mix(1700, level + 24, p);
            return <circle key={i} cx={rnd(`bx${i}`, 180, 900)} cy={y} r={rnd(`br${i}`, 4, 10)} fill={C.paper} opacity={0.22 * Math.sin(p * Math.PI) * energy} />;
          })}
        </g>
        <path d={BODY} fill="none" stroke="#E9DCC0" strokeOpacity={0.5} strokeWidth={5} />
        <g transform={`translate(${540 + wob},${1060}) rotate(${wob * 0.35}) scale(${headS}) translate(-540,-1060)`}>
          {/* kepingan yang meluap di belakang kepala */}
          {new Array(8).fill(0).map((_, i) => {
            const side = i % 2 ? 0 : Math.PI;
            const a = side + (i % 2 ? 1 : -1) * mix(-0.52, 0.5, Math.floor(i / 2) / 3);
            const p = pop(t, penuh - 0.05 + i * 0.035, {damping: 9, stiffness: 190});
            const r = 238 + rnd(`ov${i}`) * 58;
            return p > 0 ? (
              <g key={i} transform={`translate(${540 + Math.cos(a) * r * p * 0.98},${806 + Math.sin(a) * r * p * 1.06}) rotate(${rnd(`or${i}`, -26, 26)}) scale(${p})`}>
                <ClutterChip i={i + 40} s={70} />
              </g>
            ) : null;
          })}
          <path d={HOOD} fill="url(#hoodDark)" stroke="#F1E4C8" strokeOpacity={0.5} strokeWidth={4} />
          <ellipse cx={HEAD.cx} cy={HEAD.cy} rx={HEAD.rx + 15} ry={HEAD.ry + 15} fill="#6A6248" />
          <ellipse cx={HEAD.cx} cy={HEAD.cy} rx={HEAD.rx} ry={HEAD.ry} fill="url(#faceG)" />
          <g clipPath="url(#faceC)">
            <path d="M380,836 C392,744 452,724 520,738 C600,720 690,748 700,836 V600 H380 Z" fill="#2B2019" />
            <Glow id="faceLight" cx={540} cy={1010} r={250} color={C.screen} opacity={0.55} />
            <ellipse cx={HEAD.cx} cy={HEAD.cy} rx={HEAD.rx} ry={HEAD.ry} fill="#0A1714" opacity={0.78 * ramp(crowd, 0.05, 0.5)} />
          </g>
          <path d="M492,1086 C488,1120 490,1146 494,1172 M588,1086 C592,1120 590,1140 586,1160" stroke="#F1E4C8" strokeWidth={8} strokeLinecap="round" fill="none" />
        </g>
        {/* notifikasi terbang dari HP ke kepala */}
        {new Array(N_CHIP).fill(0).map((_, i) => {
          const arrive = mix(k0 + 0.05, k1 - 0.08, i / (N_CHIP - 1));
          const p = ramp(t, arrive - 0.42, arrive, smooth);
          if (p <= 0) return null;
          const r = Math.sqrt((i + 0.6) / N_CHIP);
          const a = i * 2.39996;
          const tx = HEAD.cx + Math.cos(a) * r * (HEAD.rx - 26);
          const ty = HEAD.cy + Math.sin(a) * r * (HEAD.ry - 28);
          const s = rnd(`cs${i}`, 56, 82);
          const x = mix(540 + rnd(`fx${i}`, -46, 46), tx, p) + Math.sin(p * Math.PI) * rnd(`cv${i}`, -60, 60) * 0.5;
          const y = mix(1330, ty, p);
          const jig = crowd * 3.2;
          return (
            <g
              key={i}
              transform={`translate(${540 + wob},1060) rotate(${wob * 0.35}) scale(${headS}) translate(-540,-1060) translate(${x + Math.sin(t * 9 + i) * jig},${y + Math.cos(t * 8 + i * 2) * jig}) rotate(${rnd(`cr${i}`, -24, 24) * p}) scale(${mix(0.35, 1, p) * (1 + 0.16 * hit(t, arrive, 0.09))})`}
              opacity={clamp(p * 5)}
            >
              <ClutterChip i={i} s={s} />
            </g>
          );
        })}
        {/* tangan memegang HP */}
        <path d="M70,2040 C120,1780 250,1596 446,1484" stroke="#8B8468" strokeWidth={104} strokeLinecap="round" fill="none" />
        <path d="M1010,2040 C960,1780 830,1596 634,1484" stroke="#8B8468" strokeWidth={104} strokeLinecap="round" fill="none" />
        <circle cx={452} cy={1478} r={48} fill={C.skinShade} />
        <circle cx={628} cy={1478} r={48} fill={C.skinShade} />
        <Glow id="phoneedge" cx={540} cy={1330} r={230} color={C.screen} opacity={0.5 + 0.12 * Math.sin(t * 21)} />
        <g transform="translate(540,1450)"><PhoneBack w={176} h={300} /></g>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} stroke={C.skin} strokeWidth={27} strokeLinecap="round">
            <path d={`M446,${1420 + i * 33} L474,${1424 + i * 33}`} />
            <path d={`M634,${1420 + i * 33} L606,${1424 + i * 33}`} />
          </g>
        ))}
        <rect x={-100} y={1560} width={1280} height={460} fill="url(#sink)" />
        {/* sisa tenaga */}
        <g opacity={ramp(t, e0 - 0.5, e0 - 0.2) * (1 - ramp(t, k0 - 0.4, k0 - 0.1))}>
          <g transform="translate(426,1206)">
            <rect width={66} height={36} rx={10} fill="none" stroke={C.paper} strokeWidth={5} />
            <rect x={70} y={11} width={7} height={14} rx={3} fill={C.paper} />
            <rect x={8} y={8} width={50 * clamp(energy / 0.84, 0.12, 1)} height={20} rx={4} fill={tint} />
          </g>
          <text data-teks="energi" x={522} y={1244} fontFamily={FONT.sans} fontWeight={800} fontSize={58} letterSpacing={-2} fill={C.paper} style={{fontVariantNumeric: 'tabular-nums'}}>
            {Math.round(energy * 100)}%
          </text>
        </g>
      </Stage>
      <Kinetic
        id="scrollBadan" y={TEXT_TOP} size={80} weight={700} lineHeight={1.1} lines={[[0, 1], [2, 3]]}
        styles={{3: {size: 132, weight: 800, color: colorMix(ramp(t, e0 + 0.5, e1 + 0.2), ['#8CE6C6', '#8A9F98'])}}}
        exit={at('scrollPikiran') - 0.2}
      />
      <Kinetic
        id="scrollPikiran" y={TEXT_TOP} size={78} weight={700} lineHeight={1.06} lines={[[0, 1], [2, 3]]}
        styles={{3: {size: 144, weight: 800, color: '#FFC2A6'}}}
        enter="pop" exit={endOf('scrollPikiran') + 0.1} exitMode="blur"
      />
    </>
  );
};

const CalendarShot: React.FC<{t: number}> = ({t}) => {
  const [d0, d1] = CUES.kalenderLuruh;
  const drift = ramp(t, CUES.kalenderMuncul, d1, (x) => x);
  const left = 540 - PAGE.w / 2;
  const top = 742;
  const gone = ramp(t, d1 - 0.35, d1 + 0.25);
  return (
    <>
      <Stage>
        <Glow id="calglow" cx={540} cy={1085} r={760} color={C.emerald} opacity={0.62 * (1 - gone * 0.75)} />
      </Stage>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${mix(1, 1.045, drift)}) rotate(${mix(-1.4, 0.5, drift)}deg)`, transformOrigin: '540px 1085px'}}>
        <div style={{position: 'absolute', left, top, width: PAGE.w, height: PAGE.h, borderRadius: 44, boxShadow: '0 50px 110px rgba(0,0,0,.5)', opacity: 1 - ramp(t, d0, d0 + 0.7)}} />
        <div style={{position: 'absolute', left, top, width: PAGE.w, height: PAGE.h, borderRadius: 44, border: `3px dashed ${C.fog}`, boxSizing: 'border-box', opacity: 0.34 * ramp(t, d0 + 0.5, d1 - 0.2) * (1 - gone)}} />
        <CalendarDust t={t} from={d0} to={d1} left={left} top={top} />
      </div>
      <Kinetic
        id="scrollLibur" y={TEXT_TOP} size={72} weight={700} lineHeight={1.12} lines={[[0, 1, 2, 3], [4, 5, 6], [7, 8]]}
        styles={{
          7: {size: 118, weight: 300, tracking: '-0.045em', color: C.fog},
          8: {size: 118, weight: 300, tracking: '-0.045em', color: C.fog},
        }}
        enter="blur"
        exit={endOf('scrollLibur') + 0.02}
        exitMode="blur"
      />
    </>
  );
};

export const Scroll: React.FC = () => {
  const t = useT();
  // perpindahan ke kalender memakai gerakan yang sama dengan feed: digeser lewat begitu saja
  const w0 = CUES.kalenderMuncul - 0.02;
  const w1 = CUES.kalenderMuncul + 0.4;
  const whip = ramp(t, w0, w1, smooth);
  const vel = (ramp(t + 1 / 60, w0, w1, smooth) - ramp(t - 1 / 60, w0, w1, smooth)) * 30;
  const blur = clamp(vel * 9, 0, 34);
  const showFeed = t < CUES.mundurKeBadan + 0.55;
  return (
    <AbsoluteFill style={{background: `radial-gradient(90% 60% at 50% 52%, #0F2C27 0%, #081714 58%, ${C.void} 100%)`}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="whip" x="0" y="-10%" width="100%" height="120%">
            <feGaussianBlur stdDeviation={`0 ${blur.toFixed(1)}`} />
          </filter>
        </defs>
      </svg>
      <Dust t={t * (showFeed ? 9 : 2.4)} color={C.screen} vy={-46} vx={0} count={40} opacity={0.34} size={2.6} seed="px" />
      <AbsoluteFill style={{filter: blur > 1 ? 'url(#whip)' : undefined}}>
        {whip < 1 ? (
          <AbsoluteFill style={{transform: `translateY(${-whip * HEIGHT}px)`}}>
            <BodyShot t={t} />
            {showFeed ? <FeedShot t={t} /> : null}
          </AbsoluteFill>
        ) : null}
        {whip > 0 ? (
          <AbsoluteFill style={{transform: `translateY(${(1 - whip) * HEIGHT}px)`}}>
            <CalendarShot t={t} />
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
      <Vignette strength={0.62} />
      <AbsoluteFill style={{backgroundColor: C.screen, opacity: 0.9 * (1 - ramp(t, at('scrollJempol') - 0.14, at('scrollJempol') + 0.2, soft))}} />
      <AbsoluteFill style={{backgroundColor: C.void, opacity: ramp(t, endOf('scrollLibur') + 0.05, at('hadisPadahal') - 0.14, rush)}} />
    </AbsoluteFill>
  );
};

