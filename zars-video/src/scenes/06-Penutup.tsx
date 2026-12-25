import {Heart, MessageCircle, Send, Smile} from 'lucide-react';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Dust, LeafShadow} from '../components/Atmosphere';
import {Kinetic} from '../components/Kinetic';
import {HoodFront} from '../components/Person';
import {ClutterChip, Feed, PhoneFront} from '../components/Phone';
import {Birds, CatSleeping, ForegroundLeaves, LyingPerson, Room, WINDOW} from '../components/Room';
import {archPath, Glow, Stage} from '../components/Svg';
import {ARCH} from '../components/Vignettes';
import {C, FONT} from '../theme';
import {at, CUES, endOf, SCENES, TEXT_TOP, VOICE} from '../timeline';
import {clamp, colorMix, hit, mix, pop, ramp, rnd, rush, smooth, soft} from '../lib/anim';
import {camera, lerpPt} from '../lib/camera';
import {useT} from '../lib/time';

const X = 130;
const W = 820;
const CARD_H = 312;
const SLOT = {a: 372, b: 768, komentar: 1150};

const limb = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

/** Meja kecil di depan sofa: teh hangat, buku, dan HP yang ditelungkupkan. */
const SideTable: React.FC<{t: number}> = ({t}) => (
  <g transform="translate(738,1560)">
    <ellipse cx={0} cy={132} rx={176} ry={18} fill="#6B4A1E" opacity={0.2} />
    <path d="M-120,10 L-138,128 M120,10 L138,128" stroke="#8A5A30" strokeWidth={15} {...limb} />
    <rect x={-168} y={-8} width={336} height={24} rx={12} fill="#B37A45" /><rect x={-168} y={-8} width={336} height={9} rx={4.5} fill="#DDA974" />
    <rect x={-142} y={-24} width={136} height={16} rx={7} fill="#0A1513" /><rect x={-142} y={-24} width={136} height={6} rx={3} fill="#4D7A70" /><rect x={-134} y={-30} width={34} height={8} rx={4} fill="#16302B" />
    <rect x={22} y={-32} width={104} height={13} rx={4} fill="#D9836B" /><rect x={30} y={-20} width={104} height={12} rx={4} fill="#1F7D64" />
    <path d="M52,-86 H104 L98,-34 H58 Z" fill="#FFFDF6" /><path d="M55,-78 H101 L98,-56 H58 Z" fill="#B5652B" /><path d="M103,-76 q24,4 0,28" stroke="#FFFDF6" strokeWidth={7} {...limb} />
    {[-10, 10].map((dx, i) => {
      const q = (t * 0.5 + i * 0.5) % 1;
      return <path key={dx} d={`M${78 + dx},${-94 - q * 40} q10,-16 0,-32 t0,-32`} stroke="#fff" strokeWidth={6} opacity={0.75 * Math.sin(q * Math.PI)} {...limb} />;
    })}
  </g>
);

/** Kartu pilihan polling. Isinya digambar relatif terhadap sudut kiri atas kartu. */
const Card: React.FC<{y: number; p: number; side: 1 | -1; on: number; out: number; bg: string; ring: string; children: React.ReactNode}> = ({y, p, side, on, out, bg, ring, children}) =>
  p <= 0 ? null : (
    <div
      style={{
        position: 'absolute', left: X, top: y, width: W, height: CARD_H, borderRadius: 58, overflow: 'hidden', background: bg,
        opacity: clamp(p * 2.2) * (1 - out),
        transform: `translateX(${(1 - p) * 620 * side}px) translateY(${out * 60}px) rotate(${(1 - p) * 7 * side}deg) scale(${(1 + 0.022 * on) * (1 - out * 0.06)})`,
        boxShadow: `0 0 0 ${mix(0, 9, on)}px ${ring}, 0 ${mix(18, 30, on)}px ${mix(40, 66, on)}px rgba(70,45,10,${mix(0.2, 0.32, on)})`,
      }}
    >
      {children}
    </div>
  );

