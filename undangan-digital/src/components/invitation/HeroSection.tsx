"use client";

import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { SPRING } from "@/components/ui/motion";
import { formatLongDate } from "@/lib/format";

interface HeroProps {
  groom: string;
  bride: string;
  date: string;
  hashtag: string;
}

export function HeroSection({ groom, bride, date, hashtag }: HeroProps) {
  return (
    <section className="relative flex min-h-[100svh] flex-col items-center justify-end px-6 pb-20 text-center">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={SPRING}
        className="relative flex flex-col items-center"
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.5em] text-muted">Kami Menikah</span>
        <h1 className="mt-3 whitespace-nowrap font-script text-[clamp(2.9rem,15vw,6rem)] leading-none text-ink">
          {groom}
          <span className="px-2 text-accent sm:px-4">&amp;</span>
          {bride}
        </h1>
        <div className="glass mt-6 rounded-full px-6 py-2.5">
          <p className="font-serif text-lg font-semibold text-ink">{formatLongDate(date)}</p>
        </div>
        {hashtag && <p className="mt-4 text-sm font-semibold tracking-wide text-accent">{hashtag}</p>}
      </motion.div>
      <motion.a
        href="#mempelai"
        aria-label="Gulir ke bawah"
        className="mt-10 flex h-12 w-8 items-start justify-center rounded-full border-2 border-ink/25 p-1.5"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <ChevronDown className="h-4 w-4 text-ink/60" />
      </motion.a>
    </section>
  );
}
