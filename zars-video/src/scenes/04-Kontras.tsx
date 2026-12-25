import {Briefcase, Check, ClipboardList, Clock3, FileText, Laptop, LucideIcon, Mail, Thermometer, TreePalm, X} from 'lucide-react';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Dust, Vignette} from '../components/Atmosphere';
import {Kinetic} from '../components/Kinetic';
import {Orb, ORB_AT, OrbKind} from '../components/Orb';
import {Cyclist, PersonFront} from '../components/Person';
import {Feed, PhoneFront} from '../components/Phone';
import {LyingHead, Sky, WindowFrame} from '../components/Room';
import {archPath, Glow, LinGrad, Stage} from '../components/Svg';
import {C, FONT} from '../theme';
import {at, CUES} from '../timeline';
import {clamp, colorMix, hit, mix, pop, ramp, rnd, rush, smooth, soft, TAU} from '../lib/anim';
import {camera, lerpPt} from '../lib/camera';
import {useT} from '../lib/time';
import {useVoice} from '../lib/voice';

const TITLE_Y = 352;
const HUD = {y: 292, sehat: 412, luang: 668, w: 236, h: 72};
const SUN = {x: 540, y: 1056};

/* ───────── indikator Sehat / Luang ───────── */

const state = (t: number) => {
  const inn = ramp(t, at('kontrasSenin') - 0.02, at('kontrasSenin') + 0.3, soft);
  const drop = ramp(t, CUES.drop - 0.02, CUES.drop + 0.22);
  const luangOff = ramp(t, CUES.himpit[0] - 0.05, CUES.himpit[1] + 0.1);
  return {inn, sehat: 1 - drop, luang: 1 - luangOff + ramp(t, CUES.drop + 0.35, CUES.drop + 0.65)};
};

const Pill: React.FC<{kind: OrbKind; lit: number; show: number}> = ({kind, lit, show}) => {
  const label = kind === 'sehat' ? 'Sehat' : 'Luang';
  const color = kind === 'sehat' ? '#A9F0D2' : C.goldLight;
  const x = HUD[kind];
  const Icon = lit > 0.5 ? Check : X;
  const flip = 1 - Math.abs(lit - 0.5) * 2;
  return (
    <div
      style={{
        position: 'absolute', left: x - HUD.w / 2, top: HUD.y - HUD.h / 2, width: HUD.w, height: HUD.h, borderRadius: 99, opacity: show,
        background: 'rgba(4,14,12,.58)', boxShadow: `inset 0 0 0 2.5px ${colorMix(lit, ['rgba(150,175,168,.28)', color])}`,
        fontFamily: FONT.sans, fontWeight: 700, fontSize: 34, letterSpacing: '-0.02em', color: colorMix(lit, ['#8CA59D', '#FFFBF3']),
        transform: `scale(${1 + 0.05 * flip})`,
      }}
    >
      <span data-teks="hud" style={{position: 'absolute', left: 76, top: 14, lineHeight: '44px'}}>{label}</span>
      <Icon size={32} strokeWidth={3.4} color={colorMix(lit, ['#E08B78', color])} style={{position: 'absolute', right: 20, top: 20, transform: `rotate(${flip * 40}deg)`}} />
    </div>
  );
};

/** Dua cahaya dari panel hadis: menjadi indikator, lalu bertemu di hari Sabtu dan menyatu jadi matahari. */
const TwoOrbs: React.FC<{t: number}> = ({t}) => {
  const s = state(t);
  const fly = ramp(t, at('kontrasSenin') - 0.36, at('kontrasSenin') + 0.12, smooth);
  const [ls, ll] = CUES.duaCahaya;
  const m0 = CUES.menyatu - 0.06;
  const m1 = CUES.sabtu - 0.06;
  const merge = ramp(t, m0, m1, rush);
  if (merge >= 1) return null;
  const one = (kind: OrbKind, leap: number, side: 1 | -1) => {
    const from = ORB_AT[kind];
    const hud = {x: HUD[kind] - 76, y: HUD.y, r: 25};
    const big = pop(t, leap - 0.12, {damping: 12, stiffness: 120});
    const spin = ramp(t, m0 - 0.3, m1, rush) * Math.PI * 1.75;
    const rad = mix(206, 0, merge);
    const bx = SUN.x + Math.cos(spin) * rad * side;
    const by = SUN.y + Math.sin(spin) * rad * side;
    let x = mix(from.x, hud.x, fly);
    let y = mix(from.y, hud.y, fly) - Math.sin(fly * Math.PI) * 60 * side;
    x += Math.sin(fly * Math.PI) * 120 * side;
    x = mix(x, bx, big);
    y = mix(y, by, big);
    const r = mix(mix(from.r, hud.r, fly), 100 + 14 * Math.sin(t * 5) * 0.2, big) * (1 - 0.25 * merge);
    const lit = Math.max(kind === 'sehat' ? s.sehat : s.luang, ramp(t, leap - 0.1, leap + 0.1));
    return <Orb kind={kind} x={x} y={y} r={r} lit={clamp(lit)} id={`k-${kind}`} halo={mix(0.8, 1.15, big)} />;
  };
  return (
    <Stage>
      {one('sehat', ls, -1)}
      {one('luang', ll, 1)}
    </Stage>
  );
};

