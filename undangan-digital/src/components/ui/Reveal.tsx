"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { SPRING } from "./motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  rotate?: number;
}

/** Muncul dengan pegas saat masuk layar. */
export function Reveal({ children, className, delay = 0, y = 40, x = 0, scale = 0.96, rotate = 0 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x, scale, rotate }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1, rotate: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ ...SPRING, delay }}
    >
      {children}
    </motion.div>
  );
}
