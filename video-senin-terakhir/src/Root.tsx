import React from 'react';
import {Composition, staticFile} from 'remotion';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {Suara} from './components/Suara';
import {LEBAR, TINGGI} from './theme';
import {FPS, MINIMAL_DETIK, TOTAL_DETIK, TOTAL_FRAME} from './timeline';
import {Video, type VideoProps} from './Video';

const bawaan: VideoProps = {sfx: true, zonaAman: false};

/** Durasi dibaca langsung dari file audio asli: voice-over tidak akan pernah terpotong. */
const durasi = async () => {
  const audio = await getAudioDurationInSeconds(staticFile('voice-over.mp3'));
  return {durationInFrames: Math.ceil(Math.max(MINIMAL_DETIK, TOTAL_DETIK, audio + 3.5) * FPS)};
};

export const Root: React.FC = () => (
  <>
    <Composition id="SeninTerakhir" component={Video} width={LEBAR} height={TINGGI} fps={FPS} durationInFrames={TOTAL_FRAME} defaultProps={bawaan} calculateMetadata={durasi} />
    {/* trek suara tanpa gambar, supaya audio bisa dirender terpisah dengan cepat (scripts/render.mjs) */}
    <Composition id="Suara" component={Suara} width={16} height={16} fps={FPS} durationInFrames={TOTAL_FRAME} defaultProps={{sfx: true}} calculateMetadata={durasi} />
  </>
);
