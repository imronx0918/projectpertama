import { createContext, useContext } from 'react';

/** Waktu absolut (detik) + energi suara narator (0..1) untuk frame ini. */
export const Waktu = createContext<{ t: number; suara: number }>({ t: 0, suara: 0 });
export const useT = () => useContext(Waktu).t;
export const useSuara = () => useContext(Waktu).suara;
