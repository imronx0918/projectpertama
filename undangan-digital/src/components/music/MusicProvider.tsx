"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { parseLrc, type LyricLine } from "@/lib/lrc";
import { AmbientSynth } from "./synth";

type Source = "file" | "synth" | null;

interface MusicContextValue {
  playing: boolean;
  source: Source;
  title: string;
  artist: string;
  lyrics: LyricLine[];
  showLyrics: boolean;
  setShowLyrics: (v: boolean) => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  /** Detik lagu saat ini (dibaca per frame oleh lirik & equalizer, tanpa render ulang). */
  getTime: () => number;
  /** Data spektrum 0..1 untuk visualizer (null bila tidak tersedia). */
  getLevels: (bins: number) => number[] | null;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function useMusic(): MusicContextValue {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error("useMusic harus dipakai di dalam <MusicProvider>");
  return ctx;
}

interface MusicProviderProps {
  children: ReactNode;
  src: string;
  title: string;
  artist: string;
  lrc: string;
}

export function MusicProvider({ children, src, title, artist, lrc }: MusicProviderProps) {
  const [playing, setPlaying] = useState(false);
  const [source, setSource] = useState<Source>(null);
  const [showLyrics, setShowLyrics] = useState(true);
  const lyrics = useMemo(() => parseLrc(lrc), [lrc]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<AmbientSynth | null>(null);
  const sourceRef = useRef<Source>(null);
  const fileFailed = useRef(!src);
  const wantPlay = useRef(false);
  const freqBuf = useRef<Uint8Array<ArrayBuffer> | null>(null);

  // Panjang loop lirik untuk synth (lagu synth tidak memiliki akhir).
  const loopLength = useMemo(() => {
    const last = lyrics.length ? lyrics[lyrics.length - 1].time : 0;
    return Math.max(60, last + 10);
  }, [lyrics]);

  const startSynth = useCallback(() => {
    try {
      if (!synthRef.current) synthRef.current = new AmbientSynth();
      sourceRef.current = "synth";
      setSource("synth");
      setPlaying(true);
      synthRef.current.start().catch(() => setPlaying(false));
    } catch (err) {
      console.warn("Web Audio tidak tersedia:", err);
      setPlaying(false);
    }
  }, []);

  const play = useCallback(() => {
    wantPlay.current = true;
    if (fileFailed.current || sourceRef.current === "synth") {
      startSynth();
      return;
    }
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.preload = "auto";
      audio.loop = true;
      audio.src = src;
      audio.addEventListener("error", () => {
        // File 404 / format rusak / CORS → beralih ke synth tanpa membuat tombol bisu.
        fileFailed.current = true;
        if (wantPlay.current) startSynth();
      });
      audioRef.current = audio;
    }
    sourceRef.current = "file";
    setSource("file");
    setPlaying(true);
    audio.play().catch((err: unknown) => {
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        // Browser menolak autoplay: tunggu tamu menekan tombol vinyl.
        wantPlay.current = false;
        setPlaying(false);
        return;
      }
      if (err instanceof DOMException && err.name === "AbortError") return;
      fileFailed.current = true;
      startSynth();
    });
  }, [src, startSynth]);

  const pause = useCallback(() => {
    wantPlay.current = false;
    setPlaying(false);
    audioRef.current?.pause();
    synthRef.current?.pause().catch(() => undefined);
  }, []);

  const toggle = useCallback(() => (wantPlay.current ? pause() : play()), [pause, play]);

  const getTime = useCallback(() => {
    if (sourceRef.current === "file" && audioRef.current) return audioRef.current.currentTime;
    if (sourceRef.current === "synth" && synthRef.current) return synthRef.current.time % loopLength;
    return 0;
  }, [loopLength]);

  const getLevels = useCallback((bins: number) => {
    const synth = synthRef.current;
    if (sourceRef.current !== "synth" || !synth) return null;
    const analyser = synth.analyser;
    if (!freqBuf.current || freqBuf.current.length !== analyser.frequencyBinCount) {
      freqBuf.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    }
    analyser.getByteFrequencyData(freqBuf.current);
    const data = freqBuf.current;
    const out: number[] = [];
    const usable = Math.floor(data.length * 0.7);
    for (let i = 0; i < bins; i++) {
      const start = Math.floor((i / bins) * usable);
      const end = Math.max(start + 1, Math.floor(((i + 1) / bins) * usable));
      let sum = 0;
      for (let j = start; j < end; j++) sum += data[j];
      out.push(Math.min(1, sum / (end - start) / 200));
    }
    return out;
  }, []);

  // Jeda saat tab disembunyikan, lanjut saat kembali (hemat baterai & sopan).
  useEffect(() => {
    let resumeOnShow = false;
    const onVisibility = () => {
      if (document.hidden && wantPlay.current) {
        resumeOnShow = true;
        audioRef.current?.pause();
        synthRef.current?.pause().catch(() => undefined);
      } else if (!document.hidden && resumeOnShow) {
        resumeOnShow = false;
        if (sourceRef.current === "file") audioRef.current?.play().catch(() => undefined);
        else synthRef.current?.start().catch(() => undefined);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      synthRef.current?.dispose().catch(() => undefined);
    },
    [],
  );

  const value = useMemo<MusicContextValue>(
    () => ({
      playing,
      source,
      title,
      artist,
      lyrics,
      showLyrics,
      setShowLyrics,
      play,
      pause,
      toggle,
      getTime,
      getLevels,
    }),
    [playing, source, title, artist, lyrics, showLyrics, play, pause, toggle, getTime, getLevels],
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}
