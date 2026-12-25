import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import {Grain} from './components/Atmosphere';
import {Watermark} from './components/Brand';
import {CekTataLetak} from './components/CekTataLetak';
import {Suara} from './components/Suara';
import {useFontsReady} from './fonts';
import {Scene} from './lib/time';
import {VoiceLevels} from './lib/voice';
import {Hook} from './scenes/01-Hook';
import {Scroll} from './scenes/02-Scroll';
import {Hadis} from './scenes/03-Hadis';
import {Kontras} from './scenes/04-Kontras';
import {Resolusi} from './scenes/05-Resolusi';
import {Penutup} from './scenes/06-Penutup';
import {Outro} from './scenes/07-Outro';
import {C} from './theme';
import {SCENES} from './timeline';

export const SabtuTerakhir: React.FC = () => {
  const ready = useFontsReady();
  // dipakai saat hanya butuh trek audio, misalnya untuk mengganti suara tanpa merender gambar lagi
  if (getInputProps().hanyaSuara) return <Suara />;
  return (
    <AbsoluteFill style={{backgroundColor: C.night}}>
      <Suara />
      {ready ? (
        <VoiceLevels>
          <Scene id="hook"><Hook /></Scene>
          <Scene id="scroll"><Scroll /></Scene>
          <Scene id="hadis"><Hadis /></Scene>
          <Scene id="kontras"><Kontras /></Scene>
          <Scene id="resolusi"><Resolusi /></Scene>
          <Scene id="penutup"><Penutup /></Scene>
          <Scene id="outro"><Outro /></Scene>
          <Watermark until={SCENES.outro.from} />
          <Grain />
          {getInputProps().cek ? <CekTataLetak /> : null}
        </VoiceLevels>
      ) : null}
    </AbsoluteFill>
  );
};
