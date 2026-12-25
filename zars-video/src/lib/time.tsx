import React, {createContext, useContext} from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {FPS, SCENES, SceneId} from '../timeline';

const Offset = createContext(0);

/** Detik global sejak awal video, sama dengan detik di voice-over. */
export const useT = () => (useCurrentFrame() + useContext(Offset)) / FPS;

export const Scene: React.FC<{id: SceneId; children: React.ReactNode}> = ({id, children}) => {
  const {from, to, label} = SCENES[id];
  const f0 = Math.max(0, Math.round(from * FPS));
  const f1 = Math.round(to * FPS);
  return (
    <Sequence from={f0} durationInFrames={f1 - f0} name={label}>
      <Offset.Provider value={f0}>{children}</Offset.Provider>
    </Sequence>
  );
};
