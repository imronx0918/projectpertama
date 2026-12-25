import React from 'react';
import {getInputProps, Html5Audio, Sequence, staticFile} from 'remotion';
import {at, CUES, endOf, FPS, SCENES, SFX, VOICE} from '../timeline';

const gain = (db: number) => 10 ** (db / 20);

/** [berkas, detik, dB relatif terhadap puncak voice-over]. Semua waktu diambil dari CUES, jadi ikut bergeser bila timeline diubah. */
const EFFECTS: [string, number, number][] = [
  // Babak 1–2
  ['letup', CUES.timerMuncul, -25],
  ['angin-panjang', CUES.timelapseMulai - 0.1, -27],
  ['angin-pendek', CUES.masukLayar - 0.05, -25],
  ['geser', CUES.swipes[0] - 0.04, -27],
  ['geser', CUES.swipes[1] - 0.04, -27],
  ['geser', CUES.swipes[2] - 0.04, -27],
  ['gulir', CUES.swipes[3] - 0.04, -27],
  ['angin-pendek', CUES.mundurKeBadan, -29],
  ['notif', CUES.kepalaPenuh[0], -31],
  ['angin-pendek', CUES.kalenderMuncul - 0.08, -28],
  ['pasir', CUES.kalenderLuruh[0], -33],
  // Babak 3: sengaja lengang, hanya tiga penekanan
  ['langit', CUES.langitMundur[0], -31],
  ['hentak', CUES.kenaBanget, -27],
  ['mekar', CUES.bukaPanel[0] - 0.1, -31],
  ['kaca', CUES.arab.kesehatan, -30],
  ['kaca', CUES.arab.waktuLuang, -30],
  // Babak 4
  ['hentak', CUES.himpit[0], -28],
  ['hentak', CUES.himpit[1], -28],
  ...CUES.balok.map((b): [string, number, number] => ['hentak-berat', b, -27]),
  ['letup-rendah', at('kontrasNgeluh', 3) - 0.06, -29],
  ['ambruk', CUES.drop, -26],
  ['angin-panjang', at('kontrasSabtu') - 0.4, -29],
  ['kaca', CUES.duaCahaya[0], -33],
  ['kaca', CUES.duaCahaya[1], -33],
  ['mekar', CUES.sabtu - 0.5, -26],
  ['sedot', CUES.terkuras[0], -30],
  // Babak 5
  ['hitung', CUES.cincin[0], -32],
  ['kaca', CUES.sabtuTerakhir, -30],
  ['detik', CUES.digit2026[0], -28],
  ['detik', CUES.digit2026[1], -28],
  ['detik', CUES.digit2026[2], -28],
  ['kartu', CUES.tugasDatang - 0.04, -28],
  ['angin-panjang', CUES.tugasLepas, -29],
  ['ketuk', CUES.pause, -25],
  ['mekar', CUES.jendelaTerbuka[0] + 0.1, -27],
  ['udara-pagi', CUES.jendelaTerbuka[0] + 0.2, -33],
  ['ketuk', CUES.taruhHp, -24],
  ['hembus', endOf('aksiNafas') + 0.04, -31],
  ['letup', at('aksiNgobrol', 0), -32],
  ['letup-rendah', at('aksiNgobrol', 1), -32],
  ['letup', at('aksiNgobrol', 2), -32],
  ['letup-rendah', at('aksiNgobrol', 3), -32],
  ['mekar', CUES.syukur, -30],
  // Babak 6 & outro
  ['letup-rendah', CUES.polling, -29],
  ['angin-pendek', CUES.pilihanA - 0.25, -31],
  ['angin-pendek', CUES.pilihanB - 0.25, -31],
  ['ketik', CUES.komentar - 0.02, -31],
  ['letup', endOf('tutupKomentar') - 0.08, -27],
  ['mekar', CUES.logo - 0.1, -27],
  ['kaca', CUES.logo + 0.9, -31],
];

/** Voice-over utuh (playbackRate 1) + efek tipis. */
export const Suara: React.FC = () => {
  const sfx = SFX.on && getInputProps().sfx !== false;
  return (
    <>
      <Html5Audio src={staticFile(VOICE.src)} volume={gain(VOICE.gainDb)} playbackRate={1} name="Voice-over asli" />
      {sfx
        ? EFFECTS.map(([file, when, db], i) => (
            <Sequence key={i} from={Math.max(0, Math.round(when * FPS))} durationInFrames={Math.round((SCENES.outro.to - when) * FPS)} name={`SFX ${file}`} layout="none">
              <Html5Audio src={staticFile(`sfx/${file}.wav`)} volume={gain(db + 9 + SFX.gainDb)} />
            </Sequence>
          ))
        : null}
    </>
  );
};
