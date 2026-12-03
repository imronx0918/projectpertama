import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingRoot: path.resolve(__dirname),
  reactStrictMode: true,
  async rewrites() {
    return {
      // Next.js hanya menyajikan file di /public yang ada saat build.
      // File yang di-upload setelah build dilayani oleh /api/media (fallback),
      // sedangkan di produksi Nginx menyajikan /uploads langsung dari disk.
      fallback: [{ source: "/uploads/:path*", destination: "/api/media/:path*" }],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
