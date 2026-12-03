"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Kartu dengan efek 3D tilt + glare mengikuti pointer (nonaktif untuk sentuh & reduced-motion). */
export function TiltCard({
  children,
  className,
  max = 9,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const reducedMotion = useReducedMotion();
  // 3D hanya untuk perangkat bermouse: di HP (WebKit) preserve-3d + overflow-hidden membuat link di dalam kartu tak bisa diketuk.
  const [fine, setFine] = useState(false);
  useEffect(
    () =>
      setFine(window.matchMedia("(hover: hover) and (pointer: fine)").matches),
    [],
  );
  const reduce = reducedMotion || !fine;
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 220, damping: 22, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const glareX = useTransform(px, (v) => `${v * 100}%`);
  const glareY = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(420px circle at ${glareX} ${glareY}, rgb(var(--accent) / 0.16), transparent 45%)`;

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  }
  function onLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <div style={reduce ? undefined : { perspective: 1000 }} className="h-full">
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={
          reduce
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className={cn("group relative h-full", !reduce && "[&>*]:[transform:translateZ(24px)]", className)}
      >
        {children}
        {!reduce && (
          <motion.div
            aria-hidden
            style={{ background: glare }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
      </motion.div>
    </div>
  );
}
