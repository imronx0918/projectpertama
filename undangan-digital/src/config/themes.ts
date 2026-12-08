/**
 * Sistem multi-tema 3D.
 * Tema aktif disimpan di database (Setting.theme) dan dapat dipratinjau
 * langsung lewat query URL: ?theme=blue | ?theme=emerald | ?theme=adat
 */

export const THEME_KEYS = ["blue", "emerald", "adat"] as const;
export type ThemeKey = (typeof THEME_KEYS)[number];
export const DEFAULT_THEME: ThemeKey = "blue";

export interface LightConfig {
  color: string;
  intensity: number;
  position?: [number, number, number];
}

export interface ThemeConfig {
  key: ThemeKey;
  name: string;
  tagline: string;
  description: string;
  isDark: boolean;
  /** Nama keluarga font (sudah dimuat lewat @fontsource di globals.css). */
  fonts: { script: string; serif: string; display: string };
  colors: {
    bgFrom: string;
    bgTo: string;
    /** Permukaan kaca kartu (dipakai dengan alpha). */
    surface: string;
    text: string;
    muted: string;
    accent: string;
    accent2: string;
    accentSoft: string;
    onAccent: string;
    /** Warna bayangan multi-layer di sisi kanan-bawah. */
    shadow: string;
    /** Garis cahaya tipis di sisi kiri-atas. */
    highlight: string;
    /** Isi gelombang pembatas antar-section. */
    wave: string;
  };
  /** Alpha permukaan kaca (0..1). */
  surfaceAlpha: number;
  /** Gradasi kartu ATM/e-wallet. */
  cardGradient: string;
  cardText: string;
  lighting: {
    ambient: LightConfig;
    directional: LightConfig;
    point?: LightConfig;
    spot?: LightConfig;
  };
  sparkles: { color: string; secondary: string };
  /** Lightformer untuk peta pantulan prosedural (tanpa file HDR eksternal). */
  envLights: string[];
  swatches: string[];
}

