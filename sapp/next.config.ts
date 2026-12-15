import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Pasang di sub-path aplikasi utama: NEXT_PUBLIC_BASE_PATH="/perangkat-ajar" (lihat INTEGRATION.md).
  basePath: process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/+$/, "") || undefined,
  reactStrictMode: true,
  outputFileTracingRoot: path.resolve(__dirname),
  // ESLint tidak dipasang; type-checking tetap dijalankan saat build (lihat `npm run typecheck`).
  eslint: { ignoreDuringBuilds: true },
  serverExternalPackages: ["@prisma/client", "docx", "jszip"],
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
