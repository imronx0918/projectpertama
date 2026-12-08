"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";

interface WaveDividerProps {
  flip?: boolean;
  className?: string;
  /** Variasi bentuk gelombang agar tiap pembatas tidak sama. */
  variant?: 0 | 1 | 2;
}

const PATHS: [string, string][] = [
  [
    "M0,64 C180,120 360,8 540,48 C720,88 900,140 1080,96 C1260,52 1350,40 1440,56 L1440,160 L0,160 Z",
    "M0,80 C200,30 380,110 560,72 C740,34 920,96 1100,120 C1280,144 1360,84 1440,72 L1440,160 L0,160 Z",
  ],
  [
    "M0,96 C240,40 420,140 720,92 C1020,44 1200,120 1440,80 L1440,160 L0,160 Z",
    "M0,72 C260,120 480,52 740,100 C1000,148 1220,60 1440,100 L1440,160 L0,160 Z",
  ],
  [
    "M0,40 C160,90 320,120 520,84 C760,40 980,24 1180,72 C1300,100 1380,110 1440,96 L1440,160 L0,160 Z",
    "M0,70 C180,40 360,96 560,110 C780,124 960,56 1160,48 C1300,42 1380,60 1440,72 L1440,160 L0,160 Z",
  ],
];

/**
 * Pembatas gelombang SVG melengkung antar-section yang "bernapas" pelan.
 * Isian memudar ke transparan di tepi bawah sehingga tidak ada garis potong tegas
 * di atas ornamen 3D.
 */
export function WaveDivider({ flip = false, className = "", variant = 0 }: WaveDividerProps) {
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, "");
  const [a, b] = PATHS[variant];
  const stroke = (d: string) => d.replace(/ L1440,160 L0,160 Z$/, "");
  return (
    <div
      aria-hidden
      className={`pointer-events-none relative -my-6 h-20 w-full overflow-hidden sm:-my-10 sm:h-28 ${flip ? "rotate-180" : ""} ${className}`}
    >
      <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id={`wf-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgb(var(--wave))" stopOpacity="0.75" />
            <stop offset="0.55" stopColor="rgb(var(--wave))" stopOpacity="0.35" />
            <stop offset="1" stopColor="rgb(var(--wave))" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d={b}
          fill={`url(#wf-${id})`}
          animate={reduce ? undefined : { d: [b, a, b] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d={stroke(a)}
          fill="none"
          stroke="rgb(var(--accent) / 0.45)"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          animate={reduce ? undefined : { d: [stroke(a), stroke(b), stroke(a)] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d={stroke(b)}
          fill="none"
          stroke="rgb(var(--accent-soft) / 0.6)"
          strokeWidth={1.2}
          strokeDasharray="2 10"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          transform="translate(0 14)"
          animate={reduce ? undefined : { d: [stroke(b), stroke(a), stroke(b)] }}
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>
    </div>
  );
}
