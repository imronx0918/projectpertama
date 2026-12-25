import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Benang} from '../components/Benang';
import {HadisArab, TITIK_NUN} from '../components/HadisArab';
import {DefLembar, Lembar} from '../components/Halaman';
import {Kinetik} from '../components/Kinetik';
import {Riak, Titik} from '../components/Titik';
import {riak} from '../lib/acak';
import {campur, denyut, gerak, jendela, jepit, kurva} from '../lib/anim';
import {khatam, lurus} from '../lib/bentuk';
import {lintas} from '../lib/lintasan';
import {energi, useDetik} from '../lib/waktu';
import {alfa, campurWarna} from '../lib/warna';
import {FONT, W} from '../theme';
import {CUE, UCAP} from '../timeline';

export const Y_TALI = 1158;

/** Bayangan kisi jendela yang bergeser pelan: cahaya pagi jatuh di atas halaman. */
const BayangKisi: React.FC<{t: number; o: number}> = ({t, o}) => (
  <AbsoluteFill style={{overflow: 'hidden', opacity: o}}>
    <svg
      width={2400} height={3000}
      style={{position: 'absolute', left: -660, top: -540, mixBlendMode: 'multiply', filter: 'blur(9px)', transform: `translate(${(t - CUE.halamanPenuh) * 13}px, ${(t - CUE.halamanPenuh) * 7}px) rotate(-19deg) skewX(-13deg)`}}
    >
      <defs>
        <pattern id="lubangKisi" width={330} height={330} patternUnits="userSpaceOnUse">
          <rect width={330} height={330} fill="white" />
          <path d={khatam(165, 165, 146, 0.765)} fill="black" />
          {[[0, 0], [330, 0], [0, 330], [330, 330]].map(([x, y]) => <path key={`${x}${y}`} d={khatam(x, y, 70, 0.6)} fill="black" />)}
        </pattern>
        <linearGradient id="pudarKisi" x1="0" y1="0" x2="1" y2="0.55">
          <stop offset="0" stopColor="white" stopOpacity={0.25} /><stop offset="0.42" stopColor="white" /><stop offset="0.75" stopColor="white" stopOpacity={0.55} /><stop offset="1" stopColor="white" stopOpacity={0.2} />
        </linearGradient>
        <mask id="topengKisi"><rect width={2400} height={3000} fill="url(#lubangKisi)" /></mask>
        <mask id="topengPudar"><rect width={2400} height={3000} fill="url(#pudarKisi)" /></mask>
      </defs>
      <g mask="url(#topengPudar)"><rect width={2400} height={3000} fill="#B99E62" opacity={0.36} mask="url(#topengKisi)" /></g>
    </svg>
    <AbsoluteFill style={{background: `radial-gradient(circle at ${900 + Math.sin(t * 0.4) * 40}px 160px, rgba(255,250,232,.95), rgba(255,246,222,.45) 480px, rgba(255,246,222,0) 1050px)`}} />
  </AbsoluteFill>
);

/** Lembar-lembar yang masih melayang naik di langit terbuka setelah kamera keluar dari gerbang. */
const LembarLangit: React.FC<{t: number}> = ({t}) => {
  const o = jendela(t, CUE.keluarGerbang + 0.25, CUE.halamanDatang + 1.7, 0.4, 0.9);
  if (o <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: o}}>
      <defs><DefLembar /></defs>
      {new Array(11).fill(0).map((_, i) => {
        const z = 0.45 + ((i * 0.37) % 1) * 1.1;
        const x = ((i * 0.618) % 1) * 1000 + 40 + riak(t * 0.5 + i * 4, i) * 40;
        const y = 1900 - ((i * 0.382) % 1) * 1500 - (t - CUE.keluarGerbang - 0.2) * (150 + z * 170);
        if (y < 640) return null;
        return <g key={i} style={{filter: `blur(${Math.abs(z - 0.95) * 7}px)`}}><Lembar x={x} y={y} s={z * 0.85} putar={riak(t * 0.6 + i * 7, i + 2) * 26} balik={0.6 + 0.4 * Math.cos(t * 1.4 + i * 2)} o={jepit((y - 640) / 160) * 0.85} /></g>;
      })}
    </svg>
  );
};

