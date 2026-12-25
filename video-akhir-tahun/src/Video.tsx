import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { noise2D } from '@remotion/noise';
import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Babak1 } from './babak/Babak1';
import { Babak2, Lepas1 } from './babak/Babak2';
import { Babak3, Babak3Latar, Lepas2 } from './babak/Babak3';
import { Babak4, Lepas3 } from './babak/Babak4';
import { Babak5, Babak5Latar } from './babak/Babak5';
import { Babak6, Babak6Latar } from './babak/Babak6';
import { Outro } from './babak/Outro';
import { Benang } from './komponen/Benang';
import { Debu } from './komponen/Debu';
import { JudulBeban } from './komponen/JudulBeban';
import { Langit, Lapisan } from './komponen/Langit';
import { Periksa, ZonaAman } from './komponen/Periksa';
import { TeksNarasi } from './komponen/Teks';
import { Watermark } from './komponen/Watermark';
import { fontSiap } from './lib/tema';
import { Waktu } from './lib/waktu';
import { AMAN, AUDIO, BABAK, EFEK, GESER_VISUAL } from './timeline';

export type PropsVideo = {
  /** Ambient & SFX tipis. false = hanya voice-over. */ efekSuara: boolean;
  /** Tampilkan garis bantu zona aman TikTok. */ zonaAman: boolean;
  /** Mode QA: catat kotak teks tiap frame ke log (dipakai scripts/periksa.mjs). */ periksa: boolean;
};

/** Pasang adegan hanya pada rentang waktunya (detik), tetap memakai waktu absolut. */
const Adegan: React.FC<{ nama: string; dari: number; sampai: number; children: React.ReactNode }> = ({ nama, dari, sampai, children }) => {
  const { fps } = useVideoConfig();
  const a = Math.floor(dari * fps);
  return <Sequence name={nama} from={a} durationInFrames={Math.ceil(sampai * fps) - a} layout="none">{children}</Sequence>;
};

/** Tidak menggambar apa pun sebelum font lokal siap (canvas & pengukuran teks bergantung padanya). */
const useFont = () => {
  const [siap, setSiap] = useState(false);
  const [tahan] = useState(() => delayRender('memuat font'));
  useEffect(() => { fontSiap.then(() => setSiap(true)); }, []);
  useEffect(() => { if (siap) continueRender(tahan); }, [siap, tahan]);
  return siap;
};

export const Video: React.FC<PropsVideo> = ({ efekSuara, zonaAman, periksa }) => {
  const font = useFont();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - GESER_VISUAL;
  const data = useAudioData(staticFile(AUDIO.berkas));
  // energi suara narator (dihaluskan) untuk denyut cahaya yang halus
  const suara = useMemo(() => {
    if (!data) return 0;
    let s = 0;
    for (let i = 0; i < 4; i++) {
      const f = frame - i;
      if (f < 0 || f / fps > data.durationInSeconds - 0.1) continue;
      const v = visualizeAudio({ fps, frame: f, audioData: data, numberOfSamples: 16, optimizeFor: 'speed' });
      s += Math.min(1, (v[0] + v[1] + v[2] + v[3]) * 0.9) * [0.4, 0.3, 0.2, 0.1][i];
    }
    return s;
  }, [data, frame, fps]);
  const nilai = useMemo(() => ({ t, suara }), [t, suara]);
  // kamera genggam yang sangat halus: gambar tidak pernah benar-benar diam
  const gx = 7 * noise2D('gx', t * 0.16, 0);
  const gy = 9 * noise2D('gy', t * 0.14, 3);
  const gr = 0.15 + 0.115 * noise2D('gr', t * 0.12, 7); // selalu di atas 0,03 derajat: lihat HALUS di lib/gerak.ts
  if (!font) return null;
  return (
    <Waktu.Provider value={nilai}>
      <AbsoluteFill style={{ background: '#0A1110', overflow: 'hidden' }}>
        <Langit />
        <AbsoluteFill style={{ transform: `translate(${gx.toFixed(2)}px, ${gy.toFixed(2)}px) rotate(${gr.toFixed(3)}deg)`, transformOrigin: '50% 55%' }}>
          <Debu />
          <Adegan nama="Babak 3: latar" dari={31} sampai={41.2}><Babak3Latar /></Adegan>
          <Adegan nama="Babak 5: latar ayat & napas" dari={56.9} sampai={67.4}><Babak5Latar /></Adegan>
          <Adegan nama="Babak 6: fajar 2027" dari={69.35} sampai={80.6}><Babak6Latar /></Adegan>
          <Adegan nama="Benang emas" dari={0} sampai={78.4}><Benang /></Adegan>
          <Adegan nama="Babak 1: kalender & tiga batu" dari={0} sampai={14.4}><Babak1 /></Adegan>
          <Adegan nama="Babak 2: rencana" dari={14.0} sampai={27.4}><Babak2 /></Adegan>
          <Adegan nama="Beban 1 dilepas" dari={26.9} sampai={29.0}><Lepas1 /></Adegan>
          <Adegan nama="Babak 3: omongan orang" dari={28.8} sampai={41.1}><Babak3 /></Adegan>
          <Adegan nama="Beban 2 dilepas" dari={40.5} sampai={42.5}><Lepas2 /></Adegan>
          <Adegan nama="Babak 4: menunda" dari={42.1} sampai={55.7}><Babak4 /></Adegan>
          <Adegan nama="Beban 3 dilepas" dari={55.24} sampai={56.7}><Lepas3 /></Adegan>
          <Adegan nama="Babak 5: ikhlas & syukur" dari={61.6} sampai={70.1}><Babak5 /></Adegan>
          <Adegan nama="Babak 6: harapan & CTA" dari={69.35} sampai={80.6}><Babak6 /></Adegan>
          <Adegan nama="Benang emas (kolom komentar & logo)" dari={78.4} sampai={90}><Benang /></Adegan>
          <Adegan nama="Outro ZARS" dari={79.9} sampai={90}><Outro /></Adegan>
        </AbsoluteFill>
        <Debu depan />
        <Lapisan frame={frame} />
        <JudulBeban />
        <TeksNarasi />
        <Watermark />
        {zonaAman && <ZonaAman aman={AMAN} />}
        {periksa && <Periksa frame={frame} />}
      </AbsoluteFill>
      {/* penanda babak: hanya label di timeline Remotion Studio */}
      {BABAK.map((b) => <Adegan key={b.id} nama={b.nama} dari={b.mulai} sampai={b.selesai}>{null}</Adegan>)}
      <Html5Audio src={staticFile(AUDIO.berkas)} />
      {efekSuara && EFEK.map(([d, berkas, v], i) => (
        <Sequence key={i} name={`sfx ${berkas}`} from={Math.round((d + GESER_VISUAL) * fps)} layout="none"><Html5Audio src={staticFile(`audio/sfx/${berkas}`)} volume={v} /></Sequence>
      ))}
    </Waktu.Provider>
  );
};
