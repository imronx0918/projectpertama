import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Dust} from '../components/Atmosphere';
import {Kinetic} from '../components/Kinetic';
import {CatSitting, CatSleeping, ForegroundLeaves, LyingPerson, Room} from '../components/Room';
import {Stage} from '../components/Svg';
import {C, FONT} from '../theme';
import {at, CUES, endOf, TEXT_TOP} from '../timeline';
import {colorMix, hit, mix, pop, ramp, rush, smooth, soft} from '../lib/anim';
import {camera, lerpPt} from '../lib/camera';
import {useT} from '../lib/time';

const PHONE = {x: 332, y: 1036};
/** Ruangan diturunkan sedikit agar judul punya ruang di bawah watermark. */
const DROP = 58;

/** Label waktu yang membocorkan kenyataan: 5 menit → 7 jam 42 menit. */
const Timer: React.FC<{t: number; lapse: number}> = ({t, lapse}) => {
  const p = pop(t, CUES.timerMuncul, {damping: 11, stiffness: 210});
  if (p <= 0) return null;
  const minutes = Math.round(mix(5, 462, lapse));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const label = h > 0 ? `${h} jam ${String(m).padStart(2, '0')} mnt` : `${m} menit`;
  const shake = lapse > 0 && lapse < 1 ? Math.sin(t * 90) * 3 : 0;
  const hot = colorMix(lapse, [C.screen, '#FFD48A', '#FF9A5C']);
  return (
    <div
      style={{
        position: 'absolute',
        left: 332,
        top: 902 + DROP,
        transform: `translate(-50%, 0) translateX(${shake}px) scale(${p})`,
        transformOrigin: '50% 100%',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '14px 26px 14px 20px',
        borderRadius: 999,
        background: 'rgba(5,16,14,0.86)',
        boxShadow: `0 0 0 2.5px ${hot}, 0 14px 40px rgba(0,0,0,0.35)`,
        fontFamily: FONT.sans,
        fontWeight: 700,
        fontSize: 38,
        letterSpacing: '-0.02em',
        fontVariantNumeric: 'tabular-nums',
        color: hot,
        whiteSpace: 'nowrap',
      }}
    >
      <svg width={36} height={36} viewBox="0 0 36 36">
        <circle cx={18} cy={18} r={14.5} fill="none" stroke={hot} strokeOpacity={0.3} strokeWidth={4} />
        <circle
          cx={18}
          cy={18}
          r={14.5}
          fill="none"
          stroke={hot}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={`${91 * mix(0.12, 1, lapse)} 91`}
          transform="rotate(-90 18 18)"
        />
      </svg>
      <span data-teks="timer">{label}</span>
    </div>
  );
};

export const Hook: React.FC = () => {
  const t = useT();
  const lapse = ramp(t, CUES.timelapseMulai, CUES.timelapseSelesai, smooth);
  const day = lapse;
  const hours = mix(9.05, 16.75, lapse);
  // kamera: mundur pelan dari HP, lalu menyelam masuk ke layar
  const pull = ramp(t, 0, 2.6, soft);
  const drift = ramp(t, 0, 6.4, (x) => x);
  const dive = ramp(t, CUES.masukLayar, at('scrollJempol') + 0.02, rush);
  const base = mix(1.15, 1.0, pull) + drift * 0.035;
  const zoom = base * Math.exp(dive * 4);
  const anchor = {x: PHONE.x, y: 560};
  const phoneNow = {x: anchor.x, y: anchor.y + DROP + (PHONE.y - anchor.y) * base};
  const toCenter = ramp(t, CUES.masukLayar, at('scrollJempol') - 0.12, smooth);
  const cam = dive > 0 ? camera(PHONE, lerpPt(phoneNow, {x: 540, y: 960}, toCenter), zoom) : camera(anchor, {x: anchor.x, y: anchor.y + DROP}, zoom);
  const catJump = pop(t, CUES.timelapseMulai + 0.62, {damping: 10, stiffness: 170});
  const flash = ramp(t, CUES.masukLayar + 0.3, at('scrollJempol') - 0.06, rush);
  const sore = ramp(t, at('hookSore', 2), at('hookSore', 3) + 0.2);

  return (
    <AbsoluteFill style={{backgroundColor: C.night}}>
      <Stage style={cam}>
        <Room
          t={t}
          day={day}
          tone={0}
          hours={hours}
          cloudSpeed={6}
          front={<g opacity={1 - catJump}><CatSitting x={846} y={1580} t={t} look={-0.6} /></g>}
        >
          <LyingPerson t={t} glow={0.86 + 0.14 * Math.sin(t * 9)} thumb={Math.max(0, Math.sin(t * 7.5))} />
          {catJump > 0 ? <CatSleeping x={524} y={mix(1080, 1192, Math.min(1, catJump))} t={t} scale={mix(0.6, 1, catJump)} /> : null}
        </Room>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#E0662F" opacity={0.17 * sore} style={{mixBlendMode: 'soft-light'}} />
      </Stage>
      <Stage style={{transform: `scale(${1 + dive * 1.2})`, opacity: 1 - dive}}>
        <ForegroundLeaves t={t} color="#0E332C" dark="#0A2621" x={-40} y={1990} />
        <ForegroundLeaves t={t + 3} color="#0E332C" dark="#0A2621" x={1196} y={2010} flip />
      </Stage>
      <Dust t={t} color={colorMix(day, ['#F6EBC8', '#FFFFFF', '#FFC890'])} opacity={0.4} count={34} />
      {/* bayangan lembut di belakang judul */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,12,11,0.72) 0%, rgba(4,12,11,0.42) 24%, rgba(4,12,11,0) 34%)', opacity: 1 - dive}} />

      <div style={{opacity: 1 - ramp(t, CUES.masukLayar, CUES.masukLayar + 0.35)}}>
        <Timer t={t} lapse={lapse} />
      </div>

      <Kinetic
        id="hookTanya"
        instant
        y={TEXT_TOP - 8}
        size={132}
        weight={800}
        lines={[[0], [1, 2]]}
        styles={{0: {size: 152}}}
        lineHeight={0.98}
        exit={at('hookNiat') - 0.12}
      />
      <Kinetic
        id="hookNiat"
        y={TEXT_TOP}
        size={68}
        weight={700}
        lines={[[0, 1, 2], [3, 4, 5], [6, 7]]}
        styles={{
          6: {size: 150, weight: 800, color: C.goldLight},
          7: {size: 100, weight: 800, color: C.goldLight},
        }}
        lineHeight={1.08}
        exit={at('hookSore') - 0.16}
      />
      <Kinetic
        id="hookSore"
        y={TEXT_TOP}
        size={84}
        weight={800}
        lines={[[0, 1], [2, 3, 4]]}
        enter="pop"
        styles={{3: {size: 164, fill: 'linear-gradient(180deg,#FFE3A3 0%,#FF9A5C 62%,#E8623F 100%)'}}}
        lineHeight={1.06}
        exit={endOf('hookSore') + 0.04}
        exitMode="blur"
      />
      <AbsoluteFill style={{backgroundColor: C.screen, opacity: flash}} />
      <AbsoluteFill style={{backgroundColor: '#FFFFFF', opacity: 0.12 * hit(t, CUES.timelapseMulai, 0.1)}} />
    </AbsoluteFill>
  );
};
