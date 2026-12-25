import {BookOpen, Footprints, GraduationCap, House, LucideIcon, Rocket, Target} from 'lucide-react';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Dust, LeafShadow, Vignette} from '../components/Atmosphere';
import {Kinetic} from '../components/Kinetic';
import {Birds, Sky} from '../components/Room';
import {Glow, khatamPath, LinGrad, Stage} from '../components/Svg';
import {ARCH, ArchFrame, Breathe, Chat, MorningSky, PutDown, SittingBack} from '../components/Vignettes';
import {C, FONT} from '../theme';
import {at, CUES, endOf, SCENES, TEXT_TOP} from '../timeline';
import {clamp, colorMix, hit, mix, pop, ramp, rnd, smooth, soft, TAU} from '../lib/anim';
import {useT} from '../lib/time';
import {useVoice} from '../lib/voice';

/** Pusat cincin = posisi bara yang tersisa dari Babak 4. */
const HUB = {x: 540, y: 1056};
const WEEKS = 52; // tahun 2026 punya tepat 52 Sabtu; yang terakhir 26 Desember
const PAUSE_R = 214;

const [JENDELA_A, JENDELA_B] = CUES.jendelaTerbuka;
const MORPH = [at('resolusiIstirahat') + 0.02, JENDELA_A + 0.28] as const;
const OPEN = [JENDELA_A + 0.22, JENDELA_B - 0.35] as const;
const CREAM = [JENDELA_A + 0.33, JENDELA_A + 0.65] as const;

/* ───────── cincin 52 Sabtu ───────── */

const Ring: React.FC<{t: number}> = ({t}) => {
  const voice = useVoice();
  const [c0, c1] = CUES.cincin;
  const last = CUES.sabtuTerakhir;
  const conv = ramp(t, at('resolusiBerhenti') - 0.12, CUES.pause + 0.02, smooth);
  const gone = ramp(t, MORPH[0], MORPH[0] + 0.12);
  if (gone >= 1) return null;
  const R = mix(mix(368, 312, ramp(t, c0 - 0.25, c1, soft)), PAUSE_R, conv);
  const behind = ramp(t, CUES.tugasDatang - 0.05, CUES.tugasDatang + 0.4) - ramp(t, CUES.tugasLepas + 0.1, CUES.tugasLepas + 0.7);
  const gild = ramp(t, CUES.tugasLepas + 0.2, at('resolusiBerhenti') - 0.05);
  // bara naik ke puncak cincin, lalu berkeliling menyalakan Sabtu satu per satu sampai yang ke-52
  const go = ramp(t, c0 - 0.3, c0, smooth);
  const spin = -Math.PI / 2 + TAU * clamp((t - c0) / (last - c0));
  const ex = HUB.x + Math.cos(spin) * R * go;
  const ey = HUB.y + Math.sin(spin) * R * go;
  const lit = ramp(t, last - 0.03, last + 0.1);
  const burst = hit(t, last, 0.32);
  return (
    <Stage style={{opacity: (1 - gone) * (1 - 0.66 * behind)}}>
      <circle cx={HUB.x} cy={HUB.y} r={R} fill="none" stroke="#7FB5A4" strokeOpacity={0.16 * ramp(t, c0 - 0.2, c0 + 0.3)} strokeWidth={3} />
      <circle cx={HUB.x} cy={HUB.y} r={R} fill="none" stroke={C.goldLight} strokeWidth={mix(0, 15, conv)} opacity={conv} />
      {new Array(WEEKS - 1).fill(0).map((_, i) => {
        const when = mix(c0, c1, i / (WEEKS - 2));
        const on = ramp(t, when - 0.02, when + 0.05);
        const flash = hit(t, when, 0.16);
        const a = ((i + 1) / WEEKS) * TAU - Math.PI / 2;
        const g = ramp(gild, i / (WEEKS * 1.6), i / (WEEKS * 1.6) + 0.35);
        const show = ramp(t, c0 - 0.25 + i * 0.003, c0 + 0.05 + i * 0.003, soft);
        return (
          <circle
            key={i} cx={HUB.x + Math.cos(a) * R} cy={HUB.y + Math.sin(a) * R} r={(mix(6, 10.5, on) + flash * 9 + g * 2.5) * show}
            fill={colorMix(Math.max(flash, g), [colorMix(on, ['#24463F', '#5E8F81']), C.goldLight])} opacity={1 - conv}
          />
        );
      })}
      <Glow id="lastbead" cx={ex} cy={ey} r={mix(110, 215 + burst * 260 + 90 * voice, lit)} color="#FFE2A0" opacity={mix(0.7, 0.95, lit) * (1 - conv * 0.75)} />
      {[0, 0.12].map((d) => {
        const q = clamp((t - last - d) / 0.85);
        return q > 0 && q < 1 ? <circle key={d} cx={ex} cy={ey} r={24 + soft(q) * 230} fill="none" stroke="#FFF0C4" strokeWidth={9 * (1 - q)} opacity={0.85 * (1 - q)} /> : null;
      })}
      <g transform={`translate(${ex},${ey}) rotate(${t * 14})`} opacity={1 - conv}>
        {lit > 0 ? <path d={khatamPath(0, 0, 33 * lit * (1 + burst * 0.5), 0.765)} fill="#FFF7DC" /> : null}
        <circle r={mix(9, 15, lit)} fill={lit > 0 ? C.gold : '#FFE9AE'} />
      </g>
    </Stage>
  );
};

