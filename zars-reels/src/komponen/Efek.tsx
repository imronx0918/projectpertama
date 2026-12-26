import { Audio, Sequence, staticFile } from "remotion";
import { jendela } from "../lib/gerak";
import { AMBIEN, CUE, FPS, SFX } from "../timeline";

/** Lapisan efek suara; voice-over tidak disentuh dan tetap diputar penuh di Video.tsx. */
export const Efek: React.FC = () => {
  if (!SFX.aktif) return null;
  return (
    <>
      {AMBIEN.map((a) => {
        const lama = a.selesai - a.mulai;
        return (
          <Sequence key={a.mulai} name={a.berkas} layout="none" from={Math.round(a.mulai * FPS)} durationInFrames={Math.round(lama * FPS)}>
            <Audio
              src={staticFile(`sfx/${a.berkas}`)}
              loop
              loopVolumeCurveBehavior="extend"
              volume={(f) => a.volume * SFX.volume * Math.max(0, jendela(f / FPS, 0, lama, a.masuk, a.keluar))}
            />
          </Sequence>
        );
      })}
      {CUE.map(([detik, berkas, volume], i) => (
        <Sequence key={i} name={berkas} layout="none" from={Math.round(detik * FPS)}>
          <Audio src={staticFile(`sfx/${berkas}.wav`)} volume={volume * SFX.volume} />
        </Sequence>
      ))}
    </>
  );
};
