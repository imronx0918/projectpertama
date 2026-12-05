import path from "node:path";
import type { NextConfig } from "next";

const midtrans = "https://app.midtrans.com https://app.sandbox.midtrans.com https://api.midtrans.com https://api.sandbox.midtrans.com";

// 'unsafe-inline' tetap perlu untuk skrip inline Next.js (tanpa nonce) dan style inline; shortcut: pakai nonce lewat middleware bila ingin CSP lebih ketat.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${midtrans}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  `connect-src 'self' ${midtrans}`,
  `frame-src https://www.youtube-nocookie.com https://maps.google.com https://www.google.com ${midtrans}`,
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  `form-action 'self' ${midtrans}`,
  "upgrade-insecure-requests",
].join("; ");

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
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self), usb=(), interest-cohort=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;
