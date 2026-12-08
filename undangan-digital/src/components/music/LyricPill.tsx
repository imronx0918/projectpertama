"use client";

import { AnimatePresence, motion, useAnimationFrame } from "framer-motion";
import { Music2 } from "lucide-react";
import { useState } from "react";
import { activeLyricIndex } from "@/lib/lrc";
import { SPRING } from "@/components/ui/motion";
import { useMusic } from "./MusicProvider";

const isInstrumental = (text: string) => !text || /^[♪♫\s.~-]+$/.test(text);

/** Kapsul kaca melayang yang menyorot baris lirik aktif sesuai detik audio. */
export function LyricPill() {
  const { playing, lyrics, showLyrics, getTime } = useMusic();
  const [index, setIndex] = useState(-1);

  useAnimationFrame(() => {
    if (!playing || !lyrics.length) return;
    const next = activeLyricIndex(lyrics, getTime());
    if (next !== index) setIndex(next);
  });

  const visible = playing && showLyrics && lyrics.length > 0;
  const line = index >= 0 ? lyrics[index] : null;
  const upcoming = lyrics[index + 1];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.9 }}
          transition={SPRING}
          className="pointer-events-none fixed inset-x-0 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+5rem)] z-40 flex justify-center px-4"
          aria-live="polite"
        >
          <motion.div
            layout
            transition={SPRING}
            className="glass-strong flex min-h-[3.25rem] max-w-[min(92vw,30rem)] flex-col items-center justify-center rounded-full px-6 py-2.5 text-center"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={index}
                initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -18, filter: "blur(6px)" }}
                transition={SPRING}
                className="font-serif text-[17px] font-semibold leading-snug text-ink sm:text-lg"
              >
                {!line || isInstrumental(line.text) ? (
                  <span className="inline-flex items-center gap-2 text-accent">
                    <Music2 className="h-4 w-4" /> ♪ ♪ ♪
                  </span>
                ) : (
                  <span className="bg-gradient-to-r from-ink via-accent to-ink bg-clip-text text-transparent">
                    {line.text}
                  </span>
                )}
              </motion.p>
            </AnimatePresence>
            {upcoming && !isInstrumental(upcoming.text) && (
              <p className="mt-0.5 max-w-full truncate text-[11px] text-muted/80">{upcoming.text}</p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
