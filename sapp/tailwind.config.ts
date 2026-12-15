import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  future: { hoverOnlyWhenSupported: true },
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: v("--paper"),
        surface: v("--surface"),
        sunken: v("--sunken"),
        ink: v("--ink"),
        muted: v("--muted"),
        line: v("--line"),
        accent: v("--accent"),
        "accent-ink": v("--accent-ink"),
        "accent-soft": v("--accent-soft"),
        ok: v("--ok"),
        warn: v("--warn"),
        danger: v("--danger"),
      },
      fontFamily: {
        sans: ["'Manrope Variable'", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["'Fraunces Variable'", "ui-serif", "Georgia", "serif"],
      },
      borderRadius: { DEFAULT: "6px", md: "6px", lg: "8px" },
      fontSize: { "2xs": ["11px", "16px"] },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
        pulsebar: { "0%,100%": { opacity: "0.35" }, "50%": { opacity: "1" } },
      },
      animation: { "fade-up": "fade-up 220ms ease-out both", pulsebar: "pulsebar 1.2s ease-in-out infinite" },
    },
  },
  plugins: [],
};

export default config;
