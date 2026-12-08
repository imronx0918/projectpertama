"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { Heart } from "lucide-react";
import { useMemo, useRef } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TiltCard } from "@/components/ui/TiltCard";
import { SPRING, SPRING_TILT } from "@/components/ui/motion";
import type { StoryItem } from "@/lib/types";

/** Buat jalur SVG berkelok melewati titik-titik milestone (koordinat persen). */
function windingPath(xs: [number, number], rows: number): string {
  const H = 100;
  let d = `M 50 0 C 50 ${H * 0.25} ${xs[0]} ${H * 0.25} ${xs[0]} ${H * 0.5}`;
  for (let i = 1; i < rows; i++) {
    const px = xs[(i - 1) % 2];
    const nx = xs[i % 2];
    const py = (i - 1) * H + H * 0.5;
    const ny = i * H + H * 0.5;
    d += ` C ${px} ${py + H * 0.55} ${nx} ${ny - H * 0.55} ${nx} ${ny}`;
  }
  const lx = xs[(rows - 1) % 2];
  const ly = (rows - 1) * H + H * 0.5;
  d += ` C ${lx} ${ly + H * 0.3} 50 ${rows * H - H * 0.25} 50 ${rows * H}`;
  return d;
}

const MOBILE_X: [number, number] = [9, 21];
const DESKTOP_X: [number, number] = [42, 58];

function PathSvg({ xs, rows, progress, className }: { xs: [number, number]; rows: number; progress: ReturnType<typeof useSpring>; className: string }) {
  const d = useMemo(() => windingPath(xs, rows), [xs, rows]);
  return (
    <svg
      viewBox={`0 0 100 ${rows * 100}`}
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden
    >
      <path
        d={d}
        fill="none"
        stroke="rgb(var(--ink) / 0.15)"
        strokeWidth={2}
        strokeDasharray="2 8"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <motion.path
        d={d}
        fill="none"
        stroke="rgb(var(--accent))"
        strokeWidth={3.5}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        style={{ pathLength: progress }}
      />
    </svg>
  );
}

export function LoveStorySection({ stories }: { stories: StoryItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.55"] });
  const progress = useSpring(scrollYProgress, SPRING_TILT);
  if (!stories.length) return null;
  const rows = stories.length;

  return (
    <section id="kisah" className="relative mx-auto max-w-4xl px-5 py-20">
      <SectionHeading eyebrow="Our Journey" title="Alur Kisah Kami" subtitle="Setiap langkah kecil yang membawa kami ke hari ini" />
      <div ref={ref} className="relative grid" style={{ gridTemplateRows: `repeat(${rows}, minmax(15rem, 1fr))` }}>
        <PathSvg xs={MOBILE_X} rows={rows} progress={progress} className="md:hidden" />
        <PathSvg xs={DESKTOP_X} rows={rows} progress={progress} className="hidden md:block" />

        {stories.map((story, i) => {
          const even = i % 2 === 0;
          return (
            <div key={story.id} className="relative flex items-center py-6">
              {/* Titik milestone yang membal */}
              <div
                className={`absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 ${
                  even ? "left-[9%] md:left-[42%]" : "left-[21%] md:left-[58%]"
                }`}
              >
                <motion.span
                  className="block"
                  initial={{ scale: 0, rotate: -90 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  viewport={{ once: true, amount: 0.8 }}
                  transition={{ ...SPRING, damping: 8 }}
                >
                <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-accent2 to-accent text-onaccent shadow-[inset_2px_2px_0_rgb(var(--highlight)/.6),4px_8px_18px_-4px_rgb(var(--accent)/.7)]">
                  <span className="absolute inset-0 animate-ping rounded-full bg-accent/30 [animation-duration:3s]" />
                  <Heart className="relative h-4 w-4 fill-current" />
                </span>
                </motion.span>
              </div>

              <motion.div
                className={`w-full pl-[30%] md:w-[38%] md:pl-0 ${even ? "md:mr-auto md:text-right" : "md:ml-auto"}`}
                initial={{ opacity: 0, x: even ? -50 : 50, y: 30, rotate: even ? -3 : 3 }}
                whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={SPRING}
              >
                <TiltCard max={8}>
                  <div className={`glass p-5 ${even ? "rounded-[2rem_0.9rem_2rem_2rem]" : "rounded-[0.9rem_2rem_2rem_2rem]"}`}>
                    <span className="inline-block rounded-full bg-accent/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-accent">
                      {story.dateLabel}
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-ink">{story.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{story.description}</p>
                  </div>
                </TiltCard>
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
