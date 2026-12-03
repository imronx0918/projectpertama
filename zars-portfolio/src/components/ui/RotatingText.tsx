"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

/** Teks berganti tiap 2,4 detik; tanpa animasi bila pengguna memilih reduced motion. */
export function RotatingText({ items, className }: { items: string[]; className?: string }) {
  const [i, setI] = useState(0);
  const still = useReducedMotion();
  useEffect(() => {
    if (items.length < 2 || still) return;
    const t = setInterval(() => setI((v) => (v + 1) % items.length), 2400);
    return () => clearInterval(t);
  }, [items.length, still]);
  if (!items.length) return null;
  return (
    <span className={className} aria-live="off">
      <span className="sr-only">{items.join(", ")}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={i} aria-hidden className="inline-block" initial={{ y: "60%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-60%", opacity: 0 }} transition={{ duration: 0.3 }}>
          {items[i % items.length]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