/* ───────── 1. Senin–Jumat ───────── */

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum'];
const SLAB = {w: 590, h: 112, gap: 8, base: 1306};
const SLAB_BG: [string, string][] = [['#3D7F70', '#1F4F45'], ['#5B7F8C', '#2F4A55'], ['#B38A48', '#6F5024'], ['#4C8C7A', '#24554A'], ['#A9694F', '#643829']];
const TASKS: LucideIcon[] = [Mail, Laptop, FileText, ClipboardList, Clock3, Briefcase];

const Slab: React.FC<{i: number}> = ({i}) => (
  <g>
    <defs><LinGrad id={`slab${i}`} stops={[[0, SLAB_BG[i][0]], [1, SLAB_BG[i][1]]]} /></defs>
    <rect x={-SLAB.w / 2} y={-SLAB.h / 2 + 7} width={SLAB.w} height={SLAB.h} rx={26} fill="#000" opacity={0.28} />
    <rect x={-SLAB.w / 2} y={-SLAB.h / 2} width={SLAB.w} height={SLAB.h} rx={26} fill={`url(#slab${i})`} />
    <rect x={-SLAB.w / 2 + 3} y={-SLAB.h / 2 + 3} width={SLAB.w - 6} height={SLAB.h - 6} rx={23} fill="none" stroke="#fff" strokeOpacity={0.16} strokeWidth={3} />
    <text data-teks="hari" x={-SLAB.w / 2 + 38} y={20} fontFamily={FONT.sans} fontWeight={800} fontSize={58} letterSpacing={-2} fill={C.paper}>{DAYS[i]}</text>
    {[0, 1, 2, 3].map((k) => {
      const Icon = TASKS[(i * 2 + k) % TASKS.length];
      return (
        <g key={k} transform={`translate(${-60 + k * 88},0)`}>
          <rect x={-36} y={-36} width={72} height={72} rx={18} fill="#06120F" opacity={0.3} />
          <Icon x={-22} y={-22} width={44} height={44} color={C.paper} strokeWidth={2.1} />
        </g>
      );
    })}
  </g>
);

/** Dinding tugas yang mengapit dari dua sisi: benar-benar "padat". */
const Wall: React.FC<{side: 1 | -1; t: number; start: number; fall: number}> = ({side, t, start, fall}) => {
  const p = pop(t, start - 0.16, {damping: 12, stiffness: 210, mass: 0.7});
  if (p <= 0) return null;
  const x = side < 0 ? mix(-260, 0, p) : mix(1340, 1080, p);
  return (
    <g transform={`translate(${x},${fall * fall * 1500}) rotate(${side * fall * 14} 0 1500)`}>
      {new Array(8).fill(0).map((_, r) =>
        [0, 1].map((c) => {
          const Icon = TASKS[(r * 2 + c + (side > 0 ? 3 : 0)) % TASKS.length];
          const cx = side * -1 * (52 + c * 112);
          const cy = 712 + r * 114;
          const tone = rnd(`w${side}${r}${c}`);
          return (
            <g key={`${r}${c}`} transform={`translate(${cx},${cy})`} opacity={c === 1 ? 1 : 0.8}>
              <rect x={-52} y={-53} width={104} height={106} rx={18} fill={colorMix(tone, ['#1B4038', '#2A5A4E', '#3C4F3E'])} />
              <rect x={-52} y={-53} width={104} height={106} rx={18} fill="none" stroke="#fff" strokeOpacity={0.08} strokeWidth={3} />
              <Icon x={-22} y={-22} width={44} height={44} color="#9FC4B8" strokeWidth={1.8} opacity={0.75} />
            </g>
          );
        }),
      )}
    </g>
  );
};

