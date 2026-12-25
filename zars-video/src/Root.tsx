import React from 'react';
import {Composition} from 'remotion';
import {DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH} from './timeline';
import {SabtuTerakhir} from './Video';

export const Root: React.FC = () => (
  <Composition
    id="SabtuTerakhir"
    component={SabtuTerakhir}
    durationInFrames={DURATION_IN_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
