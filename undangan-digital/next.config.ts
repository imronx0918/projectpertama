import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingRoot: path.resolve(__dirname),
  // ESLint tidak dipasang di proyek ini; pemeriksaan tipe tetap dijalankan saat build.
  eslint: { ignoreDuringBuilds: true },
  async rewrites() {
    return {
      // Next.js hanya menyajikan isi /public yang sudah ada saat build.
      // File yang di-upload setelah build dilayani oleh /api/media sebagai fallback.
      fallback: [{ source: "/uploads/:path*", destination: "/api/media/:path*" }],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
