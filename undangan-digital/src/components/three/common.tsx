"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { interaction } from "./interaction";

/** Setengah lebar/tinggi area pandang pada z = 0 (kamera ±10 unit, fov 42°). */
export function useHalfView() {
  const size = useThree((s) => s.size);
  const halfH = 10 * Math.tan(THREE.MathUtils.degToRad(21));
  const aspect = size.width / Math.max(1, size.height);
  return { halfW: halfH * aspect, halfH, aspect, mobile: aspect < 0.8 };
}

/** Faktor transisi 0..1 dari sampul/hero menuju sisa halaman (dipakai ornamen utama). */
export function heroProgress(): number {
  return THREE.MathUtils.smoothstep(interaction.scroll, 0, 0.16);
}

interface HeroAnchorProps {
  children: ReactNode;
  /** Posisi saat di sampul/hero (pecahan lebar/tinggi layar). */
  from: [number, number, number];
  /** Posisi saat halaman di-scroll (menepi ke sudut). */
  to: [number, number, number];
  scaleFrom?: number;
  scaleTo?: number;
}

/**
 * Ornamen utama (cincin / gunungan) menepi ke sudut atas secara halus
 * saat tamu mulai menggulir, agar konten tetap terbaca.
 */
export function HeroAnchor({ children, from, to, scaleFrom = 1, scaleTo = 0.55 }: HeroAnchorProps) {
  const ref = useRef<THREE.Group>(null);
  const { halfW, halfH, mobile } = useHalfView();
  const base = mobile ? 0.72 : 1;
  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    const p = heroProgress();
    const tx = THREE.MathUtils.lerp(from[0], to[0], p) * halfW;
    const ty = THREE.MathUtils.lerp(from[1], to[1], p) * halfH;
    const tz = THREE.MathUtils.lerp(from[2], to[2], p);
    const ts = THREE.MathUtils.lerp(scaleFrom, scaleTo, p) * base;
    g.position.x = THREE.MathUtils.damp(g.position.x, tx + interaction.pointerX * 0.25, 3, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, ty + interaction.pointerY * 0.2, 3, delta);
    g.position.z = THREE.MathUtils.damp(g.position.z, tz, 3, delta);
    const s = THREE.MathUtils.damp(g.scale.x, ts, 3, delta);
    g.scale.setScalar(s);
  });
  return <group ref={ref}>{children}</group>;
}
