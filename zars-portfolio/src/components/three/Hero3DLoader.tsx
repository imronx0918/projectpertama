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
      <div className="h-32 w-32 animate-pulse -skew-x-12 rounded-xl bg-gradient-to-br from-zred/40 to-zorange/30" />
    </div>
  );
}

export default function Hero3DLoader(props: { primary: string; secondary: string }) {
  return <Hero3DScene {...props} />;
}
