import React from 'react';
import {C, FONT} from '../theme';
import {at, CUES} from '../timeline';
import {clamp, colorMix, hit, mix, pop, ramp, smooth, soft} from '../lib/anim';
import {useVoice} from '../lib/voice';
import {Orb, ORB_AT} from './Orb';
import {archPath, Glow, khatamPath, LinGrad, Stage} from './Svg';

/** Teks hadis utuh (HR. Al-Bukhari). Dipecah per kata agar menyala bersama suara; huruf dalam satu kata tetap bersambung. */
const ARAB: {w: string; at: number}[][] = [
  [
    {w: 'نِعْمَتَانِ', at: at('hadisDuaNikmat', 1)},
    {w: 'مَغْبُونٌ', at: at('hadisDuaNikmat', 4)},
    {w: 'فِيهِمَا', at: at('hadisDuaNikmat', 5)},
  ],
  [
    {w: 'كَثِيرٌ', at: at('hadisDuaNikmat', 6)},
    {w: 'مِنَ', at: at('hadisDuaNikmat', 6) + 0.2},
    {w: 'النَّاسِ', at: at('hadisDuaNikmat', 7)},
  ],
];
const KUNCI = {
  sehat: {w: 'الصِّحَّةُ', label: 'Kesehatan', at: CUES.arab.kesehatan},
  luang: {w: 'وَالْفَرَاغُ', label: 'Waktu luang', at: CUES.arab.waktuLuang},
} as const;

/** Terjemahan menyala per penggal, mengikuti kalimat narator yang bermakna sama. */
const TERJEMAH: {s: string; at: number; key?: boolean}[] = [
  {s: '“Dua nikmat', at: at('hadisDuaNikmat', 1)},
  {s: 'yang banyak manusia', at: at('hadisDuaNikmat', 3)},
  {s: 'tertipu karena keduanya:', at: at('hadisDuaNikmat', 7)},
  {s: 'kesehatan', at: CUES.arab.kesehatan, key: true},
  {s: 'dan waktu luang.”', at: at('hadisWaktuLuang'), key: true},
];

const ARCH = {cx: 540, base: 1442, w: 830, h: 1180};
/** Letak teks Arab. Jarak antarbaris harus memberi ruang untuk kasrah di baris atas dan harakat di baris bawahnya. */
const LETAK = {lentera: 0.76, baris1: 440, baris2: 587, huruf: 78, spasi: 20, kunci: 733, hurufKunci: 100};

const Lattice: React.FC<{t: number}> = ({t}) => {
  const s = 180;
  const cells: React.ReactNode[] = [];
  for (let r = -1; r < 12; r++) {
    for (let c = -1; c < 7; c++) {
      const x = c * s;
      const y = r * s;
      cells.push(
        <g key={`${r}-${c}`}>
          <path d={khatamPath(x, y, s * 0.42)} />
          <path d={khatamPath(x, y, s * 0.2)} />
          <path d={`M${x + s * 0.42},${y} H${x + s * 0.58} M${x},${y + s * 0.42} V${y + s * 0.58}`} />
          <path d={khatamPath(x + s / 2, y + s / 2, s * 0.13)} />
        </g>,
      );
    }
  }
  return (
    <g stroke={C.goldLight} strokeWidth={2} fill="none" opacity={0.11} transform={`translate(0,${-(t - 25) * 5})`}>
      {cells}
    </g>
  );
};

