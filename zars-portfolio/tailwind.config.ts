import type { Config } from "tailwindcss";

const config: Config = {
  future: { hoverOnlyWhenSupported: true },
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1.25rem", screens: { "2xl": "1240px" } },
    extend: {
      colors: {
        // Palet logo ZARS
        zred: "#E62129",
        zorange: "#F08519",
        zink: "#1D1819",
        zbg: "#120E0F",
        // Nama lama dipertahankan agar komponen yang ada ikut palet baru
        obsidian: "#120E0F", // latar utama (hitam hangat)
        ink: "#1D1819", // container/section sekunder
        crisp: "#FBF7F5", // teks utama
        // Netral hangat menggantikan slate (biru dingin) di seluruh situs publik & admin
        slate: {
          50: "#faf8f7", 100: "#f4f0ee", 200: "#e8e1de", 300: "#d6ccc8", 400: "#a99d98",
          500: "#7f726d", 600: "#5f5450", 700: "#463d3a", 800: "#2e2725", 900: "#211b1a", 950: "#160f0f",
        },
        // Aksen dinamis: bawaan merah #E62129 & oranye #F08519 (logo), bisa diubah dari /admin/profile.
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
        // Running text pengumuman (konten digandakan, geser setengah lebar)
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 1.6s cubic-bezier(0.2, 0.6, 0.4, 1) infinite",
        scan: "scan 6s linear infinite",
        marquee: "marquee 45s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
