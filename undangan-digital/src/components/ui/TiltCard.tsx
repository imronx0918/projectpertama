"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { SPRING, SPRING_TILT } from "./motion";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Derajat kemiringan maksimum. */
  max?: number;
  /** Tampilkan kilau cahaya yang mengikuti jari/kursor. */
  glare?: boolean;
  as?: "div" | "article";
}

/**
 * Kartu dengan efek 3D tilt (rotateX/rotateY) berbasis pegas.
 * Bekerja dengan hover kursor maupun sentuhan jari di HP (pointer events).
 */
export function TiltCard({ children, className = "", max = 10, glare = true, as = "div" }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), SPRING_TILT);
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), SPRING_TILT);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glareBg = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgb(var(--highlight) / 0.35), transparent 55%)`;
  const glareOpacity = useSpring(0, SPRING_TILT);

  const update = (e: PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    px.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
    py.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
    glareOpacity.set(0);
  };

  const Comp = as === "article" ? motion.article : motion.div;

  return (
    <div style={{ perspective: 1100 }} className="h-full">
      <Comp
        ref={ref}
        onPointerMove={update}
        onPointerEnter={(e) => {
          update(e);
          glareOpacity.set(1);
        }}
        onPointerDown={(e) => {
          update(e);
          glareOpacity.set(1);
        }}
        onPointerLeave={reset}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse") reset();
        }}
        onPointerCancel={reset}
        whileTap={{ scale: 0.985 }}
        transition={SPRING}
        style={{ rotateX: rx, rotateY: ry }}
        className={`relative h-full ${className}`}
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-overlay"
            style={{ background: glareBg, opacity: glareOpacity }}
          />
        )}
      </Comp>
    </div>
  );
}