/** Hitungan Sabtu yang berlari ke 52, lalu berganti "2026" tepat pada suku-suku ucapannya. */
const Center: React.FC<{t: number}> = ({t}) => {
  const [c0] = CUES.cincin;
  const out = ramp(t, CUES.tugasDatang - 0.18, CUES.tugasDatang + 0.08);
  const inn = ramp(t, c0, c0 + 0.25, soft);
  if (inn <= 0 || out >= 1) return null;
  const n = Math.min(WEEKS, 1 + Math.floor(clamp((t - c0) / (CUES.sabtuTerakhir - c0)) * (WEEKS - 1) + 1e-6));
  const [d0, d1, d2] = CUES.digit2026;
  const swap = ramp(t, d0 - 0.24, d0 + 0.02, smooth);
  const beat = hit(t, CUES.sabtuTerakhir, 0.2);
  const digit = (text: string, when: number) => {
    const p = pop(t, when - 0.07, {damping: 11, stiffness: 210, mass: 0.6});
    return (
      <span key={when} style={{display: 'inline-block', transform: `translateY(${(1 - p) * 60}px) scale(${mix(0.7, 1, p)})`, opacity: clamp(p * 1.4)}}>{text}</span>
    );
  };
  return (
    <div style={{position: 'absolute', left: HUB.x - 260, top: HUB.y - 170, width: 520, height: 340, opacity: inn * (1 - out), transform: `scale(${1 - out * 0.12})`, fontFamily: FONT.sans, textAlign: 'center'}}>
      <div data-teks="sabtu-ke" style={{position: 'absolute', left: 0, right: 0, top: mix(38, 28, swap), fontSize: 40, fontWeight: 600, letterSpacing: '-0.01em', color: '#B7D3C9', fontVariantNumeric: 'tabular-nums'}}>
        {swap > 0.5 ? 'Sabtu ke-52, tahun' : 'Sabtu ke-'}
      </div>
      <div data-teks="hitung" style={{position: 'absolute', left: 0, right: 0, top: 82, fontSize: 196, lineHeight: '200px', fontWeight: 800, letterSpacing: '-0.06em', color: colorMix(ramp(t, CUES.sabtuTerakhir - 0.02, CUES.sabtuTerakhir + 0.1), [C.paper, C.goldLight]), opacity: clamp(1 - swap * 1.7), transform: `translateY(${-swap * 70}px) scale(${1 + beat * 0.12})`, fontVariantNumeric: 'tabular-nums'}}>
        {n}
      </div>
      {swap > 0 ? (
        <div data-teks="2026" style={{position: 'absolute', left: 0, right: 0, top: 82, fontSize: 212, lineHeight: '206px', fontWeight: 800, letterSpacing: '-0.055em', color: C.goldLight, whiteSpace: 'nowrap'}}>
          {digit('20', d0)}{digit('2', d1)}{digit('6', d2)}
        </div>
      ) : null}
    </div>
  );
};

