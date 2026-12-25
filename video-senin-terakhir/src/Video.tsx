import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Atmosfer, Grain} from './components/Atmosfer';
import {Suara} from './components/Suara';
import {Watermark} from './components/Watermark';
import {ZonaAman} from './components/ZonaAman';
import {Babak} from './lib/waktu';
import {S1Hook} from './scenes/S1Hook';
import {S2Blues} from './scenes/S2Blues';
import {S3Gerbang} from './scenes/S3Gerbang';
import {S3Hadis} from './scenes/S3Hadis';
import {S3Istimewa} from './scenes/S3Istimewa';
import {S4Perspektif} from './scenes/S4Perspektif';
import {S5Langkah} from './scenes/S5Langkah';
import {S6Penutup} from './scenes/S6Penutup';
import {BABAK} from './timeline';

export type VideoProps = {
  /** lapisan efek suara tipis; false = voice-over saja */
  sfx: boolean;
  /** tampilkan bingkai safe zone TikTok saat menyunting */
  zonaAman: boolean;
};

export const Video: React.FC<VideoProps> = ({sfx, zonaAman}) => (
  <AbsoluteFill>
    <Atmosfer />
    <Babak {...BABAK.hook}><S1Hook /></Babak>
    <Babak {...BABAK.blues}><S2Blues /></Babak>
    <Babak {...BABAK.hadis}><S3Hadis /></Babak>
    <Babak {...BABAK.gerbang}><S3Gerbang /></Babak>
    <Babak {...BABAK.istimewa}><S3Istimewa /></Babak>
    <Babak {...BABAK.perspektif}><S4Perspektif /></Babak>
    <Babak {...BABAK.langkah}><S5Langkah /></Babak>
    <Babak {...BABAK.penutup}><S6Penutup /></Babak>
    <Watermark />
    <Grain />
    {zonaAman ? <ZonaAman /> : null}
    <Suara sfx={sfx} />
  </AbsoluteFill>
);
