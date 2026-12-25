import React from 'react';
import {C, FONT} from '../theme';
import {PhraseId, wordsOf} from '../timeline';
import {clamp, colorMix, mix, pop, ramp, rush, soft} from '../lib/anim';
import {useT} from '../lib/time';

export type WordStyle = {
  /** Ganti teks layar tanpa mengubah waktunya. */
  text?: React.ReactNode;
  size?: number;
  weight?: number;
  color?: string;
  tracking?: string;
  /** Isi gradasi (CSS background) untuk kata kunci. */
  fill?: string;
  /** Huruf hanya garis tepi (lebar px); `outlineFill` menyamai latar agar sambungan antarhuruf tak terlihat. */
  outline?: number;
  outlineFill?: string;
  /** Cara masuk khusus kata ini. */
  enter?: Enter;
};

type Enter = 'rise' | 'pop' | 'drop' | 'blur';

type Props = {
  id: PhraseId;
  /** Susunan baris: indeks kata pada frasa. */
  lines: number[][];
  /** Posisi atas blok teks (px). */
  y: number;
  /** Kolom teks; bawaannya 130 → 950 px (tengah layar). */
  x?: number;
  width?: number;
  align?: 'center' | 'flex-start';
  size?: number;
  weight?: number;
  color?: string;
  accent?: string;
  styles?: Record<number, WordStyle>;
  lineHeight?: number;
  /** Detik mulai keluar. */
  exit?: number;
  exitMode?: 'up' | 'blur' | 'drop';
  enter?: Enter;
  /** Teks sudah tampil sejak awal; hanya sorotan yang mengikuti suara (dipakai di frame pertama). */
  instant?: boolean;
  shadow?: string;
  /** Kata muncul sedikit mendahului suara supaya terbaca saat terucap. */
  lead?: number;
};

/** Teks kinetik: tiap kata masuk dan menyala tepat saat diucapkan. */
export const Kinetic: React.FC<Props> = ({
  id,
  lines,
  y,
  x = 130,
  width = 820,
  align = 'center',
  size = 76,
  weight = 700,
  color = C.paper,
  accent = C.goldLight,
  styles = {},
  lineHeight = 1.12,
  exit,
  exitMode = 'up',
  enter = 'rise',
  instant = false,
  shadow,
  lead = 0.07,
}) => {
  const t = useT();
  const words = wordsOf(id);
  const first = words[lines[0][0]].start - lead - 0.05;
  if (!instant && t < first) return null;
  const out = exit === undefined ? 0 : ramp(t, exit, exit + 0.32, exitMode === 'drop' ? rush : soft);
  if (out >= 1) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        width,
        top: y,
        display: 'flex',
        flexDirection: 'column',
        alignItems: align,
        fontFamily: FONT.sans,
        fontWeight: weight,
        color,
        textShadow: shadow,
        opacity: 1 - out,
        transform:
          exitMode === 'drop'
            ? `translateY(${out * 260}px) rotate(${out * 5}deg)`
            : exitMode === 'up'
              ? `translateY(${-out * 46}px)`
              : `scale(${1 + out * 0.05})`,
        filter: out > 0 ? `blur(${out * 10}px)` : undefined,
      }}
    >
      {lines.map((line, li) => (
        <div key={li} style={{display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap'}}>
          {line.map((wi, k) => {
            const w = words[wi];
            const s = styles[wi] ?? {};
            const fs = s.size ?? size;
            const prev = k === 0 ? fs : styles[line[k - 1]]?.size ?? size;
            const a = w.start - lead;
            const p = instant ? 1 : ramp(t, a, a + 0.3, soft);
            const spr = instant ? 1 : pop(t, a, {damping: 11, stiffness: 190, mass: 0.6});
            const active = clamp(ramp(t, w.start - 0.05, w.start + 0.04) - ramp(t, w.end, w.end + 0.35));
            const base = s.color ?? color;
            const how = s.enter ?? enter;
            const transform =
              how === 'pop'
                ? `scale(${mix(0.55, 1, spr)})`
                : how === 'drop'
                  ? `translateY(${mix(-0.5, 0, spr) * fs}px)`
                  : how === 'blur'
                    ? `scale(${mix(1.12, 1, p)})`
                    : `translateY(${mix(0.42, 0, p) * fs}px)`;
            const blur = (1 - p) * (how === 'blur' ? 14 : 7);
            return (
              <span
                key={wi}
                data-teks={id}
                style={{
                  display: 'inline-block',
                  fontSize: fs,
                  fontWeight: s.weight ?? weight,
                  letterSpacing: s.tracking ?? '-0.032em',
                  lineHeight,
                  marginLeft: k === 0 ? 0 : `${0.27 * Math.max(size, Math.min(prev, fs))}px`,
                  WebkitTextStroke: s.outline ? `${s.outline}px ${base}` : undefined,
                  paintOrder: s.outline ? 'stroke fill' : undefined,
                  color: s.outline ? s.outlineFill : s.fill ? 'transparent' : colorMix(active, [base, s.color ? base : accent]),
                  backgroundImage: s.fill,
                  backgroundClip: s.fill ? 'text' : undefined,
                  WebkitBackgroundClip: s.fill ? 'text' : undefined,
                  // ruang ekstra agar g/j/y tidak terpotong pada isian gradasi
                  paddingBottom: s.fill ? '0.14em' : undefined,
                  marginBottom: s.fill ? '-0.14em' : undefined,
                  textShadow: s.fill ? 'none' : undefined,
                  opacity: p,
                  transform,
                  filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
                }}
              >
                {s.text ?? w.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
