"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";

// Three.js hanya berjalan di browser → ssr:false mencegah hydration error.
// (Di App Router, `ssr: false` wajib dipanggil dari Client Component.)
const Hero3DScene = dynamic(() => import("./Hero3DScene"), {
  ssr: false,
  loading: () => <SceneSkeleton />,
});

function SceneSkeleton({ still = false }: { still?: boolean }) {
  return (
    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
      <div className={`h-32 w-32 -skew-x-12 rounded-xl bg-gradient-to-br from-zred/40 to-zorange/30 ${still ? "" : "animate-pulse"}`} />
    </div>
  );
}

/** Tanpa WebGL (GPU diblokir, mode hemat, memori penuh) Three.js melempar galat; tanpa batas ini seluruh halaman ikut mati. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <SceneSkeleton still /> : this.props.children;
  }
}

export default function Hero3DLoader(props: { primary: string; secondary: string }) {
  return (
    <SceneBoundary>
      <Hero3DScene {...props} />
    </SceneBoundary>
  );
}