export const THEMES: Record<ThemeKey, ThemeConfig> = {
  blue: {
    key: "blue",
    name: "Soft Blue",
    tagline: "Pastel & Iridescent Glass",
    description: "Langit biru lembut, cincin kaca iridescent, awan blob, dan mutiara berkilau.",
    isDark: false,
    fonts: {
      script: "'Great Vibes', cursive",
      serif: "'Cormorant Garamond', Georgia, serif",
      display: "'Cormorant Garamond', Georgia, serif",
    },
    colors: {
      bgFrom: "#E0F2FE",
      bgTo: "#F8FAFC",
      surface: "#FFFFFF",
      text: "#1E293B",
      muted: "#475569",
      accent: "#38BDF8",
      accent2: "#7DD3FC",
      accentSoft: "#BAE6FD",
      onAccent: "#0C4A6E",
      shadow: "#0C4A6E",
      highlight: "#FFFFFF",
      wave: "#F0F9FF",
    },
    surfaceAlpha: 0.48,
    cardGradient:
      "linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 28%, #F8FAFC 52%, #C7D2FE 76%, #7DD3FC 100%)",
    cardText: "#0F172A",
    lighting: {
      ambient: { color: "#E0F2FE", intensity: 1.2 },
      directional: { color: "#FFFFFF", intensity: 1.5, position: [4, 6, 5] },
      point: { color: "#38BDF8", intensity: 18, position: [-3, 2, 3] },
    },
    sparkles: { color: "#FFFFFF", secondary: "#7DD3FC" },
    envLights: ["#FFFFFF", "#BAE6FD", "#E0E7FF", "#7DD3FC"],
    swatches: ["#E0F2FE", "#7DD3FC", "#F8FAFC", "#1E293B"],
  },
  emerald: {
    key: "emerald",
    name: "Emerald Gold",
    tagline: "Emerald Green & Champagne Gold",
    description: "Zamrud pekat, cincin kawin emas, daun botanikal 3D, dan bintang geometris.",
    isDark: true,
    fonts: {
      script: "'Pinyon Script', cursive",
      serif: "'Playfair Display', Georgia, serif",
      display: "'Playfair Display', Georgia, serif",
    },
    colors: {
      bgFrom: "#064E3B",
      bgTo: "#022C22",
      surface: "#052E24",
      text: "#FDFBF7",
      muted: "#D1D5C9",
      accent: "#D4AF37",
      accent2: "#FDE68A",
      accentSoft: "#10B981",
      onAccent: "#1C1606",
      shadow: "#000805",
      highlight: "#FDE68A",
      wave: "#043B2D",
    },
    surfaceAlpha: 0.42,
    cardGradient:
      "linear-gradient(135deg, #8A6A12 0%, #D4AF37 26%, #FDE68A 48%, #C9A227 70%, #7A5C0E 100%)",
    cardText: "#1C1606",
    lighting: {
      ambient: { color: "#FEF3C7", intensity: 0.9 },
      directional: { color: "#FDE68A", intensity: 2.0, position: [5, 6, 4] },
      spot: { color: "#10B981", intensity: 40, position: [-4, 5, 4] },
    },
    sparkles: { color: "#FDE68A", secondary: "#D4AF37" },
    envLights: ["#FDE68A", "#FFFFFF", "#10B981", "#D4AF37"],
    swatches: ["#064E3B", "#D4AF37", "#FDE68A", "#FDFBF7"],
  },
  adat: {
    key: "adat",
    name: "Adat Modern",
    tagline: "Nusantara Terracotta & Bronze",
    description: "Gunungan perunggu berukir, kelopak melati melayang, dan lentera hangat.",
    isDark: false,
    fonts: {
      script: "'Alex Brush', cursive",
      serif: "'Cormorant Garamond', Georgia, serif",
      display: "'Cinzel', Georgia, serif",
    },
    colors: {
      bgFrom: "#FAF5EF",
      bgTo: "#F3E8D8",
      surface: "#FFFBF5",
      text: "#3B1111",
      muted: "#6B3A2A",
      accent: "#C2410C",
      accent2: "#D97706",
      accentSoft: "#FDBA74",
      onAccent: "#FFF7ED",
      shadow: "#581C1C",
      highlight: "#FFFFFF",
      wave: "#F6EDE1",
    },
    surfaceAlpha: 0.5,
    cardGradient:
      "linear-gradient(135deg, #581C1C 0%, #7C2D12 30%, #B45309 58%, #D97706 80%, #92400E 100%)",
    cardText: "#FFF7ED",
    lighting: {
      ambient: { color: "#FEF3C7", intensity: 1.1 },
      directional: { color: "#FDBA74", intensity: 1.6, position: [4, 5, 5] },
      point: { color: "#991B1B", intensity: 20, position: [-3, -1, 3] },
    },
    sparkles: { color: "#F59E0B", secondary: "#FDBA74" },
    envLights: ["#FDBA74", "#FFFFFF", "#D97706", "#991B1B"],
    swatches: ["#FAF5EF", "#581C1C", "#C2410C", "#B45309"],
  },
};

export function isThemeKey(value: unknown): value is ThemeKey {
  return typeof value === "string" && (THEME_KEYS as readonly string[]).includes(value);
}

/** Urutan prioritas: query ?theme= → tema dari database → default "blue". */
export function resolveTheme(query?: string | string[] | null, fromDb?: string | null): ThemeKey {
  const q = Array.isArray(query) ? query[0] : query;
  if (isThemeKey(q)) return q;
  if (isThemeKey(fromDb)) return fromDb;
  return DEFAULT_THEME;
}

function hexToTriplet(hex: string): string {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** Variabel CSS untuk Tailwind (format "r g b" agar mendukung alpha). */
export function themeCssVars(key: ThemeKey): Record<string, string> {
  const t = THEMES[key];
  const c = t.colors;
  return {
    "--bg-from": hexToTriplet(c.bgFrom),
    "--bg-to": hexToTriplet(c.bgTo),
    "--surface": hexToTriplet(c.surface),
    "--ink": hexToTriplet(c.text),
    "--muted": hexToTriplet(c.muted),
    "--accent": hexToTriplet(c.accent),
    "--accent-2": hexToTriplet(c.accent2),
    "--accent-soft": hexToTriplet(c.accentSoft),
    "--on-accent": hexToTriplet(c.onAccent),
    "--shadow": hexToTriplet(c.shadow),
    "--highlight": hexToTriplet(c.highlight),
    "--wave": hexToTriplet(c.wave),
    "--surface-alpha": String(t.surfaceAlpha),
    "--font-script": t.fonts.script,
    "--font-serif": t.fonts.serif,
    "--font-display": t.fonts.display,
    "--card-gradient": t.cardGradient,
    "--card-text": t.cardText,
  };
}
