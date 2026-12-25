import React from 'react';
import {C} from '../theme';
import {colorMix, mix, rnd, TAU} from '../lib/anim';
import {archPath, Glow, khatamPath, LinGrad} from './Svg';

/** Jendela di ruangan; dipakai juga oleh Babak 5 agar perpindahan kameranya pas. */
export const WINDOW = {cx: 540, base: 1120, w: 500, h: 600};

type SkyProps = {
  id: string;
  /** 0 = pagi, 0.5 = siang, 1 = sore */
  day: number;
  t: number;
  cloudSpeed?: number;
  box?: typeof WINDOW;
  sunScale?: number;
  /** Matahari digambar atau tidak */
  sun?: boolean;
};

export const Sky: React.FC<SkyProps> = ({id, day, t, cloudSpeed = 6, box = WINDOW, sunScale = 1, sun = true}) => {
  const {cx, base, w, h} = box;
  const top = colorMix(day, ['#79B7BD', '#69B0C8', '#8A4768']);
  const mid = colorMix(day, ['#BFE0D2', '#A6D8DF', '#E27C4C']);
  const low = colorMix(day, ['#FCEBC4', '#E6F4EA', '#FFCD80']);
  const a = mix(0.16, 0.9, day) * Math.PI;
  const sx = mix(cx - w * 0.36, cx + w * 0.35, day);
  const sy = base - h * 0.18 - Math.sin(a) * h * 0.56;
  const sunC = colorMix(day, ['#FFF3CE', '#FFFBEA', '#FFE0A0']);
  const haloC = colorMix(day, ['#FFE9AE', '#FFF6D8', '#FFA95C']);
  const hillFar = colorMix(day, ['#9CC9BD', '#93C7C0', '#B4596A']);
  const hillNear = colorMix(day, ['#5D9C8C', '#549A8A', '#75394F']);
  const cloudC = colorMix(day, ['#FFFFFF', '#FFFFFF', '#FFC9A0']);
  return (
    <g>
      <defs>
        <LinGrad id={`${id}-sky`} stops={[[0, top], [0.55, mid], [1, low]]} />
      </defs>
      <rect x={cx - w / 2 - 4} y={base - h - 4} width={w + 8} height={h + 8} fill={`url(#${id}-sky)`} />
      {sun ? (
        <>
          <Glow id={`${id}-halo`} cx={sx} cy={sy} r={270 * sunScale} color={haloC} opacity={0.85} />
          <circle cx={sx} cy={sy} r={40 * sunScale} fill={sunC} />
        </>
      ) : null}
      {[0, 1, 2, 3].map((i) => {
        const span = w + 360;
        const x = cx - span / 2 + ((((rnd(`${id}cx${i}`) * span + t * cloudSpeed * (0.7 + i * 0.22)) % span) + span) % span);
        const y = base - h * (0.5 + 0.12 * i);
        const s = 0.7 + rnd(`${id}cs${i}`) * 0.6;
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${s})`} fill={cloudC} opacity={0.62}>
            <ellipse cx={0} cy={0} rx={78} ry={15} />
            <ellipse cx={-22} cy={-11} rx={34} ry={17} />
            <ellipse cx={24} cy={-15} rx={42} ry={21} />
          </g>
        );
      })}
      <path
        d={`M${cx - w / 2 - 4},${base - 92} C${cx - w * 0.3},${base - 150} ${cx - w * 0.12},${base - 96} ${cx + w * 0.06},${base - 118} C${cx + w * 0.24},${base - 142} ${cx + w * 0.36},${base - 168} ${cx + w / 2 + 4},${base - 120} V${base + 4} H${cx - w / 2 - 4} Z`}
        fill={hillFar}
      />
      {/* siluet kampung: kubah, menara, atap */}
      <g fill={hillNear}>
        <path d={`M${cx - w / 2 - 4},${base - 40} C${cx - w * 0.3},${base - 74} ${cx},${base - 48} ${cx + w / 2 + 4},${base - 72} V${base + 4} H${cx - w / 2 - 4} Z`} />
        <rect x={cx + 64} y={base - 112} width={86} height={70} />
        <path d={`M${cx + 66},${base - 110} C${cx + 60},${base - 146} ${cx + 92},${base - 158} ${cx + 107},${base - 176} C${cx + 122},${base - 158} ${cx + 154},${base - 146} ${cx + 148},${base - 110} Z`} />
        <rect x={cx + 172} y={base - 186} width={15} height={150} rx={2} />
        <path d={`M${cx + 168},${base - 184} L${cx + 179.5},${base - 218} L${cx + 191},${base - 184} Z`} />
        <path d={`M${cx - 210},${base - 40} V${base - 86} L${cx - 172},${base - 112} L${cx - 134},${base - 86} V${base - 40} Z`} />
        <path d={`M${cx - 120},${base - 40} V${base - 74} L${cx - 88},${base - 96} L${cx - 56},${base - 74} V${base - 40} Z`} />
      </g>
    </g>
  );
};

export const WindowFrame: React.FC<{color: string; shade: string; box?: typeof WINDOW; lattice?: number}> = ({
  color,
  shade,
  box = WINDOW,
  lattice = 1,
}) => {
  const {cx, base, w, h} = box;
  const spring = base - h * 0.6;
  return (
    <g fill="none">
      <g stroke={color} strokeWidth={11} opacity={lattice}>
        <path d={`M${cx},${spring - 4} V${base}`} />
        <path d={`M${cx - w / 2},${spring} H${cx + w / 2}`} />
        <path d={`M${cx - w / 2},${base - h * 0.3} H${cx + w / 2}`} strokeWidth={8} />
      </g>
      <g stroke={color} strokeWidth={6} opacity={lattice}>
        <path d={khatamPath(cx, spring - h * 0.165, h * 0.105)} />
        <path d={`M${cx},${spring - h * 0.27} V${base - h * 0.985}`} />
        <path d={`M${cx - h * 0.105},${spring - h * 0.165} H${cx - w * 0.41}`} />
        <path d={`M${cx + h * 0.105},${spring - h * 0.165} H${cx + w * 0.41}`} />
        <path d={`M${cx},${spring - h * 0.06} V${spring}`} />
      </g>
      <path d={archPath(cx, base, w, h)} stroke={shade} strokeWidth={34} />
      <path d={archPath(cx, base, w, h)} stroke={color} strokeWidth={20} />
      <rect x={cx - w / 2 - 34} y={base - 2} width={w + 68} height={28} rx={8} fill={color} />
      <rect x={cx - w / 2 - 34} y={base + 20} width={w + 68} height={10} rx={5} fill={shade} />
    </g>
  );
};

export const Clock: React.FC<{cx: number; cy: number; r: number; hours: number; face: string; ink: string; accent: string}> = ({
  cx,
  cy,
  r,
  hours,
  face,
  ink,
  accent,
}) => {
  const hand = (angle: number, len: number, w: number, color: string) => (
    <line
      x1={cx - Math.sin(angle) * len * 0.16}
      y1={cy + Math.cos(angle) * len * 0.16}
      x2={cx + Math.sin(angle) * len}
      y2={cy - Math.cos(angle) * len}
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
    />
  );
  return (
    <g>
      <circle cx={cx} cy={cy + 6} r={r + 5} fill="#000" opacity={0.16} />
      <circle cx={cx} cy={cy} r={r} fill={face} />
      <circle cx={cx} cy={cy} r={r - 5} fill="none" stroke={ink} strokeOpacity={0.16} strokeWidth={3} />
      {new Array(12).fill(0).map((_, i) => {
        const a = (i / 12) * TAU;
        return (
          <circle key={i} cx={cx + Math.sin(a) * r * 0.78} cy={cy - Math.cos(a) * r * 0.78} r={i % 3 === 0 ? 4 : 2.2} fill={ink} opacity={0.7} />
        );
      })}
      {hand(((hours % 12) / 12) * TAU, r * 0.46, 8, ink)}
      {hand((hours % 1) * TAU, r * 0.7, 5, accent)}
      <circle cx={cx} cy={cy} r={6} fill={ink} />
    </g>
  );
};

/** Kawanan burung kecil yang melintas. */
export const Birds: React.FC<{t: number; x: number; y: number; color: string; s?: number}> = ({t, x, y, color, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {[[0, 0], [-46, 22], [-40, -24], [-92, 40], [-84, -6]].map(([bx, by], i) => {
      const f = Math.sin(t * 9 + i * 1.3) * 9;
      return <path key={i} d={`M${bx - 17},${by - f} Q${bx - 7},${by - 9 + f * 0.3} ${bx},${by} Q${bx + 7},${by - 9 + f * 0.3} ${bx + 17},${by - f}`} />;
    })}
  </g>
);

/** Tanaman gantung: juntaiannya sedikit berayun. */
const HangingPlant: React.FC<{x: number; y: number; t: number; leaf: string; leafDark: string; pot: string}> = ({x, y, t, leaf, leafDark, pot}) => {
  const vines = [-44, -26, -8, 12, 30, 46];
  return (
    <g>
      <path d={`M${x},${y - 220} L${x - 38},${y} M${x},${y - 220} L${x + 38},${y}`} stroke={leafDark} strokeWidth={3} opacity={0.5} />
      {vines.map((v, i) => {
        const len = 90 + rnd(`vine${i}`) * 120;
        const sway = Math.sin(t * 0.9 + i) * 7;
        const n = Math.floor(len / 20);
        return (
          <g key={v}>
            <path d={`M${x + v * 0.7},${y + 14} Q${x + v * 1.3},${y + len * 0.5} ${x + v * 1.25 + sway},${y + len}`} stroke={leafDark} strokeWidth={3} fill="none" />
            {new Array(n).fill(0).map((__, k) => {
              const p = (k + 1) / n;
              const px = mix(x + v * 0.7, x + v * 1.25 + sway * p, p);
              const py = y + 14 + (len - 10) * p;
              const side = k % 2 ? 1 : -1;
              return (
                <ellipse key={k} cx={px + side * 9} cy={py} rx={12} ry={6.5} fill={k % 3 ? leaf : leafDark} transform={`rotate(${side * 34} ${px + side * 9} ${py})`} />
              );
            })}
          </g>
        );
      })}
      <path d={`M${x - 48},${y - 6} H${x + 48} L${x + 36},${y + 48} Q${x},${y + 62} ${x - 36},${y + 48} Z`} fill={pot} />
      <rect x={x - 53} y={y - 14} width={106} height={16} rx={8} fill={pot} />
      <rect x={x - 53} y={y - 2} width={106} height={5} fill="#000" opacity={0.12} />
    </g>
  );
};

export const Sofa: React.FC<{back: string; seat: string; dark: string; hi: string}> = ({back, seat, dark, hi}) => (
  <g>
    <defs>
      <LinGrad id="sofa-back" stops={[[0, hi], [0.16, back], [1, dark]]} />
      <LinGrad id="sofa-seat" stops={[[0, hi], [0.3, seat], [1, dark]]} />
      <LinGrad id="sofa-arm" stops={[[0, hi], [0.22, seat], [1, dark]]} />
    </defs>
    <ellipse cx={540} cy={1512} rx={490} ry={24} fill="#000" opacity={0.24} />
    <rect x={168} y={1466} width={22} height={44} rx={8} fill="#6B4A2B" />
    <rect x={890} y={1466} width={22} height={44} rx={8} fill="#6B4A2B" />
    <rect x={122} y={1172} width={836} height={250} rx={50} fill="url(#sofa-back)" />
    <path d="M400,1188 V1330 M680,1188 V1330" stroke={dark} strokeOpacity={0.45} strokeWidth={4} />
    <rect x={122} y={1380} width={836} height={94} rx={26} fill={dark} />
    <rect x={176} y={1310} width={728} height={116} rx={34} fill="url(#sofa-seat)" />
    <path d="M540,1316 V1420" stroke={dark} strokeOpacity={0.4} strokeWidth={4} />
    <rect x={84} y={1226} width={124} height={248} rx={48} fill="url(#sofa-arm)" />
    <rect x={872} y={1226} width={124} height={248} rx={48} fill="url(#sofa-arm)" />
  </g>
);

const limb = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

/** Gradasi vertikal dengan koordinat layar, supaya bayangan menyatu di semua potongan badan. */
const UserGrad: React.FC<{id: string; y1: number; y2: number; stops: [number, string][]}> = ({id, y1, y2, stops}) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={y1} x2={0} y2={y2}>
    {stops.map(([o, c]) => (
      <stop key={o} offset={o} stopColor={c} />
    ))}
  </linearGradient>
);

const FACE_UP =
  'M234,1168 C246,1157 262,1156 275,1161 C280,1149 291,1144 299,1151 C305,1158 303,1167 311,1172 C331,1178 341,1200 333,1222 C323,1244 296,1250 266,1242 Z';

/** Kepala dari samping, menatap ke atas; tudung hoodie membingkai wajah polos. */
export const LyingHead: React.FC<{glow?: number; pale?: number}> = ({glow = 0, pale = 0}) => (
  <g>
    <defs>
      <UserGrad id="hoodieH" y1={1160} y2={1322} stops={[[0, '#F8EDD6'], [0.45, '#E3D2AE'], [1, '#9F8B65']]} />
      <UserGrad id="skin" y1={1146} y2={1250} stops={[[0, colorMix(pale, ['#D9A077', '#E8A18A'])], [1, colorMix(pale, ['#A96F4B', '#B9705C'])]]} />
      <clipPath id="faceClip">
        <path d={FACE_UP} />
      </clipPath>
    </defs>
    <path d={FACE_UP} fill="url(#skin)" />
    <g clipPath="url(#faceClip)">
      <path d="M230,1140 H350 V1166 C322,1166 268,1160 236,1186 Z" fill={C.screen} opacity={0.3 * glow} />
    </g>
    <path d="M236,1172 C246,1156 264,1152 278,1160 C266,1170 256,1186 254,1212 C242,1200 236,1186 236,1172 Z" fill="#2B2019" />
    <path
      d="M230,1160 C186,1146 158,1184 164,1232 C170,1288 226,1314 292,1306 L372,1312 L372,1196 C360,1190 350,1196 342,1216 C326,1246 288,1252 266,1234 C248,1218 240,1192 243,1168 C241,1162 236,1160 230,1160 Z"
      fill="url(#hoodieH)"
    />
    <path d="M241,1168 C240,1194 250,1220 268,1235 C290,1251 326,1246 341,1217" stroke="#FBF3E0" strokeWidth={9} {...limb} />
    <path d="M196,1196 C186,1226 196,1262 224,1282" stroke="#8D7A57" strokeOpacity={0.35} strokeWidth={5} {...limb} />
  </g>
);

/**
 * Tokoh berhoodie yang rebahan. Tanpa wajah.
 * `rest` = pose penutup: tanpa HP, satu tangan di belakang kepala, satu lagi mengelus kucing (`cat`).
 */
export const LyingPerson: React.FC<{t: number; glow?: number; thumb?: number; rest?: boolean; cat?: React.ReactNode}> = ({t, glow = 0, thumb = 0, rest = false, cat}) => {
  const breathe = Math.sin(t * 1.9) * (rest ? 3.4 : 2.4);
  const foot = Math.sin(t * (rest ? 2.1 : 5.2)) * (rest ? 6 : 9);
  const pet = Math.sin(t * 2.3) * 16;
  const sock = rest ? '#E3A54B' : '#F3E8D0'; // di ruangan krem, kaus kaki krem tidak terlihat
  return (
    <g>
      <defs>
        <UserGrad id="hoodie" y1={1160} y2={1322} stops={[[0, '#F8EDD6'], [0.45, '#E3D2AE'], [1, '#9F8B65']]} />
        <UserGrad id="sleeve" y1={1040} y2={1250} stops={[[0, '#EADBBB'], [1, '#C6B187']]} />
        <UserGrad id="pants" y1={1060} y2={1300} stops={[[0, '#567887'], [1, '#2C4550']]} />
        <UserGrad id="pantsBack" y1={1100} y2={1320} stops={[[0, '#3C5966'], [1, '#22363F']]} />
        <linearGradient id="beam" gradientUnits="userSpaceOnUse" x1={334} y1={1040} x2={300} y2={1200}>
          <stop offset={0} stopColor={C.screen} stopOpacity={0.6} />
          <stop offset={1} stopColor={C.screen} stopOpacity={0} />
        </linearGradient>
      </defs>
      <g transform="rotate(-13 236 1262)">
        <rect x={150} y={1206} width={172} height={112} rx={38} fill="#C79A4B" />
        <rect x={150} y={1206} width={172} height={50} rx={30} fill="#E0B96B" opacity={0.55} />
      </g>
      {/* kaki belakang */}
      <path d="M640,1262 L752,1132 L806,1286" stroke="url(#pantsBack)" strokeWidth={76} {...limb} />
      <path d="M800,1300 C818,1278 872,1276 884,1300 C888,1318 868,1322 846,1322 H812 C800,1322 796,1312 800,1300 Z" fill={rest ? '#CF8F38' : '#E9DCC0'} />
      {/* lengan jauh */}
      {rest ? (
        <path d="M386,1226 L346,1098 L206,1178" stroke="#B6A278" strokeWidth={48} {...limb} />
      ) : (
        <>
          <path d="M388,1222 L438,1130 L318,1066" stroke="#A8946C" strokeWidth={46} {...limb} />
          <circle cx={306} cy={1060} r={23} fill={C.skinShade} />
        </>
      )}
      {/* badan */}
      <path d={`M372,${1252 - breathe} C450,${1238 - breathe} 540,${1244 - breathe} 624,1262`} stroke="url(#hoodie)" strokeWidth={128} {...limb} />
      <path d={`M452,${1270 - breathe} C500,${1262 - breathe} 540,${1268 - breathe} 572,1282`} stroke="#8D7A57" strokeOpacity={0.42} strokeWidth={5} {...limb} />
      <path d="M626,1204 C652,1228 654,1290 634,1320" stroke="#A8946C" strokeWidth={13} {...limb} />
      {/* kaki depan menyilang, telapaknya bergoyang */}
      <path d="M646,1258 L684,1116 L800,1098" stroke="url(#pants)" strokeWidth={78} {...limb} />
      <path d="M792,1062 C800,1078 804,1112 800,1134" stroke="#2C4550" strokeOpacity={0.55} strokeWidth={5} {...limb} />
      <g transform={`rotate(${foot} 812 1096)`}>
        <path d="M812,1094 L852,1040" stroke={sock} strokeWidth={43} {...limb} />
        <path d="M814,1096 L872,1062" stroke={sock} strokeWidth={34} {...limb} />
      </g>
      <LyingHead glow={glow} />
      {cat}
      {rest ? (
        <g>
          <path d={`M412,1238 L442,1146 L${508 + pet * 0.7},${1112 - breathe}`} stroke="url(#sleeve)" strokeWidth={54} {...limb} />
          <path d={`M${520 + pet * 0.7},${1112 - breathe} l${22 + pet * 0.1},4`} stroke={C.skin} strokeWidth={40} {...limb} />
        </g>
      ) : (
      <>
      {/* sorot layar ke wajah */}
      <path d="M268,1050 L400,1036 L338,1190 L240,1176 Z" fill="url(#beam)" opacity={0.75 * glow} />
      {/* lengan dekat + HP */}
      <path d="M408,1230 L474,1134 L384,1068" stroke="url(#sleeve)" strokeWidth={54} {...limb} />
      <path d="M452,1140 C462,1150 474,1156 488,1154" stroke="#8D7A57" strokeOpacity={0.4} strokeWidth={5} {...limb} />
      <circle cx={374} cy={1060} r={26} fill={C.skin} />
      <g transform="rotate(-7 332 1036)">
        <rect x={250} y={1024} width={164} height={19} rx={9} fill="#0A1513" />
        <rect x={250} y={1024} width={164} height={7} rx={3.5} fill="#3B5A54" />
        <rect x={260} y={1040} width={144} height={5} rx={2.5} fill={C.screen} opacity={glow} />
      </g>
      <path d={`M384,1064 L${352 - thumb * 14},${1048 + thumb * 2}`} stroke={C.skin} strokeWidth={17} {...limb} />
      </>
      )}
    </g>
  );
};

export const CatSitting: React.FC<{x: number; y: number; t: number; look?: number}> = ({x, y, t, look = 0}) => {
  const tail = Math.sin(t * 2.4) * 16;
  return (
    <g transform={`translate(${x},${y})`}>
      <path d={`M34,-10 C78,-6 86,${-52 + tail} 62,${-78 + tail}`} stroke="#B9763F" strokeWidth={17} {...limb} />
      <path d="M-40,0 C-46,-60 -26,-104 0,-104 C28,-104 48,-58 42,0 Z" fill="#D69A5B" />
      <path d="M-18,0 C-20,-34 -12,-56 0,-56 C12,-56 20,-34 18,0 Z" fill="#F3E3C7" />
      <g transform={`translate(${look * 6},0)`}>
        <path d="M-34,-128 L-30,-172 L-6,-148 Z M34,-128 L30,-172 L6,-148 Z" fill="#D69A5B" />
        <ellipse cx={0} cy={-122} rx={40} ry={34} fill="#D69A5B" />
        <path d="M-14,-152 L-10,-138 M0,-155 V-140 M14,-152 L10,-138" stroke="#A9652F" strokeWidth={5} {...limb} />
        <circle cx={-14} cy={-122} r={4.6} fill="#23170E" />
        <circle cx={14} cy={-122} r={4.6} fill="#23170E" />
        <path d="M-5,-110 Q0,-106 5,-110" stroke="#23170E" strokeWidth={3} {...limb} />
      </g>
    </g>
  );
};

export const CatSleeping: React.FC<{x: number; y: number; t: number; scale?: number}> = ({x, y, t, scale = 1}) => {
  const b = 1 + Math.sin(t * 2.1) * 0.022;
  return (
    <g transform={`translate(${x},${y}) scale(${scale},${scale * b})`}>
      <ellipse cx={0} cy={-34} rx={82} ry={42} fill="#D69A5B" />
      <path d="M-52,-62 C-46,-50 -46,-40 -52,-28 M-26,-72 C-20,-58 -20,-46 -26,-34 M2,-75 C8,-60 8,-48 2,-36" stroke="#B9763F" strokeWidth={8} {...limb} />
      <path d="M-76,-24 C-70,4 10,6 58,-8" stroke="#B9763F" strokeWidth={18} {...limb} />
      <path d="M38,-64 L40,-98 L62,-78 Z M88,-62 L92,-94 L70,-78 Z" fill="#D69A5B" />
      <ellipse cx={64} cy={-48} rx={36} ry={30} fill="#DDA466" />
      <path d="M46,-46 Q52,-41 58,-46 M70,-46 Q76,-41 82,-46" stroke="#23170E" strokeWidth={3.4} {...limb} />
    </g>
  );
};

/** Daun besar di depan kamera untuk kedalaman. */
export const ForegroundLeaves: React.FC<{t: number; color: string; dark: string; x?: number; y?: number; flip?: boolean}> = ({t, color, dark, x = 0, y = 1920, flip}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -1 : 1},1)`}>
    {[-6, 14, 32, 50, 68].map((a, i) => {
      const sway = Math.sin(t * 0.8 + i * 1.3) * 1.8;
      const len = 330 + rnd(`fg${i}`) * 150;
      return (
        <g key={a} transform={`rotate(${a + sway})`}>
          <path d={`M0,0 C${-62},${-len * 0.35} ${-46},${-len * 0.8} 0,${-len} C${46},${-len * 0.8} ${62},${-len * 0.35} 0,0 Z`} fill={i % 2 ? color : dark} />
          <path d={`M0,-20 V${-len * 0.9}`} stroke="#000" strokeOpacity={0.14} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);

type RoomProps = {
  t: number;
  day: number;
  /** 0 = slate-emerald redup (hook), 1 = krem terang (penutup) */
  tone: number;
  hours: number;
  cloudSpeed?: number;
  /** Isi sofa: tokoh, kucing, dst. */
  children?: React.ReactNode;
  /** Benda di lantai / depan sofa */
  front?: React.ReactNode;
};

/** Ruang keluarga. Dipakai di hook (redup) dan muncul lagi terang benderang di penutup. */
export const Room: React.FC<RoomProps> = ({t, day, tone, hours, cloudSpeed, children, front}) => {
  const c = (dim: string, warm: string) => colorMix(tone, [dim, warm]);
  const lightC = colorMix(day, ['#F7E6B5', '#EAF6EE', '#FF9B55']);
  // arah jatuh cahaya berlawanan dengan matahari
  const slant = mix(240, -250, day);
  const reach = mix(1840, 1890, Math.abs(day - 0.5) * 2);
  const patch = mix(0.2, 0.34, tone) * mix(1, 1.35, Math.abs(day - 0.5) * 2);
  return (
    <g>
      <defs>
        <LinGrad id="wall" stops={[[0, c('#0A1F1C', '#FBF4E4')], [0.62, c('#133A35', '#F4E8D0')], [1, c('#0F2E2A', '#EAD8B6')]]} />
        <LinGrad id="floor" stops={[[0, c('#0E2925', '#D8BC8E')], [1, c('#061311', '#B98F5C')]]} />
        <clipPath id="winClip">
          <path d={archPath(WINDOW.cx, WINDOW.base, WINDOW.w, WINDOW.h)} />
        </clipPath>
        <clipPath id="floorClip">
          <rect x={-300} y={1478} width={1680} height={760} />
        </clipPath>
        <LinGrad id="patch" stops={[[0, lightC, 0.95], [1, lightC, 0]]} />
      </defs>
      <rect x={-300} y={-300} width={1680} height={1800} fill="url(#wall)" />
      <Glow id="wallglow" cx={WINDOW.cx} cy={860} r={760} color={lightC} opacity={mix(0.3, 0.55, tone) * mix(0.75, 1.15, day)} />
      {/* panel dinding halus */}
      <g stroke={c('#1C4B44', '#DEC9A2')} strokeWidth={3} fill="none" opacity={0.5}>
        <path d="M-300,1396 H1380 M-300,1410 H1380" />
      </g>
      <g clipPath="url(#winClip)">
        <Sky id="sky" day={day} t={t} cloudSpeed={cloudSpeed} />
      </g>
      <WindowFrame color={c('#2C6158', '#FFFDF6')} shade={c('#143B35', '#D9C39A')} />
      <Clock cx={176} cy={748} r={66} hours={hours} face={c('#E8DFC9', '#FFFDF6')} ink="#17332C" accent="#C8682F" />
      <HangingPlant x={906} y={720} t={t} leaf={c('#3E8C74', '#4BA07F')} leafDark={c('#235E4E', '#2C7A60')} pot={c('#B08A55', '#D9A860')} />
      <rect x={-300} y={1478} width={1680} height={760} fill="url(#floor)" />
      <rect x={-300} y={1470} width={1680} height={12} fill={c('#1D4C45', '#FFF9EA')} opacity={0.8} />
      <g clipPath="url(#floorClip)">
        <ellipse cx={540} cy={1640} rx={560} ry={104} fill={c('#1B4A43', '#F1E3C6')} />
        <ellipse cx={540} cy={1640} rx={520} ry={90} fill="none" stroke={c('#2F6B60', '#CFAF74')} strokeWidth={5} strokeDasharray="16 12" />
        <path d={`M${330},1470 H${750} L${750 + slant + 90},${reach} H${330 + slant - 90} Z`} fill="url(#patch)" opacity={patch} />
      </g>
      <Sofa back={c('#1F544B', '#2F8570')} seat={c('#286559', '#3A9680')} dark={c('#113832', '#1E6252')} hi={c('#3B7F70', '#5CB39B')} />
      {children}
      {front}
    </g>
  );
};
