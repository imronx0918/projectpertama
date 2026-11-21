"use client";

import dynamic from "next/dynamic";

// Three.js hanya berjalan di browser → ssr:false mencegah hydration error.
// (Di App Router, `ssr: false` wajib dipanggil dari Client Component.)
const Hero3DScene = dynamic(() => import("./Hero3DScene"), {
  ssr: false,
  loading: () => <SceneSkeleton />,
});

function SceneSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
      <div className="relative h-40 w-40">
        <div className="absolute inset-0 rotate-45 rounded-2xl border border-accent/40 shadow-glow" />
        <div className="absolute inset-6 animate-pulse rounded-xl border border-accent2/40" />
        <p className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-xs text-slate-500">
          booting scene…
        </p>
      </div>
    </div>
  );
}

export default function Hero3DLoader(props: { primary: string; secondary: string }) {
  return <Hero3DScene {...props} />;
}
