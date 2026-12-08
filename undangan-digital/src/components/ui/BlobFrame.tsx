"use client";

import { motion } from "framer-motion";
import { initials } from "@/lib/format";
import { SPRING } from "./motion";

interface BlobFrameProps {
  src?: string;
  alt: string;
  className?: string;
  /** Membalik arah putaran cincin dekoratif. */
  reverse?: boolean;
}

/** Bingkai foto berbentuk blob organik yang terus bermorfosis, dengan bayangan 3D berlapis. */
export function BlobFrame({ src, alt, className = "", reverse = false }: BlobFrameProps) {
  return (
    <motion.div
      className={`relative aspect-[4/5] ${className}`}
      whileHover={{ scale: 1.03, rotate: reverse ? -2 : 2 }}
      whileTap={{ scale: 0.97 }}
      transition={SPRING}
    >
      {/* Lapisan bayangan timbul */}
      <div
        aria-hidden
        className="blob absolute inset-0 translate-x-3 translate-y-4 bg-shade/20 blur-xl"
        style={{ animationDelay: "-3s" }}
      />
      <div aria-hidden className="blob absolute -inset-3 border-2 border-dashed border-accent/40" style={{ animationDelay: "-6s", animationDirection: reverse ? "reverse" : "normal" }} />
      <div
        className="blob relative h-full w-full border-4 border-glow/70"
        style={{
          boxShadow:
            "inset 2px 2px 0 rgb(var(--highlight) / .6), 10px 16px 32px -8px rgb(var(--shadow) / .35), 22px 34px 60px -18px rgb(var(--accent) / .45)",
        }}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt} className="h-full w-full scale-105 object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-soft to-accent font-script text-7xl text-onaccent">
            {initials(alt)}
          </div>
        )}
      </div>
    </motion.div>
  );
}
