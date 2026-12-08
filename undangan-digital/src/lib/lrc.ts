export interface LyricLine {
  time: number; // detik
  text: string;
}

const TIME_TAG = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;

/**
 * Parser format LRC: "[mm:ss.xx] Teks". Mendukung banyak timestamp per baris,
 * milidetik 1–3 digit, dan tag [offset:+/-ms]. Tag metadata ([ti:], [ar:]) diabaikan.
 */
export function parseLrc(source: string): LyricLine[] {
  if (!source) return [];
  let offset = 0;
  const lines: LyricLine[] = [];
  for (const raw of source.split(/\r?\n/)) {
    const offsetMatch = raw.match(/^\s*\[offset:\s*([+-]?\d+)\s*\]/i);
    if (offsetMatch) {
      offset = Number(offsetMatch[1]) / 1000;
      continue;
    }
    const times: number[] = [];
    let lastIndex = 0;
    TIME_TAG.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = TIME_TAG.exec(raw)) !== null) {
      const frac = m[3] ? Number(m[3]) / Math.pow(10, m[3].length) : 0;
      times.push(Number(m[1]) * 60 + Number(m[2]) + frac);
      lastIndex = TIME_TAG.lastIndex;
    }
    if (!times.length) continue;
    const text = raw.slice(lastIndex).trim();
    for (const t of times) lines.push({ time: Math.max(0, t + offset), text });
  }
  return lines.sort((a, b) => a.time - b.time);
}

/** Indeks baris aktif untuk detik `t` (-1 bila belum ada baris yang dimulai). */
export function activeLyricIndex(lines: LyricLine[], t: number): number {
  let lo = 0;
  let hi = lines.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].time <= t + 0.05) {
      ans = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return ans;
}

/** 83.456 → "01:23.45" */
export function formatLrcTime(seconds: number): string {
  const s = Math.max(0, seconds);
  const mm = Math.floor(s / 60);
  const ss = Math.floor(s % 60);
  const cs = Math.floor((s - Math.floor(s)) * 100);
  return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

/** Ganti/isi timestamp di awal sebuah baris teks LRC. */
export function stampLine(line: string, seconds: number): string {
  const text = line.replace(/^\s*(\[\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?\])+\s*/, "");
  return `[${formatLrcTime(seconds)}] ${text}`.trimEnd() + (text ? "" : " ");
}