const Weekdays: React.FC<{t: number}> = ({t}) => {
  const inn = ramp(t, at('kontrasSenin') - 0.2, at('kontrasSenin') + 0.3, soft);
  const fall = ramp(t, CUES.drop - 0.04, CUES.drop + 0.55, (x) => x * x);
  if (inn <= 0 || fall >= 1) return null;
  const load = CUES.balok.reduce((a, b) => a + ramp(t, b - 0.02, b + 0.12) * 0.2, 0);
  const thump = CUES.balok.reduce((a, b) => a + hit(t, b, 0.13), 0) + CUES.himpit.reduce((a, b) => a + hit(t, b, 0.12) * 0.7, 0);
  const sigh = ramp(t, CUES.ngeluh, CUES.ngeluh + 0.4) - ramp(t, CUES.ngeluh + 0.7, CUES.ngeluh + 1.2);
  const palm = pop(t, at('kontrasNgeluh', 3) - 0.1, {damping: 10, stiffness: 170}) * (1 - ramp(t, CUES.drop - 0.3, CUES.drop - 0.1));
  const squash = load * 0.9 + thump * 0.35 + sigh * 0.35;
  const wob = Math.sin(t * 6) * 1.1 * load + Math.sin(t * 38) * thump * 0.7;
  return (
    <Stage style={{transform: `translate(${Math.sin(t * 60) * thump * 6}px, ${thump * 7}px)`, opacity: inn}}>
      <Wall side={-1} t={t} start={CUES.himpit[0]} fall={fall} />
      <Wall side={1} t={t} start={CUES.himpit[1]} fall={fall} />
      <g transform={`translate(${540 - fall * 160},${mix(1650, 1560, inn) + fall * 900}) rotate(${-fall * 34}) scale(0.92)`} opacity={1 - ramp(fall, 0.3, 0.7)}>
        <PersonFront arms={ramp(t, at('kontrasSenin', 1), CUES.balok[0])} squash={squash} id="busy" />
        {/* embusan napas saat mengeluh */}
        {[0, 1, 2].map((i) => {
          const q = clamp((t - CUES.ngeluh - i * 0.14) / 0.9);
          return q > 0 && q < 1 ? <circle key={i} cx={96 + q * 130} cy={-120 - q * 26 + i * 10} r={12 + q * 26} fill={C.paper} opacity={0.34 * (1 - q)} /> : null;
        })}
      </g>
      {CUES.balok.map((b, i) => {
        const p = ramp(t, b - 0.2, b, rush);
        if (p <= 0) return null;
        const y = SLAB.base - i * (SLAB.h + SLAB.gap) - SLAB.h / 2;
        const fy = mix(y - 760, y, p);
        const sink = squash * 20;
        const tilt = rnd(`t${i}`, -1.6, 1.6) + wob * (0.5 + i * 0.28);
        const bounce = hit(t, b, 0.1) * 10;
        const away = fall * (1 + i * 0.12);
        return (
          <g key={i} transform={`translate(${540 + rnd(`o${i}`, -16, 16) + wob * i * 1.6 + away * rnd(`fx${i}`, -520, 520)},${fy + sink + bounce + away * away * 1500}) rotate(${tilt + away * rnd(`fr${i}`, -80, 80)})`} opacity={clamp((fy - 610) / 90)}>
            <Slab i={i} />
          </g>
        );
      })}
      {/* balon pikiran: ingin libur */}
      {palm > 0 ? (
        <g transform={`translate(812,${1236}) scale(${palm})`}>
          <circle cx={-142} cy={62} r={10} fill={C.paper} />
          <circle cx={-108} cy={38} r={16} fill={C.paper} />
          <path d="M-70,40 C-112,6 -88,-64 -34,-58 C-14,-98 52,-94 62,-50 C110,-46 116,18 76,38 C60,78 -40,84 -70,40 Z" fill={C.paper} />
          <TreePalm x={-42} y={-52} width={88} height={88} color={C.emerald} strokeWidth={1.9} />
        </g>
      ) : null}
    </Stage>
  );
};

/* ───────── 2. Badan drop & sakit ───────── */