const Lantern: React.FC<{t: number}> = ({t}) => {
  const sway = Math.sin(t * 1.3) * 2.6;
  const voice = useVoice();
  const flick = 0.8 + 0.05 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 11.9) + 0.3 * voice;
  return (
    <g transform={`rotate(${sway} 540 264) translate(540,266) scale(${LETAK.lentera}) translate(-540,-266)`}>
      <Glow id="lampglow" cx={540} cy={394} r={250 + 60 * voice} color={C.goldLight} opacity={0.5 * flick} />
      <path d="M540,268 V336" stroke={C.gold} strokeWidth={3} />
      <circle cx={540} cy={340} r={7} fill="none" stroke={C.gold} strokeWidth={4} />
      <path d="M514,364 Q540,334 566,364 Z" fill={C.gold} />
      <path d="M510,364 H570 L578,392 L564,432 H516 L502,392 Z" fill={C.goldLight} opacity={Math.min(1, 0.92 * flick)} />
      <path d="M510,364 H570 L578,392 L564,432 H516 L502,392 Z M526,364 L520,392 L528,432 M554,364 L560,392 L552,432 M502,392 H578" fill="none" stroke={C.goldDeep} strokeWidth={4} strokeLinejoin="round" />
      <path d="M512,432 H568 L560,444 H520 Z" fill={C.gold} />
      <path d="M540,444 V460" stroke={C.gold} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

export const HadithPanel: React.FC<{t: number}> = ({t}) => {
  const born = ramp(t, CUES.bukaPanel[0], CUES.bukaPanel[1] + 0.35, smooth);
  const tS = CUES.arab.kesehatan;
  const tL = at('hadisWaktuLuang');
  const done = CUES.hadisUtuh;
  // jeda dramatis: semua meredup kecuali kata yang sedang disebut
  const hush = ramp(t, tS - 0.34, tS - 0.02, smooth) * (1 - ramp(t, done - 0.1, done + 0.45, smooth));
  const toL = ramp(t, tL - 0.16, tL + 0.12, smooth);
  const rest = 1 - 0.74 * hush;
  const beat = hit(t, tS, 0.3) + hit(t, tS + 0.86, 0.22) + hit(t, CUES.arab.waktuLuang, 0.3);
  const zoom = 1 + 0.008 * ramp(t, 25.3, 33, (x) => x) + 0.075 * hush;
  const fx = mix(mix(540, 640, hush), mix(540, 440, hush), toL);

  const kolom = (k: 'sehat' | 'luang') => {
    const o = ORB_AT[k];
    const d = KUNCI[k];
    const start = k === 'sehat' ? tS : tL;
    const p = pop(t, start - 0.04, {damping: 10, stiffness: 150});
    const lit = ramp(t, start - 0.06, start + 0.24, soft);
    const mine = k === 'sehat' ? hush * (1 - toL) : hush * toL;
    const dimmed = k === 'sehat' ? 1 - 0.6 * hush * toL : 1;
    const r = o.r * mix(0.5, 1, Math.min(p, 1.12)) * (1 + 0.1 * mine);
    return {o, d, p, lit, mine, dimmed, r};
  };
  const S = kolom('sehat');
  const L = kolom('luang');

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(86% 58% at 50% 44%, #17765E 0%, #0E5141 46%, #07291F 100%)'}} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${fx}px 262px`}}>
        <Stage>
          <Lattice t={t} />
          <defs>
            <LinGrad id="archfill" stops={[[0, '#0E5A48', 0.95], [0.5, '#0A4336', 0.95], [1, '#072E25', 0.96]]} />
            <LinGrad id="archline" stops={[[0, '#FFF0C2'], [0.45, C.gold], [1, C.goldDeep]]} />
          </defs>
          <path d={archPath(ARCH.cx, ARCH.base, ARCH.w, ARCH.h)} fill="url(#archfill)" />
          <path d={archPath(ARCH.cx, ARCH.base, ARCH.w, ARCH.h)} fill="none" stroke="url(#archline)" strokeWidth={6} pathLength={1} strokeDasharray={`${born} 1`} />
          <path d={archPath(ARCH.cx, ARCH.base - 18, ARCH.w - 40, ARCH.h - 42)} fill="none" stroke="url(#archline)" strokeWidth={2} strokeOpacity={0.65} pathLength={1} strokeDasharray={`${born} 1`} />
          <Lantern t={t} />
          {/* sorot cahaya pindah dari kolom kanan ke kolom kiri mengikuti ucapan */}
          <g opacity={hush * 0.5}>
            <Glow id="spot" cx={mix(S.o.x, L.o.x, toL)} cy={880} r={360} color={toL > 0.5 ? C.goldLight : '#8FF0CB'} opacity={0.55} />
          </g>
          {[S, L].map((k, i) => (
            <g key={i} opacity={mix(0.5, 1, k.lit) * k.dimmed}>
              {k.mine > 0
                ? [0, 0.42].map((d, j) => {
                    const start = (i === 0 ? tS : tL) + d;
                    const q = clamp((t - start) / 0.95);
                    return q > 0 && q < 1 ? (
                      <circle key={j} cx={k.o.x} cy={k.o.y} r={k.r + q * 42} fill="none" stroke={i === 0 ? '#A8F5D6' : C.goldLight} strokeWidth={5 * (1 - q)} opacity={0.8 * (1 - q)} />
                    ) : null;
                  })
                : null}
              <Orb kind={i === 0 ? 'sehat' : 'luang'} x={k.o.x} y={k.o.y} r={k.r * (1 + 0.035 * beat * k.mine)} lit={k.lit} id={`hd${i}`} />
            </g>
          ))}
          <g opacity={0.55 * rest}>
            <path d="M250,1150 H500 M580,1150 H830" stroke={C.gold} strokeWidth={2.5} />
            <path d={khatamPath(540, 1150, 17)} fill="none" stroke={C.gold} strokeWidth={3} />
          </g>
        </Stage>

        {/* Arab: RTL, baris 1–2 */}
        {ARAB.map((line, li) => (
          <div
            key={li}
            dir="rtl"
            lang="ar"
            style={{
              position: 'absolute', left: 150, width: 780, top: li ? LETAK.baris2 : LETAK.baris1, display: 'flex', direction: 'rtl', justifyContent: 'center',
              gap: LETAK.spasi, fontFamily: FONT.arab, fontSize: LETAK.huruf, lineHeight: '134px', opacity: rest, whiteSpace: 'nowrap',
            }}
          >
            {line.map((x) => {
              const on = ramp(t, x.at - 0.1, x.at + 0.3, soft);
              return (
                <span
                  key={x.w}
                  data-teks="arab"
                  style={{
                    display: 'inline-block',
                    color: colorMix(on, ['#7FB3A1', C.paper]),
                    opacity: mix(0.42, 1, on) * born,
                    textShadow: `0 0 ${26 * (on - ramp(t, x.at + 0.3, x.at + 1.2))}px ${C.goldLight}`,
                    transform: `translateY(${(1 - on) * 6}px)`,
                  }}
                >
                  {x.w}
                </span>
              );
            })}
          </div>
        ))}
        {/* Arab: dua kata kunci, masing-masing tepat di atas cahayanya */}
        {[S, L].map((k, i) => (
          <div
            key={i}
            dir="rtl"
            lang="ar"
            style={{
              position: 'absolute', left: k.o.x - 200, width: 400, top: LETAK.kunci, textAlign: 'center', direction: 'rtl', fontFamily: FONT.arab, fontWeight: 700,
              fontSize: LETAK.hurufKunci, lineHeight: '148px', whiteSpace: 'nowrap', opacity: k.dimmed * born,
            }}
          >
            <span
              data-teks="arab"
              style={{
                display: 'inline-block',
                color: colorMix(k.lit, ['#7FB3A1', i === 0 ? '#C9FBE6' : '#FFE6A6']),
                opacity: mix(0.42 * rest, 1, k.lit),
                transform: `scale(${1 + 0.08 * k.mine})`,
                transformOrigin: '50% 20%', // membesar ke bawah, menjauhi harakat baris di atasnya
                textShadow: `0 0 ${34 * k.lit}px ${i === 0 ? 'rgba(111,224,180,.65)' : 'rgba(246,207,120,.65)'}`,
              }}
            >
              {k.d.w}
            </span>
          </div>
        ))}
        {[S, L].map((k, i) => (
          <div
            key={i}
            style={{
              position: 'absolute', left: k.o.x - 200, width: 400, top: 1062, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 800, fontSize: 50,
              letterSpacing: '-0.03em', wordSpacing: '0.08em', lineHeight: '64px', color: i === 0 ? '#C9FBE6' : '#FFE6A6', opacity: k.lit * k.dimmed,
              transform: `translateY(${(1 - k.lit) * 18}px) scale(${1 + 0.1 * k.mine})`,
            }}
          >
            <span data-teks="label-nikmat">{k.d.label}</span>
          </div>
        ))}

        {/* terjemahan */}
        <div
          style={{
            position: 'absolute', left: 180, width: 720, top: 1174, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 500, fontSize: 43,
            lineHeight: '58px', letterSpacing: '-0.018em', wordSpacing: '0.06em', color: C.paper, textWrap: 'balance',
          }}
        >
          {TERJEMAH.map((x, i) => {
            const on = ramp(t, x.at - 0.08, x.at + 0.28, soft);
            return (
              <React.Fragment key={i}>
                <span data-teks="terjemah" style={{opacity: mix(0.32, 1, on) * born * (x.key ? mix(rest, 1, on) : rest), fontWeight: x.key ? 700 : 500, color: x.key ? C.goldLight : C.paper}}>
                  {x.s}
                </span>{' '}
              </React.Fragment>
            );
          })}
        </div>
        <div
          style={{
            position: 'absolute', left: 200, width: 680, top: 1356, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 34,
            letterSpacing: '0.02em', color: C.gold, opacity: born * rest,
          }}
        >
          <span data-teks="sumber">HR. Al-Bukhari</span>
        </div>
      </div>
    </div>
  );
};
