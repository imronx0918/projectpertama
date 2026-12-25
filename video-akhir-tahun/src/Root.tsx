import { getAudioDurationInSeconds } from '@remotion/media-utils';
import React from 'react';
import { type CalculateMetadataFunction, Composition, staticFile } from 'remotion';
import './lib/tema';
import { AUDIO, DURASI_MINIMAL, FPS, LEBAR, OUTRO_DETIK, TINGGI } from './timeline';
import { Video, type PropsVideo } from './Video';

/** Durasi total dihitung dari file audio asli + outro, minimal 65 detik. */
const hitung: CalculateMetadataFunction<PropsVideo> = async () => {
  const audio = await getAudioDurationInSeconds(staticFile(AUDIO.berkas));
  return { durationInFrames: Math.ceil(Math.max(DURASI_MINIMAL, audio + OUTRO_DETIK) * FPS) };
};

export const Root: React.FC = () => (
  <Composition
    id="TigaBeban"
    component={Video}
    width={LEBAR}
    height={TINGGI}
    fps={FPS}
    durationInFrames={Math.ceil((AUDIO.durasi + OUTRO_DETIK) * FPS)}
    defaultProps={{ efekSuara: true, zonaAman: false, periksa: false }}
    calculateMetadata={hitung}
  />
);
