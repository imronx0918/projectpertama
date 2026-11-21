import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1.25rem", screens: { "2xl": "1240px" } },
    extend: {
      colors: {
        // Primer (dominan gelap)
        obsidian: "#090D16", // Deep Obsidian — background utama
        ink: "#111827", // Slate Dark — container/section sekunder
        // Sekunder (terang & kontras)
        crisp: "#F8FAFC", // Crisp White — teks utama & panel terang admin
        // Aksen dinamis: default Electric Cyan #38BDF8 & Emerald #10B981,
        // dapat diubah dari /admin/profile (CSS variable --accent / --accent-2).
        accent: "rgb(var(--accent) / <alpha-value>)",
        accent2: "rgb(var(--accent-2) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgb(var(--accent) / 0.35), 0 0 28px -6px rgb(var(--accent) / 0.55)",
        "glow-sm": "0 0 16px -4px rgb(var(--accent) / 0.6)",
        "glow-emerald": "0 0 0 1px rgb(var(--accent-2) / 0.35), 0 0 28px -6px rgb(var(--accent-2) / 0.5)",
      },
      backgroundImage: {
        grid: "linear-gradient(to right, rgb(148 163 184 / 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgb(148 163 184 / 0.07) 1px, transparent 1px)",
      },
      keyframes: {
        "pulse-ring": {
          "0%": { transform: "scale(0.8)", opacity: "0.8" },
          "100%": { transform: "scale(2.2)", opacity: "0" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 1.6s cubic-bezier(0.2, 0.6, 0.4, 1) infinite",
        scan: "scan 6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
