type Lab = [number, number, number];

const keLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const keSrgb = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const cache = new Map<string, Lab>();

export const hexKeRgb = (h: string): Lab => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
];

const keOklab = (h: string): Lab => {
  const ada = cache.get(h);
  if (ada) return ada;
  const [r, g, b] = hexKeRgb(h).map(keLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const o: Lab = [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
  cache.set(h, o);
  return o;
};

/** Campur dua warna hex di ruang OKLab supaya transisi gelap→terang tidak keruh. */
export const campurWarna = (a: string, b: string, p: number): string => {
  if (p <= 0) return a;
  if (p >= 1) return b;
  const A = keOklab(a);
  const B = keOklab(b);
  const [L, x, y] = [0, 1, 2].map((i) => A[i] + (B[i] - A[i]) * p);
  const l = (L + 0.3963377774 * x + 0.2158037573 * y) ** 3;
  const m = (L - 0.1055613458 * x - 0.0638541728 * y) ** 3;
  const s = (L - 0.0894841775 * x - 1.291485548 * y) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return (
    '#' +
    rgb
      .map((c) =>
        Math.round(Math.min(1, Math.max(0, keSrgb(Math.min(1, Math.max(0, c))))) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};

export const alfa = (hex: string, a: number) => {
  const [r, g, b] = hexKeRgb(hex).map((c) => Math.round(c * 255));
  return `rgba(${r},${g},${b},${Math.min(1, Math.max(0, a)).toFixed(4)})`;
};

/** Luminans relatif 0..1 (untuk kontras adaptif watermark). */
export const terang = (hex: string) => {
  const [r, g, b] = hexKeRgb(hex).map(keLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
