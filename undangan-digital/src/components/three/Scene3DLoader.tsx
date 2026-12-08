"use client";

import dynamic from "next/dynamic";
import type { ThemeKey } from "@/config/themes";

const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false, loading: () => null });

/** Lapisan latar 3D tetap (fixed) di belakang seluruh konten undangan. */
export function Scene3DLayer({ theme }: { theme: ThemeKey }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <Scene3D theme={theme} />
    </div>
  );
}
