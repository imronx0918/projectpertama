import type { ReactNode } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Babak1Hook } from "./babak/Babak1Hook";
import { Babak2Pertanyaan } from "./babak/Babak2Pertanyaan";
import { Babak3Muhasabah } from "./babak/Babak3Muhasabah";
import { Babak4Gelas } from "./babak/Babak4Gelas";
import { Babak5SatuDulu } from "./babak/Babak5SatuDulu";
import { Babak6Penutup } from "./babak/Babak6Penutup";
import { Efek } from "./komponen/Efek";
import { Kepala } from "./komponen/Kepala";
import { Grain, Latar } from "./komponen/Latar";
import { Outro } from "./komponen/Outro";
import { Watermark } from "./komponen/Watermark";
import { MulaiScene } from "./lib/gerak";
import { PenyediaSuara } from "./lib/suara";
import { W } from "./tema";
import { AUDIO, BABAK, FPS } from "./timeline";

const Adegan: React.FC<{ babak: (typeof BABAK)[keyof typeof BABAK]; children: ReactNode }> = ({ babak, children }) => {
  const dari = Math.round(babak.mulai * FPS);
  return (
    <Sequence name={babak.nama} from={dari} durationInFrames={Math.round(babak.selesai * FPS) - dari}>
      <MulaiScene.Provider value={dari / FPS}>{children}</MulaiScene.Provider>
    </Sequence>
  );
};

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: W.tinta }}>
    <PenyediaSuara>
      <Latar />
      <Adegan babak={BABAK.hook}>
        <Babak1Hook />
      </Adegan>
      <Adegan babak={BABAK.tanya}>
        <Babak2Pertanyaan />
      </Adegan>
      <Adegan babak={BABAK.muhasabah}>
        <Babak3Muhasabah />
      </Adegan>
      <Adegan babak={BABAK.gelas}>
        <Babak4Gelas />
      </Adegan>
      <Adegan babak={BABAK.satu}>
        <Babak5SatuDulu />
      </Adegan>
      <Adegan babak={BABAK.penutup}>
        <Babak6Penutup />
      </Adegan>
      <Outro />
      <Kepala />
      <Watermark />
      <Grain />
    </PenyediaSuara>
    <Audio src={staticFile(AUDIO.berkas)} volume={AUDIO.volume} />
    <Efek />
  </AbsoluteFill>
);
