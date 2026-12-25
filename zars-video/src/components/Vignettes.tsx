import {Coffee, Heart, Laugh, LucideIcon, Smile} from 'lucide-react';
import React from 'react';
import {C} from '../theme';
import {at, CUES} from '../timeline';
import {clamp, colorMix, hit, mix, pop, ramp, rnd, rush, smooth, soft, TAU} from '../lib/anim';
import {PersonFront} from './Person';
import {Feed, PhoneBack, PhoneFront, PHONE_H, PHONE_W} from './Phone';
import {Birds, Sky} from './Room';
import {archPath, Glow, LinGrad} from './Svg';

/** Bingkai lengkung yang menggantikan layar HP di Babak 5. Semua vignet digambar di dalam kotak ini. */
export const ARCH = {cx: 540, base: 1430, w: 660, h: 880};

const L = ARCH.cx - ARCH.w / 2;
const TOP = ARCH.base - ARCH.h;
const limb = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

const Steam: React.FC<{x: number; y: number; t: number; s?: number; color?: string}> = ({x, y, t, s = 1, color = '#FFFFFF'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={color} strokeWidth={8} {...limb}>
    {[-18, 2, 22].map((dx, i) => {
      const q = (t * 0.55 + i * 0.33) % 1;
      const w = Math.sin(t * 2 + i) * 6;
      return <path key={dx} d={`M${dx},${-q * 60} q${14 + w},-22 0,-44 t0,-44`} opacity={0.5 * Math.sin(q * Math.PI)} />;
    })}
  </g>
);

/* ───────── 1. Taruh HP-nya ───────── */

export const PutDown: React.FC<{t: number}> = ({t}) => {
  const land = CUES.taruhHp;
  const turn = ramp(t, at('aksiHp') - 0.02, land - 0.12, smooth);
  const lift = 1 - ramp(t, land - 0.24, land, rush);
  const c = Math.cos(turn * Math.PI);
  const s = 0.48 * (1 + 0.15 * lift);
  const off = ramp(t, land, land + 0.4);
  const light = ramp(t, land + 0.02, land + 0.8, soft);
  const leave = ramp(t, land + 0.26, land + 0.86, smooth);
  const px = 545;
  const py = 1040 - lift * 30 + hit(t, land, 0.09) * 6;
  const hand = (
    <g transform={`translate(${px + leave * 90},${py + leave * 470}) rotate(-9)`}>
      <path d="M96,560 L52,262" stroke="#CDBB93" strokeWidth={168} {...limb} strokeLinecap="butt" />
      <path d="M96,560 L52,262" stroke="#EBDDBF" strokeWidth={140} {...limb} strokeLinecap="butt" />
      <path d="M-22,268 L126,248" stroke="#FBF3E0" strokeWidth={24} {...limb} />
      <path d="M44,232 L34,150" stroke={C.skin} strokeWidth={132} {...limb} />
      {[[-24, 128, -52, 6], [16, 112, 4, -34], [54, 112, 56, -30], [88, 128, 102, 6]].map(([x0, y0, x1, y1], i) => (
        <g key={i}>
          <path d={`M${x0},${y0} L${x1},${y1}`} stroke="#A66E4A" strokeOpacity={0.5} strokeWidth={41} {...limb} />
          <path d={`M${x0},${y0} L${x1},${y1}`} stroke={i % 2 ? '#CF9469' : C.skin} strokeWidth={35} {...limb} />
          <path d={`M${x1 - 4},${y1 - 4} l0,8`} stroke="#F1CDB2" strokeWidth={17} {...limb} />
        </g>
      ))}
      <path d="M-14,196 L-98,140" stroke="#C0855C" strokeWidth={39} {...limb} />
    </g>
  );
  return (
    <g>
      <defs>
        <LinGrad id="wood" stops={[[0, '#E2BB86'], [1, '#B9854F']]} />
        <LinGrad id="sunpatch" x1={0} y1={0} x2={0.5} y2={1} stops={[[0, '#FFF6D8', 0.95], [1, '#FFE9B0', 0.35]]} />
      </defs>
      <rect x={L - 10} y={TOP - 10} width={ARCH.w + 20} height={ARCH.h + 20} fill="url(#wood)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} stroke="#8F6135" {...limb}>
          <path d={`M${L + i * 150},${TOP} V${ARCH.base}`} strokeOpacity={0.32} strokeWidth={4} />
          <path d={`M${L + 50 + i * 150},${TOP + 80} q18,180 -6,340 t8,380`} strokeOpacity={0.14} strokeWidth={5} />
          <path d={`M${L + 100 + i * 150},${TOP} q-14,220 8,420 t-10,460`} strokeOpacity={0.12} strokeWidth={4} />
        </g>
      ))}
      {/* cahaya jendela jatuh ke meja */}
      <g opacity={mix(0.25, 0.85, light)}>
        <path d="M250,520 L640,520 L930,1440 L470,1440 Z" fill="url(#sunpatch)" />
        <path d="M438,520 L700,1440 M300,700 L690,680 M360,900 L752,878 M420,1100 L816,1076 M482,1304 L880,1282" stroke="#B9854F" strokeOpacity={0.4} strokeWidth={15} />
      </g>
      {/* piring kurma */}
      <g transform="translate(330,1236)">
        <circle cy={12} r={84} fill="#000" opacity={0.14} />
        <circle r={82} fill="#2F8570" /><circle r={62} fill="#24705D" />
        {[[-24, -16, 20], [14, -26, -28], [30, 12, 60], [-6, 18, -10], [-34, 22, 70]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x},${y}) rotate(${r})`}><ellipse rx={23} ry={13} fill={i % 2 ? '#7A4626' : '#5F331A'} /><path d="M-12,-4 q10,-5 20,0" stroke="#C98A5A" strokeWidth={3} {...limb} /></g>
        ))}
      </g>
      {/* teh hangat */}
      <g transform="translate(716,806)">
        <circle cy={12} r={82} fill="#000" opacity={0.14} />
        <circle r={80} fill="#F2E6CD" /><circle r={64} fill="none" stroke="#D9B35F" strokeWidth={4} />
        <circle r={54} fill="#FFFDF6" /><circle r={44} fill="#A9571F" /><circle r={44} fill="none" stroke="#7C3A12" strokeOpacity={0.4} strokeWidth={5} />
        <path d="M-26,-18 A32 32 0 0 1 8,-31" stroke="#F0B679" strokeWidth={6} {...limb} />
      </g>
      <Steam x={716} y={792} t={t} s={1.2} />
      {/* bayangan HP: makin rapat saat mendekat ke meja */}
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i} x={-PHONE_W / 2} y={-PHONE_H / 2} width={PHONE_W} height={PHONE_H} rx={80} fill="#3B2410" opacity={mix(0.17, 0.07, lift)}
          transform={`translate(${px + 12 + lift * 34},${1040 + 14 + lift * 62}) rotate(-9) scale(${s * Math.max(0.12, Math.abs(c)) * (1 + i * 0.035 * (1 + lift))},${s * (1 + i * 0.018 * (1 + lift))})`}
        />
      ))}
      <Glow id="lastglow" cx={px} cy={1040} r={mix(420, 330, off)} color={C.screen} opacity={(1 - off) * 0.8} />
      {c > 0 ? hand : null}
      <g transform={`translate(${px},${py}) rotate(-9) scale(${s * Math.max(0.02, Math.abs(c))},${s})`}>
        {c > 0 ? (
          <PhoneFront id="put"><Feed scroll={40 + t * 1.6} blur={5} /></PhoneFront>
        ) : (
          <PhoneBack w={PHONE_W} h={PHONE_H} id="putb" />
        )}
      </g>
      {c <= 0 ? hand : null}
      {[0, 0.1].map((d) => {
        const q = clamp((t - land - d) / 0.7);
        return q > 0 && q < 1 ? <ellipse key={d} cx={px} cy={1040} rx={150 + soft(q) * 250} ry={270 + soft(q) * 220} fill="none" stroke="#FFF9E6" strokeWidth={9 * (1 - q)} opacity={0.7 * (1 - q)} transform={`rotate(-9 ${px} 1040)`} /> : null;
      })}
    </g>
  );
};

/* ───────── 2. Hirup nafas dalam ───────── */

export const Breathe: React.FC<{t: number}> = ({t}) => {
  const [a, b] = CUES.tarikNafas;
  const inhale = ramp(t, a - 0.06, b + 0.05, (x) => 0.5 - 0.5 * Math.cos(Math.PI * x));
  const exhale = ramp(t, b + 0.12, b + 0.75, smooth);
  const p = inhale - exhale * 0.3;
  const rad = mix(104, 316, p);
  const cx = ARCH.cx;
  const cy = 1012;
  return (
    <g>
      <defs>
        <LinGrad id="air" stops={[[0, '#CFE9DC'], [0.55, '#EAF4E4'], [1, '#FBF0D6']]} />
        <LinGrad id="petal" x1={0} y1={0} x2={0} y2={1} stops={[[0, '#2E9C7C'], [1, '#A7DDC2']]} />
        <LinGrad id="petal2" x1={0} y1={0} x2={0} y2={1} stops={[[0, '#E0B55C'], [1, '#FBE9BE']]} />
      </defs>
      <rect x={L - 10} y={TOP - 10} width={ARCH.w + 20} height={ARCH.h + 20} fill="url(#air)" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={cx} cy={cy} r={rad * (1.12 + i * 0.2) + 18} fill="none" stroke="#5FB597" strokeOpacity={0.3 - i * 0.065} strokeWidth={5} />
      ))}
      <Glow id="breathglow" cx={cx} cy={cy} r={rad * 1.7} color="#FFF8DF" opacity={0.95} />
      {/* udara yang terhirup ke pusat */}
      {new Array(64).fill(0).map((_, i) => {
        const q = (((t - a) * rnd(`as${i}`, 0.75, 1.15) + rnd(`ap${i}`)) % 1 + 1) % 1;
        const ang = rnd(`aa${i}`) * TAU + q * 1.5;
        const d = mix(520, rad * 0.28, q * q * 0.5 + q * 0.5);
        const o = Math.sin(q * Math.PI) * (1 - exhale) * ramp(t, a - 0.2, a + 0.1);
        return <circle key={i} cx={cx + Math.cos(ang) * d} cy={cy + Math.sin(ang) * d} r={mix(7, 2.4, q) * rnd(`az${i}`, 0.6, 1.2)} fill={i % 4 ? '#2E9C7C' : '#D9A441'} opacity={o * 0.85} />;
      })}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const base = (i / 6) * TAU + 0.3;
        const pts = new Array(16).fill(0).map((_, k) => {
          const q = k / 15;
          const d = mix(500, rad * 0.6, q);
          const an = base + q * 1.35;
          return `${(cx + Math.cos(an) * d).toFixed(1)},${(cy + Math.sin(an) * d).toFixed(1)}`;
        });
        const run = ramp(t, a - 0.05 + i * 0.07, b + 0.05, (x) => x);
        return <path key={i} d={`M${pts.join('L')}`} stroke="#fff" strokeWidth={7} {...limb} pathLength={1} strokeDasharray="0.34 2" strokeDashoffset={0.34 - run * 1.34} opacity={0.8 * (1 - exhale)} />;
      })}
      <g transform={`translate(${cx},${cy}) rotate(${p * 46})`}>
        {new Array(8).fill(0).map((_, i) => (
          <ellipse key={i} cy={-rad * 0.52} rx={rad * 0.35} ry={rad * 0.52} fill="url(#petal)" opacity={0.42} transform={`rotate(${i * 45})`} />
        ))}
      </g>
      <g transform={`translate(${cx},${cy}) rotate(${22.5 - p * 30})`}>
        {new Array(8).fill(0).map((_, i) => (
          <ellipse key={i} cy={-rad * 0.34} rx={rad * 0.22} ry={rad * 0.34} fill="url(#petal2)" opacity={0.6} transform={`rotate(${i * 45})`} />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={rad * 0.17} fill="#FFFDF4" />
    </g>
  );
};

/* ───────── 3. Ngobrol sama orang rumah ───────── */

const Skin: React.FC<{id: string; a?: string; b?: string}> = ({id, a = '#B57A53', b = '#D9A883'}) => <LinGrad id={id} stops={[[0, a], [1, b]]} />;

const Ibu: React.FC = () => (
  <g>
    <defs>
      <LinGrad id="hijab" stops={[[0, '#49AD8F'], [1, '#1B6A55']]} /><Skin id="ibu-s" />
    </defs>
    <path d="M-206,520 C-204,250 -164,120 -70,84 H70 C164,120 204,250 206,520 Z" fill="#7A4B66" />
    <path d="M0,-296 C-84,-296 -124,-230 -120,-150 C-118,-66 -158,16 -186,150 C-96,222 96,222 186,150 C158,16 118,-66 120,-150 C124,-230 84,-296 0,-296 Z" fill="url(#hijab)" />
    <ellipse cy={-148} rx={82} ry={97} fill="#14574A" />
    <ellipse cy={-143} rx={74} ry={88} fill="url(#ibu-s)" />
    <path d="M-104,-60 C-60,6 60,6 104,-60 M-138,30 C-70,96 70,96 138,30" stroke="#0F5444" strokeOpacity={0.4} strokeWidth={7} {...limb} />
  </g>
);

const Ayah: React.FC = () => (
  <g>
    <defs><Skin id="ayah-s" a="#A66E4A" b="#C98E65" /></defs>
    <path d="M-216,520 C-214,240 -170,112 -84,72 H84 C170,112 214,240 216,520 Z" fill="#E9DDC3" />
    <path d="M-52,60 L0,150 L52,60" fill="none" stroke="#C8B58C" strokeWidth={14} strokeLinejoin="round" />
    <path d="M0,150 V430" stroke="#C8B58C" strokeWidth={6} />
    <rect x={-40} y={-60} width={80} height={140} rx={34} fill="#A66E4A" />
    <circle cx={-90} cy={-136} r={20} fill="#B57A53" /><circle cx={90} cy={-136} r={20} fill="#B57A53" />
    <ellipse cy={-142} rx={90} ry={108} fill="url(#ayah-s)" />
    <path d="M-90,-150 C-88,-58 -44,-32 0,-32 C44,-32 88,-58 90,-150 C76,-96 44,-78 0,-78 C-44,-78 -76,-96 -90,-150 Z" fill="#2B2019" opacity={0.9} />
    <path d="M-94,-190 C-98,-256 -90,-292 -74,-298 H74 C90,-292 98,-256 94,-190 C44,-208 -44,-208 -94,-190 Z" fill="#17332C" />
    <path d="M-92,-206 C-44,-222 44,-222 92,-206" stroke="#D9B35F" strokeWidth={6} {...limb} />
  </g>
);

const Adik: React.FC = () => (
  <g>
    <defs><Skin id="adik-s" a="#C98E65" b="#E3B48E" /></defs>
    <path d="M-170,520 C-168,230 -130,120 -62,84 H62 C130,120 168,230 170,520 Z" fill="#E08E57" />
    <path d="M-150,250 H150 M-160,330 H160" stroke="#FFF1D6" strokeWidth={18} opacity={0.7} />
    <rect x={-32} y={-30} width={64} height={130} rx={30} fill="#C08259" />
    <circle cx={-84} cy={-96} r={19} fill="#C98E65" /><circle cx={84} cy={-96} r={19} fill="#C98E65" />
    <ellipse cy={-104} rx={84} ry={94} fill="url(#adik-s)" />
    <path d="M-90,-110 C-100,-206 -50,-226 0,-222 C54,-226 100,-206 90,-110 C78,-150 40,-164 -8,-156 C-44,-150 -74,-140 -90,-110 Z" fill="#2B2019" />
    <path d="M-6,-220 q8,-34 34,-30" stroke="#2B2019" strokeWidth={12} {...limb} />
  </g>
);

const Bubble: React.FC<{x: number; y: number; t: number; start: number; icon: LucideIcon; color: string; flip?: boolean; s?: number}> = ({x, y, t, start, icon: Icon, color, flip, s = 1}) => {
  const p = pop(t, start - 0.06, {damping: 10, stiffness: 200});
  if (p <= 0) return null;
  const f = Math.sin(t * 2.6 + x) * 5;
  return (
    <g transform={`translate(${x},${y + f}) scale(${p * s})`}>
      <g transform={flip ? 'scale(-1,1)' : undefined}>
        <path d="M-58,-46 H58 A30 30 0 0 1 88,-16 V20 A30 30 0 0 1 58,50 H-14 L-46,86 L-42,50 H-58 A30 30 0 0 1 -88,20 V-16 A30 30 0 0 1 -58,-46 Z" fill="#7A4F22" opacity={0.14} transform="translate(0,8)" />
        <path d="M-58,-46 H58 A30 30 0 0 1 88,-16 V20 A30 30 0 0 1 58,50 H-14 L-46,86 L-42,50 H-58 A30 30 0 0 1 -88,20 V-16 A30 30 0 0 1 -58,-46 Z" fill="#FFFDF6" />
      </g>
      <Icon x={-29} y={-27} width={58} height={58} color={color} strokeWidth={2.3} />
    </g>
  );
};

export const Chat: React.FC<{t: number}> = ({t}) => {
  const w = [0, 1, 2, 3].map((i) => at('aksiNgobrol', i));
  const nod = (i: number) => Math.sin(t * 5.4 + i * 1.7) * 2.6 + hit(t, w[i], 0.2) * (i % 2 ? 5 : -5);
  return (
    <g>
      <defs>
        <LinGrad id="homewall" stops={[[0, '#F7E3BC'], [1, '#E9C894']]} />
        <LinGrad id="lowtable" stops={[[0, '#A96F3E'], [1, '#7A4A25']]} />
      </defs>
      <rect x={L - 10} y={TOP - 10} width={ARCH.w + 20} height={ARCH.h + 20} fill="url(#homewall)" />
      {/* lampu gantung hangat */}
      <Glow id="lampglow" cx={540} cy={760} r={470} color="#FFF3C8" opacity={0.95} />
      <path d="M540,540 V668" stroke="#7A4A25" strokeWidth={6} />
      <path d="M480,732 C484,690 512,668 540,668 C568,668 596,690 600,732 Z" fill="#1F7D64" />
      <path d="M480,732 H600" stroke="#D9B35F" strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={540} cy={738} rx={34} ry={13} fill="#FFFBE6" />
      {/* bingkai kecil & tanaman */}
      <g opacity={0.8}>
        <rect x={272} y={806} width={74} height={92} rx={8} fill="#FFF8E6" stroke="#C99A5B" strokeWidth={7} /><path d={archPath(309, 882, 34, 52)} fill="#8DBFA8" />
        <rect x={752} y={822} width={60} height={60} rx={8} fill="#FFF8E6" stroke="#C99A5B" strokeWidth={7} /><circle cx={782} cy={852} r={13} fill="#E0B96B" />
      </g>
      <g transform={`translate(306,1262) rotate(${nod(0)}) scale(.7)`}><Ayah /></g>
      <g transform={`translate(466,1268) rotate(${-nod(1)}) scale(.7)`}><Ibu /></g>
      <g transform={`translate(628,1266) rotate(${nod(2)}) scale(.7)`}><PersonFront arms={0} id="home" /></g>
      <g transform={`translate(780,1300) rotate(${-nod(3)}) scale(.6)`}><Adik /></g>
      {/* meja, teko, dan camilan */}
      <path d="M190,1330 C360,1296 720,1296 890,1330 V1450 H190 Z" fill="url(#lowtable)" />
      <path d="M190,1330 C360,1296 720,1296 890,1330" stroke="#D59F67" strokeWidth={9} {...limb} />
      <g transform="translate(540,1318)">
        <path d="M-44,20 C-60,-30 -36,-62 0,-62 C36,-62 60,-30 44,20 Z" fill="#FFFDF6" /><path d="M42,-14 C70,-20 70,-48 88,-50" stroke="#FFFDF6" strokeWidth={13} {...limb} />
        <path d="M-46,-34 C-84,-44 -84,8 -48,4" stroke="#FFFDF6" strokeWidth={10} {...limb} /><path d="M-22,-62 H22" stroke="#1F7D64" strokeWidth={9} {...limb} /><circle cy={-74} r={8} fill="#1F7D64" />
        <path d="M-50,-12 H50" stroke="#1F7D64" strokeWidth={5} opacity={0.7} />
      </g>
      {[372, 694].map((x, i) => (
        <g key={x} transform={`translate(${x},1328)`}><path d="M-25,-30 H25 L19,16 H-19 Z" fill="#FFFDF6" /><path d="M-22,-24 H22 L20,-8 H-20 Z" fill="#B5652B" /><Steam x={0} y={-36} t={t + i} s={0.6} color="#FFFDF6" /></g>
      ))}
      <g transform="translate(454,1352)"><ellipse rx={54} ry={14} fill="#2F8570" />{[-24, 0, 24].map((x, i) => <ellipse key={x} cx={x} cy={-9} rx={19} ry={9} fill={i % 2 ? '#E3A24A' : '#C98233'} transform={`rotate(${x} ${x} -9)`} />)}</g>
      <Bubble x={324} y={984} t={t} start={w[0]} icon={Coffee} color="#A96F3E" s={0.9} />
      <Bubble x={470} y={912} t={t} start={w[1]} icon={Heart} color="#D06A5A" />
      <Bubble x={640} y={938} t={t} start={w[2]} icon={Smile} color="#1F7D64" flip s={0.95} />
      <Bubble x={772} y={1052} t={t} start={w[3]} icon={Laugh} color="#D9973B" flip s={0.82} />
    </g>
  );
};

/* ───────── 4. Duduk tenang & mengucap syukur ───────── */

export const MorningSky: React.FC<{t: number; dua: number}> = ({t, dua}) => (
  <g>
    <Sky id="gratsky" day={mix(0.06, 0.16, dua)} t={t} cloudSpeed={9} box={ARCH} sunScale={1.7} />
    <Birds t={t} x={mix(330, 800, (t - 63.8) / 3.4)} y={mix(1040, 900, (t - 63.8) / 3.4)} color="#4F9C8B" s={0.8} />
    <Glow id="gratglow" cx={ARCH.cx} cy={1130} r={mix(420, 700, dua)} color="#FFF2C4" opacity={mix(0.5, 0.95, dua)} />
  </g>
);

/** Tokoh dari belakang, bersila menghadap jendela. `dua` 0 = tangan di pangkuan, 1 = menengadah. */
export const SittingBack: React.FC<{t: number; dua: number}> = ({t, dua}) => {
  const b = Math.sin(t * 1.9) * 3;
  const arm = (s: 1 | -1) => (
    <g>
      <path d={`M${s * 104},${-196 - b} L${s * mix(152, 158, dua)},${mix(-66, -78, dua)} L${s * mix(128, 176, dua)},${mix(22, -204, dua)}`} stroke="url(#backcloth)" strokeWidth={62} {...limb} />
      <g transform={`translate(${s * mix(122, 176, dua)},${mix(40, -236, dua)}) rotate(${s * mix(0, -9, dua)}) scale(1.22)`} opacity={ramp(dua, 0.12, 0.4)}>
        <path d={`M${-s * 2},18 V-26`} stroke={C.skin} strokeWidth={36} {...limb} />
        {[-11, 0, 11].map((x) => <path key={x} d={`M${x},-20 V-46`} stroke={x ? C.skin : '#D59C72'} strokeWidth={12} {...limb} />)}
      </g>
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id="backcloth" gradientUnits="userSpaceOnUse" x1={0} y1={-440} x2={0} y2={60}>
          <stop offset={0} stopColor="#FBF1DC" /><stop offset={0.5} stopColor="#E6D6B4" /><stop offset={1} stopColor="#A8946C" />
        </linearGradient>
        <LinGrad id="sitpants" stops={[[0, '#4C6B79'], [1, '#2C4550']]} />
      </defs>
      <path d="M-262,42 C-268,-22 -196,-52 -110,-50 H110 C196,-52 268,-22 262,42 C250,82 -250,82 -262,42 Z" fill="url(#sitpants)" />
      <path d="M-226,50 C-130,18 -40,62 0,62 C40,62 130,18 226,50" stroke="#22363F" strokeOpacity={0.45} strokeWidth={8} {...limb} />
      <path d={`M-140,30 C-156,-60 -160,-150 -128,${-206 - b} C-100,${-236 - b} -60,${-240 - b} 0,${-240 - b} C60,${-240 - b} 100,${-236 - b} 128,${-206 - b} C160,-150 156,-60 140,30 C90,52 -90,52 -140,30 Z`} fill="url(#backcloth)" />
      {arm(-1)}
      {arm(1)}
      <g transform={`translate(0,${-b}) rotate(${mix(0, -1.5, dua)})`}>
        <path d="M0,-452 C-76,-452 -112,-388 -108,-316 C-106,-262 -98,-232 -78,-208 C-40,-184 40,-184 78,-208 C98,-232 106,-262 108,-316 C112,-388 76,-452 0,-452 Z" fill="url(#backcloth)" />
        <path d="M-78,-212 C-40,-176 40,-176 78,-212 C58,-150 30,-128 0,-122 C-30,-128 -58,-150 -78,-212 Z" fill="#CDBB93" />
        <path d="M0,-446 C-14,-380 -14,-290 0,-214" stroke="#A8946C" strokeOpacity={0.45} strokeWidth={6} {...limb} />
        {/* tepi yang tersinari jendela */}
        <path d="M-92,-398 C-72,-440 -38,-452 0,-452 C38,-452 72,-440 92,-398" stroke="#FFFDF0" strokeWidth={8} opacity={mix(0.5, 1, dua)} {...limb} />
      </g>
    </g>
  );
};

/** Bingkai lengkung: bayangan lembut, kusen krem, garis emas tipis. */
export const ArchFrame: React.FC<{d: string; opacity?: number; glow?: number}> = ({d, opacity = 1, glow = 0}) => (
  <g opacity={opacity} fill="none">
    {[74, 58, 44].map((w, i) => <path key={w} d={d} stroke={colorMix(glow, ['#B08A4B', '#FFE7A8'])} strokeOpacity={0.08 + i * 0.03} strokeWidth={w} transform="translate(0,12)" />)}
    <path d={d} stroke="#D8BF8D" strokeWidth={36} />
    <path d={d} stroke="#FFFDF6" strokeWidth={26} />
    <path d={d} stroke="#C9973F" strokeWidth={5} />
  </g>
);