const Sick: React.FC<{t: number}> = ({t}) => {
  const inn = ramp(t, CUES.drop + 0.24, CUES.drop + 0.74, soft);
  const show = ramp(t, CUES.drop + 0.24, CUES.drop + 0.46);
  // "Tapi giliran…": kamera menyelam keluar lewat jendela menuju langit Sabtu
  const dive = ramp(t, at('kontrasSabtu') - 0.34, at('kontrasSabtu', 2) - 0.02, smooth);
  const out = ramp(t, at('kontrasSabtu', 1) + 0.02, at('kontrasSabtu', 2) + 0.14);
  if (inn <= 0 || out >= 1) return null;
  const land = hit(t, CUES.drop + 0.62, 0.18);
  const br = Math.sin(t * 2.6) * 5;
  const win = {cx: 612, base: 1096, w: 420, h: 440};
  const ride = (t - (CUES.kangen - 0.25)) / 1.75;
  const temp = mix(36.6, 38.9, ramp(t, at('kontrasDrop', 4) - 0.15, at('kontrasDrop', 4) + 0.5, soft));
  const pill = pop(t, at('kontrasDrop', 4) - 0.12, {damping: 11, stiffness: 190}) * (1 - ramp(dive, 0, 0.2));
  const shiver = Math.sin(t * 52) * 1.5 * ramp(t, CUES.drop + 0.6, CUES.drop + 0.8);
  const eye = {x: win.cx, y: 880};
  const cam =
    dive > 0
      ? camera(eye, lerpPt(eye, {x: 540, y: 1010}, dive), mix(1, 5.2, dive))
      : {transform: `translateY(${mix(420, 0, inn) + land * 14}px)`};
  return (
    <>
      <Stage style={{opacity: show * (1 - out), ...cam}}>
        <defs>
          <clipPath id="sickwin"><path d={archPath(win.cx, win.base, win.w, win.h)} /></clipPath>
          <linearGradient id="blanket" gradientUnits="userSpaceOnUse" x1={0} y1={1170} x2={0} y2={1440}>
            <stop offset={0} stopColor="#7E9FB2" /><stop offset={0.5} stopColor="#54758A" /><stop offset={1} stopColor="#2C4454" />
          </linearGradient>
          <clipPath id="blanketclip"><path d={`M352,1330 C348,${1244 - br} 396,${1200 - br} 470,${1194 - br} C600,${1180 - br} 690,1214 800,1198 C904,1186 950,1232 954,1330 L962,1436 H346 Z`} /></clipPath>
        </defs>
        <Glow id="coldwin" cx={win.cx} cy={880} r={520} color="#BFDDE6" opacity={0.34} />
        <g clipPath="url(#sickwin)">
          <Sky id="sicksky" day={mix(0.42, 0.1, dive)} t={t} cloudSpeed={26} box={win} sunScale={0.7} />
          {/* dunia luar tetap ramai: sepeda dan layangan lewat */}
          <path d={`M${win.cx - 240},${win.base - 22} C${win.cx - 60},${win.base - 44} ${win.cx + 90},${win.base - 12} ${win.cx + 240},${win.base - 34} V${win.base + 6} H${win.cx - 240} Z`} fill="#2F6E60" />
          <g transform={`translate(${mix(win.cx - 300, win.cx + 330, ride)},${win.base - 66 + Math.sin(t * 9) * 2}) scale(1.12)`}><Cyclist t={t} color="#123C34" /></g>
          <g transform={`translate(${win.cx - 74 + Math.sin(t * 1.5) * 26},${win.base - 306 + Math.cos(t * 1.9) * 15}) rotate(${-18 + Math.sin(t * 2) * 9})`}>
            <path d="M0,-44 L31,0 L0,56 L-31,0 Z" fill="#D9694F" />
            <path d="M0,-44 V56 M-31,0 H31" stroke="#fff" strokeOpacity={0.6} strokeWidth={3} />
            <path d="M0,56 q18,24 0,48 t0,48" stroke="#D9694F" strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        </g>
        <WindowFrame box={win} color="#4B6A78" shade="#263C47" lattice={0.9 * (1 - ramp(dive, 0.05, 0.4))} />
        {/* cahaya jendela yang jatuh ke lantai */}
        <path d="M430,1500 H800 L640,1900 H180 Z" fill="#BFDDE6" opacity={0.07} />
        <rect x={-200} y={1498} width={1500} height={6} fill="#7FA5B5" opacity={0.16} />
        {/* ranjang */}
        <ellipse cx={530} cy={1528} rx={470} ry={22} fill="#000" opacity={0.22} />
        <rect x={86} y={1128} width={52} height={400} rx={22} fill="#4A3A2C" />
        <rect x={92} y={1134} width={16} height={380} rx={8} fill="#6C5744" />
        <rect x={104} y={1408} width={884} height={76} rx={22} fill="#3A2E24" />
        <rect x={124} y={1318} width={856} height={104} rx={34} fill="#C9C5B8" />
        <rect x={124} y={1318} width={856} height={34} rx={17} fill="#E4E0D3" />
        <g transform={`translate(${shiver},0)`}>
          <g transform="rotate(-7 240 1290)">
            <rect x={138} y={1226} width={246} height={106} rx={46} fill="#EDE8DA" />
            <rect x={138} y={1276} width={246} height={56} rx={28} fill="#C8C2B0" opacity={0.7} />
          </g>
          <LyingHead pale={ramp(t, CUES.drop + 0.5, at('kontrasDrop', 4) + 0.3)} />
          {/* kompres di dahi & termometer */}
          <path d="M206,1178 C214,1138 274,1120 296,1142 C304,1156 286,1172 264,1174 C240,1178 222,1190 206,1178 Z" fill="#8FC4D8" />
          <path d="M214,1170 C224,1146 264,1134 284,1146" stroke="#D8F0F7" strokeWidth={7} strokeLinecap="round" fill="none" />
          <g transform="rotate(38 318 1176)">
            <rect x={310} y={1090} width={15} height={92} rx={7.5} fill="#F6F3EA" />
            <rect x={314.5} y={1120} width={6} height={56} rx={3} fill="#D8523F" />
          </g>
          <path d={`M352,1330 C348,${1244 - br} 396,${1200 - br} 470,${1194 - br} C600,${1180 - br} 690,1214 800,1198 C904,1186 950,1232 954,1330 L962,1436 H346 Z`} fill="url(#blanket)" />
          <g clipPath="url(#blanketclip)" stroke="#fff" strokeOpacity={0.13} strokeWidth={9} fill="none">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${380 + i * 92},1160 q26,140 -8,290`} />)}
            <path d="M330,1290 Q640,1256 980,1292 M330,1370 Q640,1346 980,1374" />
          </g>
          <path d={`M352,1318 C350,${1246 - br} 398,${1206 - br} 470,${1200 - br} C520,${1194 - br} 566,${1194 - br} 610,1200`} stroke="#A9C4D2" strokeWidth={13} strokeLinecap="round" fill="none" />
        </g>
      </Stage>
      <div
        style={{
          position: 'absolute', left: 146, top: 1000, display: pill > 0 ? 'flex' : 'none', alignItems: 'center', gap: 10, padding: '12px 24px 12px 16px', borderRadius: 99,
          transform: `scale(${pill}) translateX(${Math.sin(t * 60) * 2}px)`, transformOrigin: '40% 100%', background: 'rgba(8,16,20,.86)', boxShadow: '0 0 0 2.5px #F09A86, 0 14px 40px rgba(0,0,0,.35)',
          fontFamily: FONT.sans, fontWeight: 700, fontSize: 38, color: '#F6B4A4', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em',
        }}
      >
        <Thermometer size={38} color="#F09A86" strokeWidth={2.4} />
        <span data-teks="suhu">{temp.toFixed(1).replace('.', ',')}°C</span>
      </div>
    </>
  );
};

/* ───────── 3. Sabtu: menyatu lalu terkuras ───────── */

const Saturday: React.FC<{t: number}> = ({t}) => {
  const voice = useVoice();
  const born = CUES.sabtu - 0.08;
  const [d0, d1] = CUES.terkuras;
  const drain = ramp(t, d0 + 0.15, d1 + 0.05, (x) => x * x * (3 - 2 * x));
  const grow = pop(t, born, {damping: 11, stiffness: 120});
  const phoneIn = ramp(t, at('kontrasNguras') - 0.25, at('kontrasNguras') + 0.5, soft);
  const phoneOut = ramp(t, d1 + 0.12, d1 + 0.52, rush);
  const personIn = ramp(t, at('kontrasSabtu', 5) - 0.1, CUES.sabtu, soft) * (1 - ramp(t, at('kontrasNguras') - 0.35, at('kontrasNguras') + 0.1, rush));
  const hop = Math.sin(clamp((t - born) / 0.5) * Math.PI) * 42;
  const r = mix(186, 9, drain) * grow * (1 + 0.02 * Math.sin(t * 4));
  const phoneY = mix(2300, 1392, phoneIn) + phoneOut * 760;
  const mouth = {x: 540, y: phoneY - 120};
  const lit = mix(0.35, 1, drain) * (1 - phoneOut);
  const sunC = colorMix(drain, ['#FFF3CB', '#F4DDA0', '#C79A5A']);
  return (
    <Stage>
      <defs>
        <radialGradient id="satsun" cx="42%" cy="36%" r="75%">
          <stop offset={0} stopColor="#FFFDF2" /><stop offset={0.55} stopColor={sunC} /><stop offset={1} stopColor={colorMix(drain, ['#E9C06A', '#9A7438'])} />
        </radialGradient>
      </defs>
      {grow > 0 ? (
        <>
          <g transform={`translate(${SUN.x},${SUN.y}) rotate(${t * 9})`} opacity={(1 - drain) * 0.5 * Math.min(1, grow)}>
            {new Array(18).fill(0).map((_, i) => (
              <path key={i} d={`M0,0 L${-26},${-1300} L${26},${-1300} Z`} fill="#FFF3CB" opacity={i % 2 ? 0.16 : 0.32} transform={`rotate(${i * 20})`} />
            ))}
          </g>
          <Glow id="sunhalo" cx={SUN.x} cy={SUN.y} r={mix(600, 110, drain) * Math.min(1.1, grow) * (1 + 0.16 * voice)} color="#FFE7A8" opacity={mix(0.95, 0.7, drain)} />
          {[0, 0.13, 0.26].map((d, i) => {
            const q = clamp((t - born - d) / 0.9);
            return q > 0 && q < 1 ? <circle key={i} cx={SUN.x} cy={SUN.y} r={120 + soft(q) * 640} fill="none" stroke="#FFF6DA" strokeWidth={16 * (1 - q)} opacity={0.8 * (1 - q)} /> : null;
          })}
        </>
      ) : null}
      {personIn > 0 ? (
        <g transform={`translate(540,${mix(1960, 1600, personIn) - hop}) scale(0.62)`}>
          <PersonFront arms={ramp(t, CUES.menyatu, CUES.sabtu, smooth)} id="joy" />
        </g>
      ) : null}
      {/* cahaya tersedot ke layar */}
      {drain > 0 && phoneOut < 1
        ? new Array(130).fill(0).map((_, i) => {
            const sp = rnd(`ds${i}`, 0.75, 1.35);
            const p = ((t - d0) * sp + rnd(`dp${i}`)) % 1;
            const born2 = (t - d0) * sp + rnd(`dp${i}`) - 1 + 1;
            if (born2 < rnd(`dp${i}`) + 0.02) return null;
            const a0 = rnd(`da${i}`) * TAU;
            const R = r * 0.92 + 18;
            const sx = SUN.x + Math.cos(a0) * R;
            const syy = SUN.y + Math.sin(a0) * R * 0.95;
            const e = p * p;
            const swirl = Math.sin(p * Math.PI) * (90 + 60 * Math.cos(a0 * 2)) * (Math.cos(a0) >= 0 ? 1 : -1);
            const x = mix(sx, mouth.x + rnd(`dm${i}`, -52, 52), e) + swirl * 0.6;
            const y = mix(syy, mouth.y + 60, e);
            const s = mix(8.5, 3, p) * rnd(`dz${i}`, 0.6, 1.25);
            return <circle key={i} cx={x} cy={y} r={s} fill={colorMix(p, ['#FFE9AE', '#F2C866', C.screen])} opacity={Math.sin(Math.min(1, p * 1.15) * Math.PI) * 0.95 * (1 - ramp(t, d1 - 0.1, d1 + 0.2))} />;
          })
        : null}
      {grow > 0 ? <circle cx={SUN.x} cy={SUN.y} r={Math.max(0, r)} fill="url(#satsun)" /> : null}
      {phoneIn > 0 && phoneOut < 1 ? (
        <>
          <Glow id="eat" cx={540} cy={phoneY - 60} r={mix(260, 520, drain)} color={C.screen} opacity={0.72 * lit} />
          <g transform={`translate(540,${phoneY}) scale(${0.45 + 0.012 * Math.sin(t * 16) * drain})`}>
            <PhoneFront id="eater" glow={mix(0.55, 1, drain)}>
              <Feed scroll={3 + (t - 45) * 4.2} blur={11} />
            </PhoneFront>
          </g>
        </>
      ) : null}
    </Stage>
  );
};

/** Bukit & kampung yang naik setelah kamera keluar dari jendela, supaya dunia luarnya tetap ada. */
const Hills: React.FC<{t: number}> = ({t}) => {
  const up = (d: number) => mix(560, 0, ramp(t, at('kontrasSabtu', 1) + d, at('kontrasSabtu', 2) + 0.7 + d, soft));
  const dark = ramp(t, CUES.terkuras[0], CUES.terkuras[1] - 0.3);
  if (t < at('kontrasSabtu', 1)) return null;
  const k = (a: string, b: string) => colorMix(dark, [a, b]);
  const drift = (t - 42) * 5;
  return (
    <Stage>
      <defs>
        <LinGrad id="hill1" stops={[[0, k('#8CC39B', '#12332D')], [1, k('#3F947A', '#0A1F1B')]]} />
        <LinGrad id="hill2" stops={[[0, k('#3F9A7C', '#0E2A25')], [1, k('#14614D', '#061412')]]} />
        <LinGrad id="hill3" stops={[[0, k('#17705A', '#0A211C')], [1, k('#083B2F', '#040D0B')]]} />
      </defs>
      <g transform={`translate(${-drift * 0.5},${up(0)})`} opacity={0.85}>
        <path d="M-60,1420 C120,1300 260,1340 420,1390 C600,1446 720,1290 900,1320 C1010,1338 1090,1390 1200,1370 V2000 H-60 Z" fill="url(#hill1)" />
        <g fill={k('#7DB88F', '#10302A')}>
          <rect x={196} y={1246} width={12} height={110} /><path d="M190,1248 L202,1214 L214,1248 Z" />
          <path d="M226,1352 V1306 C220,1276 250,1266 262,1250 C274,1266 304,1276 298,1306 V1352 Z" />
        </g>
      </g>
      <g transform={`translate(${-drift},${up(0.12)})`}>
        <path d="M-60,1560 C100,1500 240,1470 400,1530 C560,1590 700,1540 840,1480 C960,1430 1080,1470 1220,1520 V2000 H-60 Z" fill="url(#hill2)" />
        {[70, 130, 880, 940, 1004].map((x, i) => (
          <g key={x} transform={`translate(${x},${[1530, 1512, 1470, 1462, 1474][i]}) scale(${[1, 0.8, 0.9, 1.15, 0.8][i]})`}>
            <rect x={-4} y={-20} width={8} height={40} fill="#0B3A2F" />
            <ellipse cx={0} cy={-46} rx={26} ry={38} fill={k('#1E7D62', '#0B251F')} transform={`rotate(${Math.sin(t * 1.4 + i) * 3})`} />
          </g>
        ))}
      </g>
      <g transform={`translate(${-drift * 1.6},${up(0.22)})`}>
        <path d="M-60,1740 C160,1660 340,1690 540,1716 C760,1744 900,1650 1240,1700 V2000 H-60 Z" fill="url(#hill3)" />
      </g>
    </Stage>
  );
};

/** Teks yang isinya terkuras dari atas ke bawah. */
const drained = (p: number) => {
  const k = mix(-8, 104, p);
  return `linear-gradient(180deg,#53706A 0%,#53706A ${k}%,${C.goldLight} ${k + 4}%,${C.gold} 104%)`;
};

export const Kontras: React.FC = () => {
  const t = useT();
  const s = state(t);
  const bg = ramp(t, at('kontrasSenin') - 0.38, at('kontrasSenin') - 0.08, smooth);
  const cold = ramp(t, CUES.drop - 0.05, CUES.drop + 0.35);
  const warm = 0.66 * ramp(t, at('kontrasSabtu'), at('kontrasSabtu', 2), smooth) + 0.34 * ramp(t, at('kontrasSabtu', 4), CUES.sabtu + 0.25, smooth);
  const scrim = ramp(t, at('kontrasSabtu') - 0.2, at('kontrasSabtu') + 0.1) * (1 - ramp(t, at('kontrasNguras') + 0.2, at('kontrasNguras') + 0.8));
  const dark = ramp(t, CUES.terkuras[0] + 0.1, CUES.terkuras[1], smooth);
  const flash = hit(t, CUES.sabtu - 0.06, 0.16);
  const [ls, ll] = CUES.duaCahaya;
  const d1 = CUES.terkuras[1];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: bg, background: 'radial-gradient(100% 64% at 50% 58%, #2C5A4E 0%, #14332D 52%, #071512 100%)'}} />
      <AbsoluteFill style={{opacity: cold, background: 'linear-gradient(180deg, #0E1C24 0%, #1C3542 46%, #2A4957 72%, #13242D 100%)'}} />
      <AbsoluteFill style={{opacity: warm, background: 'radial-gradient(110% 70% at 50% 55%, #F0CD82 0%, #7FAE82 34%, #1F7D64 62%, #0B4335 100%)'}} />
      <AbsoluteFill style={{opacity: dark, background: `radial-gradient(90% 60% at 50% 66%, #123A34 0%, #081A16 56%, ${C.void} 100%)`}} />
      <Dust t={t} color={C.goldLight} opacity={0.4 * bg * (1 - cold + warm) * (1 - dark)} count={34} vy={-22} seed="kd" />

      <Weekdays t={t} />
      <Hills t={t} />
      <Sick t={t} />
      {/* peredup di belakang judul; di bawah matahari supaya bulatannya tetap bersih */}
      <AbsoluteFill style={{opacity: scrim, background: 'linear-gradient(180deg, rgba(5,42,33,.78) 0%, rgba(5,42,33,.6) 34%, rgba(5,42,33,0) 52%)'}} />
      <Saturday t={t} />
      <Vignette strength={mix(0.5, 0.3, warm * (1 - dark))} />

      <Pill kind="sehat" lit={clamp(s.sehat)} show={s.inn * (1 - ramp(t, ls - 0.1, ls + 0.15))} />
      <Pill kind="luang" lit={clamp(s.luang)} show={s.inn * (1 - ramp(t, ll - 0.1, ll + 0.15))} />
      <TwoOrbs t={t} />

      <Kinetic
        id="kontrasSenin" y={TITLE_Y} size={66} lineHeight={1.12} lines={[[0, 1], [2], [3, 4, 5]]} enter="pop"
        styles={{2: {size: 100, weight: 800, tracking: '-0.055em'}, 3: {size: 74, weight: 800, color: C.goldLight}, 5: {size: 74, weight: 800, color: C.goldLight}}}
        exit={at('kontrasNgeluh') - 0.14}
      />
      <Kinetic
        id="kontrasNgeluh" y={TITLE_Y + 14} size={76} lines={[[0, 1], [2, 3]]}
        styles={{3: {size: 108, weight: 800, color: C.goldLight}}}
        exit={at('kontrasDrop') - 0.22}
      />
      <Kinetic
        id="kontrasDrop" y={TITLE_Y} size={76} lines={[[0, 1, 2], [3, 4]]} enter="drop"
        styles={{2: {size: 122, weight: 800, color: '#F6B4A4'}, 4: {size: 108, weight: 800, color: '#BFD9E4', enter: 'rise'}, 3: {enter: 'rise'}}} lineHeight={1.06}
        exit={at('kontrasKangen') - 0.13}
      />
      <Kinetic
        id="kontrasKangen" y={TITLE_Y + 6} size={76} lines={[[0, 1], [2, 3]]} enter="blur"
        styles={{1: {size: 96, weight: 800, color: '#BFE6EE'}}}
        exit={at('kontrasSabtu') - 0.22}
      />
      <Kinetic
        id="kontrasSabtu" y={TITLE_Y - 6} size={70} lineHeight={1.13} lines={[[0, 1], [2, 3, 4], [5, 6], [7, 8, 9]]}
        styles={{
          2: {size: 92, weight: 800, color: '#B9F5DA'}, 4: {size: 92, weight: 800, color: '#FFE6A6'}, 6: {weight: 800},
          9: {size: 100, weight: 800, color: '#FFF3CB'},
        }}
        shadow="0 3px 26px rgba(4,40,30,.45)"
        exit={at('kontrasNguras') - 0.18}
      />
      <Kinetic
        id="kontrasNguras" y={TITLE_Y - 92} size={70} lineHeight={1.14} lines={[[0, 1, 2], [3, 4, 5], [6, 7], [8, 9]]}
        styles={{
          7: {weight: 300, tracking: '0.01em', color: C.fog},
          8: {size: 114, weight: 800, fill: drained(ramp(t, at('kontrasNguras', 8), d1 + 0.1, (x) => x))},
          9: {size: 114, weight: 800, fill: drained(ramp(t, at('kontrasNguras', 8) + 0.1, d1 + 0.2, (x) => x))},
        }}
        exit={d1 + 0.16} exitMode="blur"
      />
      <AbsoluteFill style={{backgroundColor: '#FFF8E2', opacity: 0.7 * flash}} />
    </AbsoluteFill>
  );
};
