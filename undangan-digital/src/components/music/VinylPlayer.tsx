"use client";

import { AnimatePresence, motion, useAnimationFrame, useMotionValue } from "framer-motion";
import { MicVocal, Pause, Play } from "lucide-react";
import { useRef } from "react";
import { SPRING } from "@/components/ui/motion";
import { useMusic } from "./MusicProvider";

const BARS = 5;

/** Bar equalizer: spektrum nyata dari synth, atau gerak prosedural untuk file MP3. */
function Equalizer({ playing }: { playing: boolean }) {
  const { getLevels } = useMusic();
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  useAnimationFrame((t) => {
    const levels = playing ? getLevels(BARS) : null;
    for (let i = 0; i < BARS; i++) {
      const el = refs.current[i];
      if (!el) continue;
      let v: number;
      if (!playing) v = 0.18;
      else if (levels) v = 0.18 + levels[i] * 0.82;
      else v = 0.3 + 0.7 * Math.abs(Math.sin(t / (260 + i * 70) + i * 1.3) * Math.cos(t / (410 + i * 50)));
      el.style.transform = `scaleY(${v.toFixed(3)})`;
    }
  });
  return (
    <div className="flex h-5 items-end gap-[3px]" aria-hidden>
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="block h-full w-[3px] origin-bottom rounded-full bg-gradient-to-t from-accent to-accent2 transition-transform duration-75"
          style={{ transform: "scaleY(0.18)" }}
        />
      ))}
    </div>
  );
}

/** Piringan hitam 3D mini yang berputar + equalizer + tombol lirik. */
export function VinylPlayer() {
  const { playing, toggle, title, artist, lyrics, showLyrics, setShowLyrics, source } = useMusic();
  const rotation = useMotionValue(0);
  useAnimationFrame((_, delta) => {
    if (playing) rotation.set((rotation.get() + delta * 0.12) % 360);
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, scale: 0.6 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...SPRING, delay: 0.6 }}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 z-40 flex items-center gap-2 sm:right-5"
    >
      <motion.div
        layout
        transition={SPRING}
        className="glass flex items-center gap-2.5 rounded-full py-2 pl-3.5 pr-2"
      >
        <Equalizer playing={playing} />
        <div className="hidden max-w-[150px] flex-col leading-tight sm:flex">
          <span className="truncate text-xs font-semibold text-ink">{title || "Musik Undangan"}</span>
          <span className="truncate text-[10px] text-muted">
            {source === "synth" ? "Ambient piano & chime" : artist || "Sedang diputar"}
          </span>
        </div>
        {lyrics.length > 0 && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            transition={SPRING}
            onClick={() => setShowLyrics(!showLyrics)}
            aria-pressed={showLyrics}
            aria-label={showLyrics ? "Sembunyikan lirik" : "Tampilkan lirik"}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
              showLyrics ? "bg-accent text-onaccent" : "bg-ink/5 text-muted"
            }`}
          >
            <MicVocal className="h-4 w-4" />
          </motion.button>
        )}
      </motion.div>

      <motion.button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Jeda musik" : "Putar musik"}
        whileHover={{ scale: 1.06, rotateX: 8 }}
        whileTap={{ scale: 0.9 }}
        transition={SPRING}
        className="relative h-16 w-16 shrink-0"
        style={{ perspective: 400 }}
      >
        {/* bayangan lantai */}
        <span className="absolute -bottom-1 left-1/2 h-3 w-12 -translate-x-1/2 rounded-full bg-shade/30 blur-md" />
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{
            rotate: rotation,
            rotateX: 16,
            background:
              "repeating-radial-gradient(circle at 50% 50%, #111 0px, #1c1c1c 1.5px, #0b0b0b 3px), #111",
            boxShadow:
              "inset 0 0 0 2px rgba(255,255,255,.08), inset 2px 2px 6px rgba(255,255,255,.18), 4px 8px 16px -4px rgb(var(--shadow) / .55), 10px 16px 30px -10px rgb(var(--accent) / .5)",
          }}
        >
          {/* kilau piringan */}
          <span
            className="absolute inset-0 rounded-full opacity-60"
            style={{
              background:
                "conic-gradient(from 30deg, transparent 0deg, rgba(255,255,255,.22) 40deg, transparent 80deg, transparent 180deg, rgba(255,255,255,.16) 220deg, transparent 260deg)",
            }}
          />
          {/* label tengah */}
          <span className="absolute left-1/2 top-1/2 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-accent2 to-accent shadow-inner">
            <span className="h-1.5 w-1.5 rounded-full bg-[#111]" />
          </span>
        </motion.span>
        {/* lengan jarum */}
        <motion.span
          aria-hidden
          className="absolute -right-1 -top-1 h-9 w-1.5 origin-top rounded-full bg-gradient-to-b from-glow to-muted shadow"
          animate={{ rotate: playing ? 28 : 4 }}
          transition={SPRING}
        />
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={playing ? "pause" : "play"}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={SPRING}
            className="absolute bottom-0 left-0 flex h-6 w-6 items-center justify-center rounded-full bg-glow text-ink shadow-md"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 translate-x-px" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
}