const Istirahat: React.FC<{t: number; on: number}> = ({t, on}) => {
  const box = {cx: 632, base: 268, w: 230, h: 236};
  return (
    <svg width={W} height={CARD_H} style={{position: 'absolute', inset: 0}}>
      <defs><clipPath id="miniwin"><path d={archPath(box.cx, box.base, box.w, box.h)} /></clipPath></defs>
      <Glow id="cardA" cx={632} cy={170} r={300} color="#FFE9A8" opacity={0.45 + 0.2 * on} />
      <g clipPath="url(#miniwin)">
        <rect x={500} y={20} width={270} height={260} fill="#A9DBD6" /><circle cx={682} cy={112} r={26} fill="#FFF6D0" /><circle cx={682} cy={112} r={48} fill="#FFF6D0" opacity={0.35} />
        <path d="M500,236 C560,190 620,232 690,206 C730,192 760,210 780,204 V280 H500 Z" fill="#4C9C88" />
      </g>
      <path d={archPath(box.cx, box.base, box.w, box.h)} fill="none" stroke="#FFFDF6" strokeWidth={12} />
      <ellipse cx={626} cy={280} rx={166} ry={28} fill="#E0B354" /><ellipse cx={626} cy={273} rx={160} ry={22} fill="#F1CE7C" />
      <CatSleeping x={618} y={272} t={t} scale={1.12} />
      {[0, 1, 2].map((i) => {
        const q = (t * 0.42 + i / 3) % 1;
        return <path key={i} d="M-9,-9 H9 L-9,9 H9" transform={`translate(${640 + q * 40 + Math.sin(q * 6) * 7},${176 - q * 96}) scale(${0.8 + q})`} stroke="#0F5A48" strokeWidth={5} opacity={Math.sin(q * Math.PI)} {...limb} />;
      })}
    </svg>
  );
};

