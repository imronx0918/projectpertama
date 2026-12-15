/** Utilitas teks Bahasa Indonesia untuk generator template. */

const PROPER = new Set(
  "pancasila indonesia nusantara islam allah al-qur'an alquran nabi rasul muhammad saw swt newton pythagoras ohm hindu buddha kristen katolik khonghucu bhinneka tunggal ika asean asia eropa afrika amerika australia jawa sumatra sumatera kalimantan sulawesi papua bali tuhan hijriah ramadan idul fitri adha excel word powerpoint python scratch java javascript windows linux cisco mikrotik adobe figma canva google internet uud nri nkri dudi k3lh sop ipas ipa ips pjok tkj rpl dkv tkr akl mplb tjkt pplg ui ux iot ai html css php sql".split(" "),
);

export function lcWord(w: string): string {
  if (!w) return w;
  const clean = w.toLowerCase().replace(/[^a-z'\-]/g, "");
  if (PROPER.has(clean)) return w.length <= 4 && w === w.toUpperCase() ? w : w[0].toUpperCase() + w.slice(1).toLowerCase();
  if (/\d/.test(w) || (w.length >= 2 && w === w.toUpperCase() && /[A-Z]/.test(w))) return w;
  return w.toLowerCase();
}

/** "Bilangan Bulat" → "bilangan bulat"; akronim & nama diri dipertahankan. */
export function lc(s: string): string {
  return s
    .split(/(\s+|\(|\)|,|\/)/)
    .map((w) => (/^\s+$|^[(),/]$/.test(w) ? w : lcWord(w)))
    .join("")
    .trim();
}

export function ucFirst(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

export function gabung(list: string[]): string {
  const l = list.filter(Boolean);
  if (l.length <= 1) return l[0] ?? "";
  if (l.length === 2) return `${l[0]} dan ${l[1]}`;
  return `${l.slice(0, -1).join(", ")}, dan ${l[l.length - 1]}`;
}

/** Deteksi apakah judul diawali kata kerja (me-/ber-/ter-) → dipakai langsung sebagai KKO. */
export function awalanKerja(s: string): string | null {
  const w = s.trim().split(/\s+/)[0]?.toLowerCase() ?? "";
  if (w.length > 4 && /^(me|ber|ter)/.test(w) && !/^(media|metode|meter|menu|mesin|merek|metabolisme|berita|bermain|teras|terminal|termometer|teori)/.test(w)) return w;
  return null;
}

export function potong(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n - 1).trimEnd() + "…";
}

/** PRNG deterministik (agar hasil template stabil untuk input yang sama). */
export function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pembagian bilangan bulat berbobot (largest remainder) dengan nilai minimum per bagian. */
export function bagiBerbobot(weights: number[], total: number, min = 0): number[] {
  const n = weights.length;
  if (!n) return [];
  const minEach = total >= min * n ? min : Math.floor(total / n);
  const sisa = total - minEach * n;
  const sumW = weights.reduce((a, b) => a + Math.max(b, 0.0001), 0);
  const raw = weights.map((w) => (Math.max(w, 0.0001) / sumW) * sisa);
  const base = raw.map(Math.floor);
  let left = sisa - base.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (left <= 0) break;
    base[i]++;
    left--;
  }
  return base.map((b) => b + minEach);
}
