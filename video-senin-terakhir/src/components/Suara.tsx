import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {EFEK, PUNCAK, UDARA_DB} from '../suara';
import {FPS, SFX_VOLUME, VO_GAIN_DB} from '../timeline';

const desibel = (db: number) => 10 ** (db / 20);

/** Voice-over asli diputar utuh dari detik 0 dengan kecepatan 1; SFX hanya lapisan tipis di bawahnya. */
export const Suara: React.FC<{sfx: boolean}> = ({sfx}) => (
  <>
    <Audio src={staticFile('voice-over.mp3')} playbackRate={1} volume={desibel(VO_GAIN_DB)} useWebAudioApi />
    {sfx && SFX_VOLUME > 0 ? (
      <>
        <Audio src={staticFile('sfx/udara.mp3')} volume={desibel(UDARA_DB) * SFX_VOLUME} />
        {EFEK.map(([nama, detik, db], i) => (
          <Sequence key={i} name={`sfx · ${nama}`} from={Math.round((detik - PUNCAK[nama]) * FPS)} layout="none">
            <Audio src={staticFile(`sfx/${nama}.wav`)} volume={desibel(db) * SFX_VOLUME} />
          </Sequence>
        ))}
      </>
    ) : null}
  </>
);
