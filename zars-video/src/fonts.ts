import {loadFont} from '@remotion/fonts';
import {continueRender, delayRender, staticFile} from 'remotion';
import {useEffect, useState} from 'react';

const latin = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const arabic = 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC';

/** Font disimpan lokal (public/fonts) supaya render tidak bergantung pada internet. */
const ready = Promise.all([
  loadFont({family: 'Plus Jakarta Sans', url: staticFile('fonts/plus-jakarta-sans-latin-wght-normal.woff2'), weight: '200 800', unicodeRange: latin}),
  loadFont({family: 'Amiri', url: staticFile('fonts/amiri-arabic-400-normal.woff2'), weight: '400', unicodeRange: arabic}),
  loadFont({family: 'Amiri', url: staticFile('fonts/amiri-arabic-700-normal.woff2'), weight: '700', unicodeRange: arabic}),
  loadFont({family: 'Amiri', url: staticFile('fonts/amiri-latin-400-normal.woff2'), weight: '400', unicodeRange: latin}),
  loadFont({family: 'Amiri', url: staticFile('fonts/amiri-latin-400-italic.woff2'), weight: '400', style: 'italic', unicodeRange: latin}),
]);

/** Kanvas (kalender yang luruh) menggambar teks sendiri, jadi scene baru dipasang setelah font siap. */
export const useFontsReady = (): boolean => {
  const [done, setDone] = useState(false);
  const [handle] = useState(() => delayRender('Memuat font'));
  useEffect(() => {
    ready.then(() => {
      setDone(true);
      continueRender(handle);
    });
  }, [handle]);
  return done;
};
