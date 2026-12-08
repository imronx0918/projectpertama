import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  future: { hoverOnlyWhenSupported: true },
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bgfrom: v("--bg-from"),
        bgto: v("--bg-to"),
        surface: v("--surface"),
        ink: v("--ink"),
        muted: v("--muted"),
        accent: v("--accent"),
        accent2: v("--accent-2"),
        soft: v("--accent-soft"),
        onaccent: v("--on-accent"),
        shade: v("--shadow"),
        glow: v("--highlight"),
        wave: v("--wave"),
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans Variable'", "ui-sans-serif", "system-ui", "sans-serif"],
        script: ["var(--font-script)"],
        serif: ["var(--font-serif)"],
        display: ["var(--font-display)"],
      },
      keyframes: {
        morph: {
          "0%, 100%": { borderRadius: "62% 38% 46% 54% / 58% 44% 56% 42%" },
          "25%": { borderRadius: "40% 60% 58% 42% / 46% 62% 38% 54%" },
          "50%": { borderRadius: "54% 46% 38% 62% / 38% 52% 48% 62%" },
          "75%": { borderRadius: "44% 56% 62% 38% / 60% 38% 62% 40%" },
        },
        shine: {
          "0%": { transform: "translateX(-120%) skewX(-18deg)" },
          "60%, 100%": { transform: "translateX(220%) skewX(-18deg)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        eq: {
          "0%, 100%": { transform: "scaleY(0.3)" },
          "50%": { transform: "scaleY(1)" },
        },
      },
      animation: {
        morph: "morph 12s ease-in-out infinite",
        shine: "shine 4.5s ease-in-out infinite",
        "float-slow": "float-slow 6s ease-in-out infinite",
        eq: "eq 0.9s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