const Kejebak: React.FC<{t: number; on: number}> = ({t, on}) => {
  const bang = Math.abs(Math.sin(t * 8)) * on;
  return (
    <svg width={W} height={CARD_H} style={{position: 'absolute', inset: 0}}>
      <Glow id="cardB" cx={644} cy={160} r={340} color={C.screen} opacity={0.4 + 0.25 * on} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = t * 0.8 + (i / 5) * Math.PI * 2;
        return <g key={i} transform={`translate(${644 + Math.cos(a) * 148},${150 + Math.sin(a) * 108}) rotate(${Math.sin(t * 2 + i) * 12})`} opacity={0.95}><ClutterChip i={i + 1} s={48} /></g>;
      })}
      <g transform={`translate(644,176) rotate(${5 + Math.sin(t * 22) * 1.3 * on}) scale(.34)`}>
        <PhoneFront id="trap">
          <Feed scroll={60 + (t - 71) * 2.6} blur={7} />
          <rect width={486} height={1026} fill="#06201B" opacity={0.36} />
          <g transform={`translate(243,${700 + bang * 8}) scale(1.24)`}>
            <path d="M-190,420 C-186,180 -150,84 -84,34 H84 C150,84 186,180 190,420 Z" fill="#CDBB93" />
            <HoodFront id="trapped" />
          </g>
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${243 + s * 158},${560 - bang * 16}) rotate(${s * 9}) scale(1.75)`}>
              <path d="M0,34 V0" stroke={C.skin} strokeWidth={46} {...limb} />
              {[-19, -6, 7, 20].map((x, i) => <path key={x} d={`M${x},-8 V${[-44, -56, -54, -42][i]}`} stroke={C.skin} strokeWidth={12.5} {...limb} />)}
              <path d={`M${-s * 20},20 L${-s * 40},0`} stroke={C.skin} strokeWidth={14} {...limb} />
            </g>
          ))}
        </PhoneFront>
      </g>
    </svg>
  );
};

/** Kolom komentar: kalimat CTA terketik mengikuti suara. */
const CommentBar: React.FC<{t: number; out: number}> = ({t, out}) => {
  const p = pop(t, CUES.komentar - 0.24, {damping: 13, stiffness: 170});
  if (p <= 0) return null;
  const sent = endOf('tutupKomentar') - 0.08;
  const press = hit(t, sent, 0.14);
  const typed = t > endOf('tutupKomentar');
  return (
    <div style={{position: 'absolute', inset: 0, opacity: clamp(p * 1.6) * (1 - out), transform: `translateY(${(1 - p) * 300 + out * 80}px)`}}>
      <div style={{position: 'absolute', left: X, top: SLOT.komentar, width: W, height: 140, borderRadius: 70, background: '#FFFFFF', boxShadow: `0 0 0 7px ${colorMix(0.5 + 0.5 * Math.sin(t * 7), ['#E2BD68', '#F4DDA0'])}, 0 24px 56px rgba(90,58,12,.26)`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="ava"><circle cx={202} cy={SLOT.komentar + 70} r={47} /></clipPath></defs>
        <circle cx={202} cy={SLOT.komentar + 70} r={47} fill="#BFE0D0" />
        <g clipPath="url(#ava)"><g transform={`translate(202,${SLOT.komentar + 112}) scale(.3)`}><path d="M-190,200 C-186,120 -150,64 -84,24 H84 C150,64 186,120 190,200 Z" fill="#CDBB93" /><HoodFront id="ava-h" /></g></g>
        <g transform={`translate(878,${SLOT.komentar + 70}) scale(${1 - press * 0.16})`}>
          <circle r={50} fill="#1F7D64" /><circle r={50} fill="#D9A441" opacity={ramp(t, sent - 0.05, sent + 0.1)} />
          <Send x={-26} y={-22} width={48} height={48} color="#FFFDF6" strokeWidth={2.4} />
        </g>
        {/* komentar yang mulai berdatangan */}
        {[Heart, MessageCircle, Smile, Heart, MessageCircle, Smile, Heart].map((Icon, i) => {
          const q = clamp((t - sent - i * 0.07) / 1.15);
          if (q <= 0 || q >= 1) return null;
          const s = 58 + (i % 3) * 14;
          return (
            <g key={i} transform={`translate(${878 - 40 - soft(q) * rnd(`cx${i}`, 0, 640)},${SLOT.komentar + 60 + Math.sin(q * 3 + i) * 20 + soft(q) * rnd(`cy${i}`, 110, 330)}) scale(${Math.sin(Math.min(1, q * 3) * Math.PI * 0.5)}) rotate(${rnd(`cr${i}`, -22, 22)})`} opacity={1 - ramp(q, 0.7, 1)}>
              <Icon x={-s / 2} y={-s / 2} width={s} height={s} color={['#D06A5A', '#1F7D64', '#D9973B'][i % 3]} fill={i % 3 === 0 ? '#D06A5A' : 'none'} strokeWidth={2.4} />
            </g>
          );
        })}
      </svg>
      <Kinetic id="tutupKomentar" x={272} width={540} align="flex-start" y={SLOT.komentar + 34} size={62} weight={800} lines={[[0, 1, 2]]} color={C.ink} accent="#0F6A53" enter="blur" lead={0.04} />
      {!typed && t < CUES.komentar - 0.04 ? <div style={{position: 'absolute', left: 276, top: SLOT.komentar + 38, width: 5, height: 64, borderRadius: 3, background: '#1F7D64', opacity: Math.sin(t * 16) > -0.2 ? 1 : 0}} /> : null}
    </div>
  );
};

/** "Ngomong-ngomong," sebagai balon obrolan yang lalu mengerut menjadi kartu pilihan pertama. */
const ChatBubble: React.FC<{t: number}> = ({t}) => {
  const p = pop(t, at('tutupNgomong') - 0.1, {damping: 16, stiffness: 190});
  const gone = ramp(t, at('tutupTimA') - 0.16, at('tutupTimA') + 0.12, rush);
  if (p <= 0 || gone >= 1) return null;
  const top = 600;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: clamp(p * 2) * (1 - gone), transform: `translateY(${gone * 60 + Math.sin(t * 2.6) * 5}px) scale(${p * (1 - gone * 0.16)}) rotate(${(1 - p) * -8}deg)`, transformOrigin: '300px 860px'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={BUBBLE} transform={`translate(${X},${top + 14})`} fill="#7A4F22" opacity={0.16} />
        <path d={BUBBLE} transform={`translate(${X},${top})`} fill="#1F7D64" />
        {[0, 1, 2].map((i) => <circle key={i} cx={X + 112 + i * 52} cy={top + 188 - Math.max(0, Math.sin(t * 9 - i * 0.8)) * 16} r={14} fill="#FFFDF6" opacity={0.85} />)}
      </svg>
      <Kinetic id="tutupNgomong" y={top + 42} size={73} weight={800} lines={[[0]]} color="#FFFDF6" accent="#FFE6A6" enter="blur" />
    </div>
  );
};

const BUBBLE = 'M64,0 H756 A64,64 0 0 1 820,64 V182 A64,64 0 0 1 756,246 H214 C190,300 150,322 96,328 C122,304 132,276 130,246 H64 A64,64 0 0 1 0,182 V64 A64,64 0 0 1 64,0 Z';

export const Penutup: React.FC = () => {
  const t = useT();
  const start = SCENES.penutup.from;
  const enter = ramp(t, start, start + 0.34);
  // match cut: jendela ruangan dimulai persis seukuran bingkai lengkung Babak 5, lalu kamera mundur
  const back = ramp(t, start, start + 1.7, smooth);
  const push = ramp(t, CUES.polling, SCENES.penutup.to, smooth);
  const zoom = mix(ARCH.w / WINDOW.w, 1, back) + 0.05 * push;
  const sill = {x: WINDOW.cx, y: WINDOW.base};
  const cam = camera(sill, lerpPt({x: ARCH.cx, y: ARCH.base}, {x: 540, y: WINDOW.base + 62}, back), zoom);
  const veil = ramp(t, CUES.polling - 0.12, CUES.polling + 0.5, smooth);
  const out = ramp(t, VOICE.seconds + 0.1, VOICE.seconds + 0.5, rush);

  const pa = pop(t, CUES.pilihanA - 0.1, {damping: 14, stiffness: 140});
  const pb = pop(t, CUES.pilihanB - 0.12, {damping: 14, stiffness: 140});
  const up = ramp(t, at('tutupTimB') - 0.16, at('tutupTimB') + 0.3, smooth);
  const ya = mix(640, SLOT.a, up);
  const wobble = t > endOf('tutupTimB') && t < CUES.komentar ? 0.5 + 0.5 * Math.sin((t - endOf('tutupTimB')) * 24) : 0;
  const onA = Math.max(ramp(t, CUES.pilihanA, CUES.pilihanA + 0.25) - ramp(t, at('tutupTimB') - 0.05, at('tutupTimB') + 0.2), wobble);
  const onB = Math.max(ramp(t, CUES.pilihanB, CUES.pilihanB + 0.25) - ramp(t, endOf('tutupTimB'), endOf('tutupTimB') + 0.15), wobble ? 1 - wobble : 0);
  const atau = pop(t, at('tutupTimB') - 0.05, {damping: 11, stiffness: 210});

  return (
    <AbsoluteFill style={{opacity: enter}}>
      {veil < 1 || out < 1 ? (
        <AbsoluteFill style={{filter: veil > 0.02 ? `blur(${(veil * 13).toFixed(1)}px)` : undefined}}>
          <Stage style={cam}>
            <Room t={t} day={0.26} tone={1} hours={9.05} cloudSpeed={9} front={<SideTable t={t} />}>
              <Birds t={t} x={mix(330, 760, (t - start) / 4)} y={mix(800, 690, (t - start) / 4)} color="#3E8A7B" s={0.7} />
              <LyingPerson t={t} rest cat={<CatSleeping x={540} y={1194 - Math.sin(t * 1.9) * 3} t={t} />} />
            </Room>
          </Stage>
          <Stage style={{opacity: back, transform: `translateY(${(1 - back) * 160}px)`}}>
            <ForegroundLeaves t={t} color="#2F8F73" dark="#1F7D64" x={-60} y={2030} />
            <ForegroundLeaves t={t + 3} color="#2F8F73" dark="#1F7D64" x={1160} y={2050} flip />
          </Stage>
        </AbsoluteFill>
      ) : null}
      <Dust t={t} color="#E2B65A" opacity={0.6} count={36} vy={-18} size={4.6} seed="pd" />
      {/* tirai cahaya di belakang judul, lalu menyelimuti ruangan saat polling */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,250,236,.92) 0%, rgba(255,250,236,.72) 22%, rgba(255,250,236,0) 32%)', opacity: 1 - veil}} />
      <AbsoluteFill style={{opacity: veil * 0.8, background: 'radial-gradient(95% 62% at 50% 46%, #FFFCF3 0%, #F9EED6 60%, #EBD8B0 100%)'}} />
      <AbsoluteFill style={{opacity: out, background: 'radial-gradient(95% 62% at 50% 50%, #FFFCF3 0%, #F9EED6 58%, #EBD8B0 100%)'}} />
      <div style={{position: 'absolute', inset: 0, opacity: veil}}><LeafShadow t={t} opacity={0.12} /></div>

      <Kinetic
        id="tutupSelamat" y={TEXT_TOP + 4} size={82} weight={700} lines={[[0, 1], [2, 3, 4]]} color={C.ink} accent="#A8741F" lineHeight={1.08}
        styles={{3: {size: 146, weight: 800, fill: 'linear-gradient(180deg,#2B9476 0%,#0F5A48 100%)'}}}
        exit={CUES.polling - 0.22}
      />
      <ChatBubble t={t} />

      <Kinetic id="tutupTimA" y={mix(TEXT_TOP + 190, TEXT_TOP + 4, up)} size={mix(116, 86, up)} weight={800} lines={[[0, 1]]} color={C.ink} accent="#A8741F" exit={VOICE.seconds + 0.12} />
      <Card y={ya} p={pa} side={-1} on={onA} out={out} ring="#E2BD68" bg="linear-gradient(120deg, #1B7A61 0%, #2F9C7D 55%, #7CC3A5 100%)">
        <Istirahat t={t} on={onA} />
        <Kinetic id="tutupTimA" x={46} width={440} align="flex-start" y={62} size={88} weight={800} lines={[[2], [3]]} color="#FFFDF6" accent="#FFE6A6" lineHeight={1.06} />
      </Card>
      <Card y={SLOT.b} p={pb} side={1} on={onB} out={out} ring="#7FE3CC" bg="linear-gradient(120deg, #0B201C 0%, #12342E 55%, #235A50 100%)">
        <Kejebak t={t} on={onB} />
        <Kinetic id="tutupTimB" x={46} width={470} align="flex-start" y={62} size={60} weight={700} lines={[[1, 2], [3]]} color="#FFFDF6" accent={C.screen} lineHeight={1.1} styles={{3: {size: 112, weight: 800, color: C.screen}}} />
      </Card>
      {atau > 0 ? (
        <div style={{position: 'absolute', left: 540 - 74, top: ya + CARD_H + 12, width: 148, height: 60, transform: `scale(${atau * (1 - out)})`, borderRadius: 40, background: '#FFFDF6', boxShadow: '0 0 0 5px #E2BD68, 0 10px 24px rgba(90,58,12,.2)', fontFamily: FONT.sans, fontWeight: 800, fontSize: 36, lineHeight: '56px', textAlign: 'center', color: C.ink, letterSpacing: '-0.02em'}}>
          <span data-teks="atau">atau</span>
        </div>
      ) : null}
      <CommentBar t={t} out={out} />
    </AbsoluteFill>
  );
};