/** "Satu pesan penting": satu lembar berbalik mendekat, lalu menjadi halaman hadis. */
const Pesan: React.FC<{t: number}> = ({t}) => {
  if (t < CUE.halamanDatang - 0.05 || t > CUE.halamanPenuh + 0.25) return null;
  const datang = gerak(t, CUE.halamanDatang, CUE.halamanDatang + 1.05);
  const rata = gerak(t, CUE.halamanPenuh - 1.34, CUE.halamanPenuh - 0.44, 0, 1, kurva.halus);
  const penuh = gerak(t, CUE.halamanPenuh - 0.46, CUE.halamanPenuh, 0, 1, (p) => p * p * p);
  const s = campur(0.16, 1, datang) * (1 + penuh * 3.4);
  const ry = campur(-150, -13, datang) * (1 - rata) + Math.sin(t * 1.5) * 3 * (1 - rata);
  const rx = campur(30, 9, datang) * (1 - rata);
  const rz = campur(-24, 3.5, datang) * (1 - rata);
  const isi = 1 - gerak(t, CUE.halamanPenuh - 0.54, CUE.halamanPenuh - 0.24, 0, 1, kurva.halus);
  return (
    <AbsoluteFill style={{perspective: 1700, perspectiveOrigin: '540px 1080px'}}>
      <div
        style={{
          position: 'absolute', left: 540 - 235, top: 1080 - 315, width: 470, height: 630, borderRadius: 30 * (1 - penuh), backfaceVisibility: 'visible',
          background: 'linear-gradient(150deg,#FFFCF3,#F8F1E2 55%,#EFE3C8)', boxShadow: `0 50px 90px rgba(2,40,32,.38), 0 0 ${90 * datang}px ${alfa(W.emas, 0.35)}`,
          transform: `translateY(${campur(520, 0, datang) + Math.sin(t * 1.2) * 9 * (1 - rata)}px) rotateY(${ry}deg) rotateX(${rx}deg) rotate(${rz}deg) scale(${s})`, opacity: jepit(datang * 5),
        }}
      >
        <svg width={470} height={630} viewBox="0 0 470 630" style={{opacity: isi}}>
          <rect x={26} y={26} width={418} height={578} rx={18} fill="none" stroke={W.emas} strokeWidth={2.4} opacity={0.75} />
          <rect x={38} y={38} width={394} height={554} rx={12} fill="none" stroke={W.emas} strokeWidth={1.1} opacity={0.5} />
          <path d={khatam(235, 236, 104, 0.765, t * 0.12)} fill="none" stroke={W.emas} strokeWidth={2.4} opacity={0.8} />
          <path d={khatam(235, 236, 78, 0.55, -t * 0.12)} fill="none" stroke={W.emerald} strokeWidth={2} opacity={0.35} />
          {[396, 432, 468, 504].map((y, i) => (
            <rect key={y} x={235 - [128, 146, 118, 70][i]} y={y} width={[256, 292, 236, 140][i]} height={11} rx={5.5} fill={W.emerald} opacity={0.17} />
          ))}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const S3Hadis: React.FC = () => {
  const t = useDetik();
  const e = energi(t);
  const penuh = gerak(t, CUE.halamanPenuh - 0.1, CUE.halamanPenuh + 0.1, 0, 1, kurva.linear);
  const gelap = gerak(t, CUE.redup, CUE.redup + 0.42, 0, 1, kurva.halus);
  const isi = 1 - gerak(t, CUE.redup - 0.12, CUE.redup + 0.2, 0, 1, kurva.halus);

  // halaman ber-zoom sangat pelan; posisi nuqtah ikut diskalakan
  const zoom = 1 + Math.max(0, t - CUE.halamanPenuh + 0.44) * 0.0035;
  const nun = {x: 540 + (TITIK_NUN.x - 540) * zoom, y: 900 + (TITIK_NUN.y - 900) * zoom};

  const pos = lintas(t, [
    [CUE.keluarGerbang + 0.75, 540, 700], [CUE.halamanDatang, 540, 760], [CUE.halamanDatang + 1.05, 540, 1001, 60], [CUE.halamanPenuh - 0.59, 540, 1001], [CUE.halamanPenuh + 0.04, 540, 298], [CUE.titikNun - 0.38, 540, 298], [CUE.titikNun + 0.02, nun.x, nun.y, 40],
  ], (p) => (t > CUE.titikNun - 0.38 ? p * p : kurva.halus(p)));
  const mendarat = t >= CUE.titikNun + 0.02;
  const r = t < CUE.halamanPenuh - 0.55 ? 22 + denyut(t, CUE.halamanDatang + 1.02, 0.07, 0.3) * 9 : t < CUE.titikNun - 0.38 ? campur(22, 19, gerak(t, CUE.halamanPenuh - 0.54, CUE.halamanPenuh + 0.06)) : campur(19, 17.5, gerak(t, CUE.titikNun - 0.38, CUE.titikNun + 0.02)) + denyut(t, CUE.titikNun + 0.02, 0.05, 0.3) * 8;
  const siang = t > CUE.halamanPenuh - 0.13;
  const garisP = gerak(t, CUE.arab[1], CUE.titikNun - 0.03, 0, 1, kurva.halus);

  return (
    <AbsoluteFill>
      <LembarLangit t={t} />
      <Pesan t={t} />

      <Kinetik kata={UCAP.karenaItu} baris={[1, 1]} y={330} ukuran={128} jarakBaris={1.04} warna={W.krem} warnaAksen={W.emas} sebelum={UCAP.pesan} durasiKeluar={0.2} bayanganTeks="0 2px 30px rgba(3,50,40,.45)" />
      <Kinetik kata={UCAP.pesan} baris={[2, 2]} y={330} ukuran={112} skalaKuat={1.0} warna={W.krem} warnaAksen={W.emas} warnaKuat="#FFE9B8" sebelum={UCAP.tenang} durasiKeluar={0.2} bayanganTeks="0 2px 30px rgba(3,50,40,.45)" />
      <Kinetik kata={UCAP.tenang} baris={[3, 2]} y={330} ukuran={88} skalaAksen={1.75} warna={W.krem} warnaAksen="#FFE2A0" keluar={CUE.halamanPenuh - 0.44} durasiKeluar={0.2} bayanganTeks="0 2px 30px rgba(3,50,40,.45)"
        tingkah={(tt, at, i) => (i === 4 ? {letterSpacing: `${campur(-0.05, 0.012, gerak(tt, at, at + 0.9, 0, 1, kurva.lembut))}em`} : undefined)}
      />

      {/* halaman hadis */}
      {t > CUE.halamanPenuh - 0.1 && gelap < 1 ? (
        <AbsoluteFill style={{opacity: penuh * (1 - gelap)}}>
          <AbsoluteFill style={{background: 'linear-gradient(160deg,#FCF6E9,#F6EDD9 58%,#EADDC0)'}} />
          <AbsoluteFill style={{backgroundColor: '#8A6F3A', opacity: 0.13, maskImage: `url(${staticFile('tex/kertas.webp')})`, maskSize: '900px 900px'}} />
          <BayangKisi t={t} o={gerak(t, CUE.halamanPenuh - 0.04, CUE.halamanPenuh + 0.86)} />
        </AbsoluteFill>
      ) : null}
      {t > CUE.halamanPenuh ? (
        <AbsoluteFill style={{opacity: isi, transform: `scale(${zoom})`, transformOrigin: '540px 900px'}}>
          <div data-qa="ARAB" style={{position: 'absolute', left: 140, top: 372, width: 800, height: 720}} />
          <HadisArab t={t} saat={CUE.arab} o={gerak(t, CUE.halamanPenuh - 0.06, CUE.halamanPenuh + 0.26)} nunEmas={jepit((t - CUE.titikNun - 0.02) / 0.12)} />
          <Terjemah t={t} />
        </AbsoluteFill>
      ) : null}
      <Benang garis={lurus(campur(540, 300, garisP), Y_TALI, campur(540, 780, garisP), Y_TALI)} warna={campurWarna(W.emasTua, W.emas, 0.45)} tebal={5} pijar={0} o={garisP > 0.01 && t < CUE.redup - 0.13 ? 1 : 0} />

      {t > CUE.titikNun - 0.02 ? <div style={{position: 'absolute', left: nun.x - 170, top: nun.y - 170, width: 340, height: 340, opacity: jepit((t - CUE.titikNun + 0.01) / 0.1) * (0.5 + e * 0.35) * isi, background: `radial-gradient(circle, ${alfa(W.emas, 0.75)}, ${alfa(W.emas, 0)} 68%)`}} /> : null}
      <Riak x={nun.x} y={nun.y} p={gerak(t, CUE.titikNun + 0.02, CUE.titikNun + 1.07)} maks={260} warna={W.emasTua} tebal={5} />
      <Titik x={pos.x} y={pos.y + (mendarat ? 0 : Math.sin(t * 1.6) * (t > CUE.halamanPenuh + 0.07 && t < CUE.titikNun - 0.44 ? 7 : 0))} r={r} siang={siang} cahaya={mendarat ? 0.9 : 1 - e * 0.1} o={t >= CUE.keluarGerbang + 0.75 ? 1 - gerak(t, CUE.titikNun + 0.07, CUE.titikNun + 0.32) : 0} />
    </AbsoluteFill>
  );
};

const Terjemah: React.FC<{t: number}> = ({t}) => {
  const baris = [[0, 1], [2, 3, 4], [5, 6]];
  return (
    <>
      <div data-qa="TERJEMAH" style={{position: 'absolute', left: 140, width: 800, top: 1200, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 650, fontSize: 60, lineHeight: 1.2, letterSpacing: '-0.03em', color: W.emerald, opacity: gerak(t, CUE.halamanPenuh - 0.02, CUE.halamanPenuh + 0.26)}}>
        {baris.map((b, bi) => (
          <div key={bi} style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: '0.26em'}}>
            {b.map((i) => {
              const [teks, at] = UCAP.terjemah[i];
              const p = jepit((t - at + 0.05) / 0.18);
              const akhir = i === 6;
              return (
                <span key={i} style={{opacity: 0.3 + 0.7 * p, transform: `translateY(${-3 * denyut(t, at, 0.06, 0.18)}px)`, display: 'inline-block', ...(akhir ? {fontFamily: FONT.aksen, fontStyle: 'italic', fontWeight: 620, fontSize: '1.16em', lineHeight: 1, color: campurWarna(W.emerald, W.emasTua, p), fontVariationSettings: '"SOFT" 60, "WONK" 1, "opsz" 144'} : null)}}>
                  {i === 0 ? '“' : ''}{teks}{akhir ? '”' : ''}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div data-qa="SUMBER" style={{position: 'absolute', left: 130, width: 820, top: 1452, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 600, fontSize: 37, letterSpacing: '-0.005em', color: alfa(W.emerald, 0.82), opacity: gerak(t, CUE.halamanPenuh + 0.46, CUE.halamanPenuh + 0.96)}}>
        HR. Al-Bukhari &amp; Muslim
      </div>
    </>
  );
};