/* ───────── tugas yang akhirnya dilepas ───────── */

const TODO: {text: string; icon: LucideIcon}[] = [
  {text: 'Kelarin semua target 2026', icon: Target},
  {text: 'Kelas online 3 jam', icon: GraduationCap},
  {text: 'Lanjutin side project', icon: Rocket},
  {text: 'Lari 10K', icon: Footprints},
  {text: 'Baca 2 buku', icon: BookOpen},
  {text: 'Beresin seisi rumah', icon: House},
];
const LEAF = ['#2E8F72', '#D9B35F', '#5FAE8D', '#1F7D64', '#E6C77E', '#3FA081'];

const Tasks: React.FC<{t: number}> = ({t}) => {
  if (t < CUES.tugasDatang - 0.3 || t > CUES.pause + 0.9) return null;
  const strain = ramp(t, at('resolusiProduktif', 3), at('resolusiProduktif', 4)) * (1 - ramp(t, CUES.tugasLepas - 0.05, CUES.tugasLepas + 0.1));
  return (
    <AbsoluteFill>
      {TODO.map(({text, icon: Icon}, i) => {
        const a = CUES.tugasDatang - 0.12 + i * 0.1;
        const p = pop(t, a, {damping: 15, stiffness: 230, mass: 0.7});
        if (p <= 0) return null;
        const side = i % 2 ? 1 : -1;
        const go = CUES.tugasLepas + 0.02 + i * 0.075;
        const m = ramp(t, go, go + 0.34, smooth); // kartu kaku → daun
        const f = clamp((t - go - 0.1) / 1.7);
        const e = f * f * (2.2 - 1.2 * f);
        const w = mix(690, 176, m);
        const h = mix(112, 92, m);
        const x = 540 + side * (1 - p) * 1100 + Math.sin(f * 7 + i) * 90 * f + e * rnd(`lx${i}`, 60, 620) * (i % 3 === 0 ? -1 : 1);
        const y = 716 + i * 131 + e * rnd(`ly${i}`, 380, 1050) - Math.sin(f * Math.PI) * 120;
        const rot = [-1.6, 1.2, -0.8, 1.8, -1.4, 0.9][i] + m * (side * 24 - 18) + Math.sin(f * 8 + i * 2) * 40 * f + e * side * 90;
        const r1 = mix(30, 6, m);
        const r2 = mix(30, 110, m);
        return (
          <div
            key={text}
            style={{
              position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', overflow: 'hidden',
              borderRadius: `${r1}px ${r2}px ${r1}px ${r2}px`,
              background: colorMix(m, ['#F7EBD2', LEAF[i]]),
              boxShadow: `0 ${mix(16, 8, m)}px ${mix(34, 18, m)}px rgba(0,0,0,${mix(0.34, 0.16, m)})`,
              transform: `translate(${Math.sin(t * 74 + i * 2) * 4.5 * strain}px, ${Math.cos(t * 67 + i) * 2.5 * strain}px) rotate(${rot}deg)`,
              opacity: clamp(p * 2) * (1 - ramp(f, 0.72, 1)),
              fontFamily: FONT.sans, fontSize: 42, fontWeight: 700, letterSpacing: '-0.025em', color: C.ink,
            }}
          >
            <div style={{opacity: 1 - ramp(m, 0, 0.45), position: 'absolute', left: 0, top: 0, width: 690, height: 112}}>
              <span style={{position: 'absolute', left: 28, top: 34, width: 44, height: 44, borderRadius: 13, boxSizing: 'border-box', border: `5px solid ${colorMix(strain, ['#A9BDB4', '#C8694F'])}`}} />
              <span data-teks="tugas" style={{position: 'absolute', left: 96, top: 28, lineHeight: '56px', whiteSpace: 'nowrap', wordSpacing: '0.07em'}}>{text}</span>
              <Icon size={46} color="#6E958D" strokeWidth={2.2} style={{position: 'absolute', right: 28, top: 33}} />
            </div>
            <div style={{position: 'absolute', left: 14, right: 14, top: h / 2 - 2, height: 4, borderRadius: 4, background: 'rgba(255,255,255,.45)', transform: `rotate(${-27 * m}deg)`, opacity: ramp(m, 0.5, 1)}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ───────── tombol pause → jendela ───────── */

const kArc = (span: number) => (4 / 3) * Math.tan(span / 4);
const arcPts = (a: number, b: number): number[] => {
  const k = kArc(b - a) * PAUSE_R;
  const p = (q: number) => [HUB.x + Math.cos(q) * PAUSE_R, HUB.y + Math.sin(q) * PAUSE_R];
  const [x0, y0] = p(a);
  const [x1, y1] = p(b);
  return [x0 - Math.sin(a) * k, y0 + Math.cos(a) * k, x1 + Math.sin(b) * k, y1 - Math.cos(b) * k, x1, y1];
};
const line = (x0: number, y0: number, x1: number, y1: number) => [mix(x0, x1, 1 / 3), mix(y0, y1, 1 / 3), mix(x0, x1, 2 / 3), mix(y0, y1, 2 / 3), x1, y1];
const Q = Math.PI / 4;
const CIRCLE = [HUB.x + Math.cos(3 * Q) * PAUSE_R, HUB.y + Math.sin(3 * Q) * PAUSE_R, ...arcPts(3 * Q, 4 * Q), ...arcPts(4 * Q, 6 * Q), ...arcPts(6 * Q, 8 * Q), ...arcPts(8 * Q, 9 * Q), ...arcPts(9 * Q, 11 * Q)];
const {cx, base, w: AW, h: AH} = ARCH;
const [al, ar, spring, top] = [cx - AW / 2, cx + AW / 2, base - AH * 0.6, base - AH];
const MIHRAB = [
  al, base, ...line(al, base, al, spring), al, spring - AH * 0.2, cx - AW * 0.24, top + AH * 0.115, cx, top,
  cx + AW * 0.24, top + AH * 0.115, ar, spring - AH * 0.2, ar, spring, ...line(ar, spring, ar, base), ...line(ar, base, al, base),
];
/** Lingkaran dan mihrab sama-sama lima kurva kubik, jadi tiap titiknya bisa digeser lurus tanpa patah. */
const morphPath = (p: number) => {
  const v = CIRCLE.map((c, i) => mix(c, MIHRAB[i], p).toFixed(2));
  let d = `M${v[0]},${v[1]}`;
  for (let i = 2; i < v.length; i += 6) d += `C${v.slice(i, i + 6).join(' ')}`;
  return `${d}Z`;
};

const Shutter: React.FC<{side: 1 | -1; p: number; q: number; beat: number}> = ({side, p, q, beat}) => {
  const w = mix(64, AW / 2 + 2, p);
  const h = mix(212, AH, p) * (1 + beat * 0.12 * (1 - p));
  const x = side < 0 ? mix(HUB.x - 92, al - 1, p) : mix(HUB.x + 28, cx - 1, p);
  const y = mix(HUB.y, (top + base) / 2, p) - h / 2;
  const hinge = side < 0 ? al : ar;
  return (
    <g transform={`translate(${hinge},${(top + base) / 2}) skewY(${side * 15 * q}) scale(${1 - q * 0.95},1) translate(${-hinge},${-(top + base) / 2})`}>
      <rect x={x} y={y} width={w} height={h} rx={mix(20, 0, p)} fill={`url(#shut${side})`} />
      <g opacity={p} stroke="#0A3A2E">
        {new Array(15).fill(0).map((_, i) => <path key={i} d={`M${x + 26},${y + 60 + i * 56} H${x + w - 26}`} strokeWidth={9} strokeOpacity={0.4} />)}
        {new Array(15).fill(0).map((_, i) => <path key={i} d={`M${x + 26},${y + 67 + i * 56} H${x + w - 26}`} stroke="#6FC2A6" strokeWidth={3} strokeOpacity={0.5} />)}
        <rect x={x + 8} y={y + 6} width={w - 16} height={h - 12} fill="none" stroke="#D9B35F" strokeOpacity={0.55} strokeWidth={5} />
      </g>
    </g>
  );
};

/* ───────── babak ───────── */

export const Resolusi: React.FC = () => {
  const t = useT();
  const enter = ramp(t, SCENES.resolusi.from, SCENES.resolusi.from + 0.24);
  const warm = ramp(t, CUES.sabtuTerakhir, at('resolusiBerhenti'), smooth);
  const morph = ramp(t, MORPH[0], MORPH[1], smooth);
  const open = ramp(t, OPEN[0], OPEN[1], smooth);
  const cream = ramp(t, CREAM[0], CREAM[1], smooth);
  const beat = hit(t, CUES.pause, 0.12);
  // waktu benar-benar berhenti dari "berhenti" sampai "istirahat"
  const frozen = t < CUES.pause ? t : t < JENDELA_A ? CUES.pause : CUES.pause + (t - JENDELA_A) * ramp(t, JENDELA_A, JENDELA_A + 0.8, (x) => x);
  const ink = colorMix(cream, [C.paper, C.ink]);
  const accent = colorMix(cream, [C.goldLight, '#A8741F']);
  const swipe = (id: 'aksiHp' | 'aksiNafas' | 'aksiNgobrol' | 'aksiDuduk') => ramp(t, at(id) - 0.3, at(id) + 0.14, smooth);
  const pos = swipe('aksiHp') + swipe('aksiNafas') + swipe('aksiNgobrol') + swipe('aksiDuduk');
  const dua = ramp(t, CUES.syukur - 0.22, CUES.syukur + 0.42, smooth);
  const sit = ramp(t, at('aksiDuduk') - 0.18, at('aksiDuduk') + 0.42, soft);
  const breath = ramp(t, CUES.tarikNafas[0], CUES.tarikNafas[1], smooth) - ramp(t, CUES.tarikNafas[1] + 0.12, CUES.tarikNafas[1] + 0.6);
  const d = morphPath(morph);
  const alhamd = ramp(t, at('aksiSyukur', 2) - 0.12, at('aksiSyukur', 2) + 0.5, soft);
  const pages: React.ReactNode[] = [
    <g key="sky"><Sky id="opensky" day={0.12} t={t} box={ARCH} sunScale={1.5} /><Birds t={t} x={mix(300, 760, (t - 57.9) / 1.6)} y={mix(1010, 800, (t - 57.9) / 1.6)} color="#2F7F72" /><rect x={al} y={top} width={AW} height={AH} fill="#FFFBEA" opacity={0.92 * (1 - ramp(t, OPEN[0] + 0.25, OPEN[1] + 0.3))} /></g>,
    <PutDown key="hp" t={t} />,
    <Breathe key="nafas" t={t} />,
    <Chat key="ngobrol" t={t} />,
    <MorningSky key="duduk" t={t} dua={dua} />,
  ];
  return (
    <AbsoluteFill style={{opacity: enter}}>
      <AbsoluteFill style={{background: `radial-gradient(90% 60% at 50% 55%, #123A34 0%, #081A16 56%, ${C.void} 100%)`}} />
      <AbsoluteFill style={{opacity: warm, background: 'radial-gradient(100% 62% at 50% 55%, #2F8D70 0%, #135643 46%, #08271F 100%)'}} />
      <Dust t={frozen} color={C.goldLight} opacity={mix(0.35, 0.75, warm) * (1 - cream)} count={64} vy={-26} size={4} seed="rd" />
      <Ring t={t} />
      <Center t={t} />
      <Tasks t={t} />
      <Vignette strength={0.42 * (1 - cream)} />

      {/* krem yang membanjir dari jendela */}
      <AbsoluteFill style={{opacity: cream, background: 'radial-gradient(95% 62% at 50% 52%, #FFFCF3 0%, #F9EED6 58%, #EBD8B0 100%)'}}>
        <Stage>
          <g fill="none" stroke="#C79A4E" strokeOpacity={0.17} strokeWidth={3}>
            {[[60, 420, 210], [1030, 640, 260], [40, 1500, 250], [1040, 1640, 220]].map(([x, y, r], i) => (
              <g key={i}><path d={khatamPath(x, y, r, 0.765, t * 0.03 * (i % 2 ? 1 : -1))} /><path d={khatamPath(x, y, r * 0.72, 0.765, -t * 0.04)} /></g>
            ))}
          </g>
          {/* cahaya jendela bergeser pelan di dinding */}
          <path d={`M${-70 + (t - 58) * 26},-60 h260 l-560,2040 h-260 Z M${320 + (t - 58) * 26},-60 h70 l-560,2040 h-70 Z`} fill="#FFFFFF" opacity={0.4} />
        </Stage>
        <LeafShadow t={t} />
        <Dust t={t} color="#D9A441" opacity={0.75} count={40} vy={-20} size={5} seed="gd" />
      </AbsoluteFill>

      {morph > 0 || t > CUES.pause - 0.1 ? (
        <Stage style={{transform: `scale(${1 + breath * 0.022 + beat * 0.03 + 0.012 * ramp(t, OPEN[0], SCENES.resolusi.to, (x) => x)})`, transformOrigin: `${HUB.x}px ${mix(HUB.y, 990, morph)}px`}}>
          <defs>
            <clipPath id="frameclip"><path d={d} /></clipPath>
            <LinGrad id="shut-1" stops={[[0, colorMix(morph, ['#FFF3CF', '#2F8F73'])], [1, colorMix(morph, [C.gold, '#0F5A48'])]]} />
            <LinGrad id="shut1" stops={[[0, colorMix(morph, ['#FFF3CF', '#29866B'])], [1, colorMix(morph, [C.gold, '#0C4E3E'])]]} />
          </defs>
          <Glow id="flood" cx={540} cy={990} r={mix(300, 1300, open)} color="#FFF0C6" opacity={open * (1 - 0.7 * ramp(t, OPEN[1], OPEN[1] + 0.6))} />
          {open > 0 ? <ArchFrame d={d} opacity={cream} glow={1 - ramp(t, OPEN[1], OPEN[1] + 0.8)} /> : null}
          <g clipPath="url(#frameclip)">
            {open > 0 ? pages.map((page, i) => (Math.abs(i - pos) < 1 ? <g key={i} transform={`translate(0,${(i - pos) * AH})`}>{page}</g> : null)) : null}
            {open < 1 ? (
              <g opacity={ramp(t, CUES.pause - 0.06, CUES.pause + 0.05)}>
                <Shutter side={-1} p={morph} q={open} beat={beat} />
                <Shutter side={1} p={morph} q={open} beat={beat} />
              </g>
            ) : null}
            {[78, 54, 32].map((w) => <path key={w} d={d} fill="none" stroke="#4A2E12" strokeOpacity={0.055 * cream} strokeWidth={w} />)}
          </g>
          {open < 1 ? <path d={d} fill="none" stroke={C.goldLight} strokeWidth={15} opacity={ramp(t, MORPH[0] - 0.02, MORPH[0] + 0.06) * (1 - cream)} /> : null}
        </Stage>
      ) : null}

      {/* tokoh duduk di depan jendela, keluar dari bingkai supaya terasa berlapis */}
      {sit > 0 ? (
        <Stage style={{opacity: clamp(sit * 1.6)}}>
          <path d="M210,1452 H870 L1010,1920 H70 Z" fill="#FFF3CC" opacity={0.6 * sit} />
          <g transform={`translate(540,${1520 + (1 - sit) * 420})`}>
            <ellipse cy={64} rx={392} ry={54} fill="#7A4F22" opacity={0.13} />
            <ellipse cy={54} rx={372} ry={48} fill="#1F7D64" /><ellipse cy={54} rx={344} ry={39} fill="none" stroke="#E6C77E" strokeWidth={5} strokeDasharray="15 11" />
            <g transform="scale(1.02)"><SittingBack t={t} dua={dua} /></g>
          </g>
        </Stage>
      ) : null}
      {alhamd > 0 ? (
        <div
          data-teks="alhamdulillah" dir="rtl" lang="ar"
          style={{position: 'absolute', left: 290, width: 500, top: 708 + (1 - alhamd) * 34, textAlign: 'center', direction: 'rtl', fontFamily: FONT.arab, fontWeight: 700, fontSize: 84, lineHeight: '150px', color: '#0F5A48', opacity: alhamd, textShadow: '0 0 34px rgba(255,248,220,.95), 0 0 12px rgba(255,248,220,.9)'}}
        >
          الْحَمْدُ لِلَّهِ
        </div>
      ) : null}

      <Kinetic
        id="resolusi2026" y={TEXT_TOP + 6} size={74} lines={[[0, 1, 2], [3, 4], [5, 6]]}
        styles={{3: {size: 106, weight: 800, color: C.goldLight}, 4: {size: 106, weight: 800, color: C.goldLight}}}
        exit={at('resolusiProduktif') - 0.2}
      />
      <Kinetic
        id="resolusiProduktif" y={TEXT_TOP + 4} size={72} lines={[[0, 1, 2], [3, 4, 5], [6, 7]]} lineHeight={1.1}
        styles={{0: {size: 98, weight: 800, color: '#B9F5DA'}, 1: {size: 98, weight: 800, color: '#B9F5DA'}, 2: {size: 98, weight: 800, color: '#B9F5DA'}, 6: {size: 90, weight: 800}, 7: {size: 90, weight: 800}}}
        exit={at('resolusiBerhenti') - 0.26}
      />
      <Kinetic
        id="resolusiBerhenti" y={TEXT_TOP + 8} size={82} lines={[[0], [1], [2]]} lineHeight={1.04} enter="blur"
        styles={{1: {size: 158, weight: 800, color: C.goldLight}}}
        exit={at('resolusiIstirahat') - 0.2}
      />
      <Kinetic
        id="resolusiIstirahat" y={TEXT_TOP + 10} size={76} lines={[[0, 1], [2, 3]]} color={ink} accent={accent} lineHeight={1.08}
        styles={{1: {size: 116, weight: 800, color: colorMix(cream, [C.goldLight, '#0F6A53'])}, 3: {size: 116, weight: 800, color: colorMix(cream, [C.goldLight, '#0F6A53'])}}}
        exit={at('aksiHp') - 0.26}
      />
      <Kinetic id="aksiHp" y={TEXT_TOP + 66} size={108} weight={800} lines={[[0, 1]]} color={C.ink} accent="#A8741F" exit={at('aksiNafas') - 0.24} />
      <Kinetic
        id="aksiNafas" y={TEXT_TOP + 14} size={92} weight={800} lines={[[0, 1], [2]]} color={C.ink} accent="#A8741F" lineHeight={1.06}
        styles={{2: {size: 128, color: '#0F6A53', tracking: `${mix(-0.05, 0.16, breath).toFixed(3)}em`, enter: 'blur'}}}
        exit={at('aksiNgobrol') - 0.24}
      />
      <Kinetic id="aksiNgobrol" y={TEXT_TOP + 14} size={92} weight={800} lines={[[0, 1], [2, 3]]} color={C.ink} accent="#A8741F" lineHeight={1.06} styles={{2: {size: 112, color: '#B4622F'}, 3: {size: 112, color: '#B4622F'}}} enter="pop" exit={at('aksiDuduk') - 0.2} />
      <Kinetic id="aksiDuduk" y={TEXT_TOP + 14} size={76} weight={700} lines={[[0, 1], [2, 3]]} color={C.ink} accent="#A8741F" lineHeight={1.08} styles={{2: {size: 116, weight: 800}, 3: {size: 116, weight: 800}}} exit={at('aksiSyukur') - 0.12} />
      <Kinetic id="aksiSyukur" y={TEXT_TOP + 14} size={76} weight={700} lines={[[0, 1], [2]]} color={C.ink} accent="#A8741F" lineHeight={1.06} styles={{2: {size: 148, weight: 800, fill: 'linear-gradient(180deg,#D9A441 0%,#A8741F 70%,#8A5A12 100%)'}}} exit={endOf('aksiSyukur') + 0.2} />
      <AbsoluteFill style={{backgroundColor: '#FFF7DF', opacity: 0.35 * hit(t, OPEN[1] - 0.25, 0.3) * open}} />
    </AbsoluteFill>
  );
};
