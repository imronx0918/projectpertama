import React from 'react';
import {FONT, W} from '../theme';
import {gerak, kurva} from '../lib/anim';

const KATA = ['إِنَّمَا', 'الْأَعْمَالُ', 'بِالنِّيَّاتِ'] as const;

/** Letak titik (nuqtah) huruf nun pada بِالنِّيَّاتِ, diukur dari hasil render: rasio terhadap ukuran font. */
const NUN = {dx: 0.3573, dy: -0.4302};

export const BARIS1 = {ukuran: 178, dasar: 606};
export const BARIS2 = {ukuran: 288, dasar: 968};
export const TITIK_NUN = {x: 540 + NUN.dx * BARIS2.ukuran, y: BARIS2.dasar + NUN.dy * BARIS2.ukuran};

const Kata: React.FC<{teks: string; t: number; at: number; lama: number}> = ({teks, t, at, lama}) => {
  const p = gerak(t, at - 0.05, at + lama, 0, 1, kurva.lembut);
  const x = -14 + p * 128; // tinta mengalir dari kanan ke kiri
  const bantal = '0.5em 0.12em';
  const tepi = '-0.5em -0.12em';
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span style={{color: W.emerald, opacity: 0.13}}>{teks}</span>
      <span
        aria-hidden
        style={{
          position: 'absolute', inset: 0, margin: tepi, padding: bantal, color: W.emerald, whiteSpace: 'nowrap',
          maskImage: `linear-gradient(to left, black ${x}%, transparent ${x + 14}%)`,
        }}
      >
        {teks}
      </span>
    </span>
  );
};

/** إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ — RTL, utuh berharakat; tiap kata "bertinta" saat padanan artinya diucapkan. */
export const HadisArab: React.FC<{t: number; saat: readonly number[]; o: number; nunEmas: number}> = ({t, saat, o, nunEmas}) => {
  const baris = (b: {ukuran: number; dasar: number}): React.CSSProperties => ({
    position: 'absolute', left: 0, width: 1080, top: b.dasar - b.ukuran * 1.5, height: b.ukuran * 2.2, lineHeight: 2.2,
    textAlign: 'center', fontFamily: FONT.arab, fontWeight: 600, fontSize: b.ukuran, whiteSpace: 'nowrap',
  });
  return (
    <div dir="rtl" lang="ar" style={{position: 'absolute', inset: 0, direction: 'rtl', opacity: o}}>
      <div style={baris(BARIS1)}>
        <Kata teks={KATA[0]} t={t} at={saat[0]} lama={0.75} /> <Kata teks={KATA[1]} t={t} at={saat[1]} lama={0.95} />
      </div>
      <div style={baris(BARIS2)}>
        <Kata teks={KATA[2]} t={t} at={saat[2]} lama={1.05} />
      </div>
      {/* titik emas "menjadi" nuqtah nun: salinan kata yang sama, hanya tampak di area titiknya */}
      <div aria-hidden style={{...baris(BARIS2), opacity: nunEmas, clipPath: `circle(29px at ${TITIK_NUN.x}px ${TITIK_NUN.y - (BARIS2.dasar - BARIS2.ukuran * 1.5)}px)`}}>
        <span style={{color: '#D38F1C'}}>{KATA[2]}</span>
      </div>
    </div>
  );
};
