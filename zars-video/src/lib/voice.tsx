import {useAudioData} from '@remotion/media-utils';
import React, {createContext, useContext, useMemo} from 'react';
import {staticFile} from 'remotion';
import {DURATION_IN_FRAMES, FPS, VOICE} from '../timeline';
import {clamp} from './anim';
import {useT} from './time';

const Levels = createContext<Float32Array | null>(null);

/** Membaca voice-over sekali, lalu menyimpan keras-pelannya suara per frame (0–1) untuk cahaya yang ikut berdenyut. */
export const VoiceLevels: React.FC<{children: React.ReactNode}> = ({children}) => {
  const data = useAudioData(staticFile(VOICE.src));
  const levels = useMemo(() => {
    if (!data) return null;
    const wave = data.channelWaveforms[0];
    const hop = data.sampleRate / FPS;
    const rms = new Float32Array(DURATION_IN_FRAMES);
    for (let f = 0; f < rms.length; f++) {
      const a = Math.max(0, Math.floor((f - 0.5) * hop));
      const b = Math.min(wave.length, Math.floor((f + 1.5) * hop));
      let sum = 0;
      for (let i = a; i < b; i++) sum += wave[i] * wave[i];
      rms[f] = b > a ? Math.sqrt(sum / (b - a)) : 0;
    }
    const loud = [...rms].sort((x, y) => x - y)[Math.floor(VOICE.seconds * FPS * 0.95)] || 1;
    // naik cepat, turun pelan: cahayanya bernapas, bukan berkedip
    const out = new Float32Array(rms.length);
    let v = 0;
    for (let f = 0; f < rms.length; f++) {
      const target = clamp(rms[f] / loud);
      v += (target - v) * (target > v ? 0.55 : 0.16);
      out[f] = v;
    }
    return out;
  }, [data]);
  return levels ? <Levels.Provider value={levels}>{children}</Levels.Provider> : null;
};

/** Keras-pelannya suara narator saat ini, 0–1. */
export const useVoice = (): number => {
  const levels = useContext(Levels);
  const f = Math.round(useT() * FPS);
  return levels && f >= 0 && f < levels.length ? levels[f] : 0;
};
