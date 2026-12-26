import { useAudioData } from "@remotion/media-utils";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { staticFile } from "remotion";
import { AUDIO, FPS } from "../timeline";
import { klem, useT } from "./gerak";

const Amplop = createContext<Float32Array | null>(null);

/** Membaca volume narator per frame dari file voice-over asli (attack cepat, release lembut). */
export const PenyediaSuara: React.FC<{ children: ReactNode }> = ({ children }) => {
  const data = useAudioData(staticFile(AUDIO.berkas));
  const amplop = useMemo(() => {
    if (!data) return null;
    const pcm = data.channelWaveforms[0];
    const n = Math.ceil(data.durationInSeconds * FPS);
    const per = data.sampleRate / FPS;
    const rms = new Float32Array(n);
    for (let f = 0; f < n; f++) {
      let s = 0;
      const a = Math.floor(f * per);
      const b = Math.min(pcm.length, Math.floor((f + 1) * per));
      for (let i = a; i < b; i++) s += pcm[i] * pcm[i];
      rms[f] = Math.sqrt(s / Math.max(1, b - a));
    }
    const puncak = [...rms].sort((x, y) => x - y)[Math.floor(n * 0.95)] || 1;
    let v = 0;
    for (let f = 0; f < n; f++) {
      const x = klem(rms[f] / puncak);
      v += (x - v) * (x > v ? 0.6 : 0.16);
      rms[f] = v;
    }
    return rms;
  }, [data]);
  return <Amplop.Provider value={amplop}>{children}</Amplop.Provider>;
};

/** Volume narator 0..1 pada waktu sekarang, digeser `mundur` detik ke belakang. */
export const useSuara = () => {
  const amplop = useContext(Amplop);
  const t = useT();
  return (mundur = 0) => {
    if (!amplop) return 0;
    const x = (t - mundur) * FPS;
    if (x < 0 || x >= amplop.length - 1) return 0;
    const i = Math.floor(x);
    return amplop[i] + (amplop[i + 1] - amplop[i]) * (x - i);
  };
};
