import type { BabInput, SubBabInput } from "@/lib/types";

/**
 * Parser daftar isi format bebas. Mendukung pola umum:
 *  "Bab 1: Judul", "BAB I Judul", "Unit 2 - Judul", "1. Judul" + "1.1 Sub", "A. Sub", "a) Sub",
 *  "- Sub", "• Sub", baris menjorok, pemisah " / " dalam satu baris, dan nomor halaman "...... 12".
 */
const ABAIKAN = /^(daftar isi|kata pengantar|prakata|petunjuk penggunaan buku|daftar (gambar|tabel|pustaka)|glosarium|indeks|profil (penulis|penelaah|editor|ilustrator|penerbit)|biodata|lampiran|kunci jawaban|sumber gambar|halaman sampul|hak cipta)\b/i;

const RE_BAB = /^(?:bab|chapter|unit|tema|topik|pelajaran|modul)\s*([0-9]+|[ivxlc]+)\b\s*[:.\-–—)]?\s*(.*)$/i;
const RE_NUM_SUB = /^(\d+)\.(\d+)(?:\.\d+)*\.?\s+(.+)$/;
const RE_NUM_TOP = /^(\d+)\s*[.)]\s+(.+)$/;
const RE_LETTER = /^([A-Za-z])\s*[.)]\s+(.+)$/;
const RE_ROMAN_TOP = /^((?:X{0,3})(?:IX|IV|V?I{1,3})|V|X)\s*[.)]\s+(.+)$/;
const RE_BULLET = /^[-•*▪◦●○·–—]\s*(.+)$/;
const RE_PAGE = /\s*(?:\.{2,}|…+|·{2,}|_{2,}|\t+|\s{3,})\s*(?:hal(?:aman)?\.?\s*)?\d{1,4}\s*$/i;

const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100 };
function romanToInt(s: string): number {
  let total = 0;
  const up = s.toUpperCase();
  for (let i = 0; i < up.length; i++) {
    const v = ROMAN[up[i]] ?? 0;
    const n = ROMAN[up[i + 1]] ?? 0;
    total += v < n ? -v : v;
  }
  return total;
}

function bersihkan(s: string): string {
  return s
    .replace(RE_PAGE, "")
    .replace(/\s+/g, " ")
    .replace(/[:;,\-–—]+$/, "")
    .trim();
}

function pecahBaris(text: string): { raw: string; indent: boolean }[] {
  const out: { raw: string; indent: boolean }[] = [];
  for (const line of text.replace(/\r/g, "").split("\n")) {
    if (!line.trim()) continue;
    const indent = /^(\s{2,}|\t)/.test(line);
    // "Bab 1: X / A. Y / B. Z" → pecah per penanda
    const parts = line.split(/\s+[\/|]\s+(?=(?:bab|chapter|unit|tema|topik)\b|[A-Za-z][.)]\s|\d+(?:\.\d+)*[.)]?\s|[-•*]\s)/i);
    parts.forEach((p, i) => out.push({ raw: p.trim(), indent: indent || i > 0 }));
  }
  return out;
}

export function parseDaftarIsi(text: string): BabInput[] {
  if (!text || !text.trim()) return [];
  const lines = pecahBaris(text);
  const hasBabMarker = lines.some((l) => RE_BAB.test(l.raw));
  const hasNumSub = lines.some((l) => RE_NUM_SUB.test(l.raw));
  const hasRomanTop = !hasBabMarker && lines.some((l) => /^(II|III|IV|VI|VII|VIII|IX)\s*[.)]\s/.test(l.raw));

  const bab: BabInput[] = [];
  let cur: BabInput | null = null;
  let menungguJudul = false;

  const newBab = (no: number | null, judul: string) => {
    cur = { no: no ?? bab.length + 1, judul: bersihkan(judul), subBab: [] };
    bab.push(cur);
  };
  const addSub = (kode: string | null, judul: string) => {
    const j = bersihkan(judul);
    if (!j) return;
    if (!cur) {
      newBab(null, j);
      return;
    }
    const c = cur as BabInput;
    c.subBab.push({ kode: kode ?? String.fromCharCode(65 + c.subBab.length), judul: j });
  };

  for (const { raw, indent } of lines) {
    const line = raw.trim();
    if (!line || ABAIKAN.test(bersihkan(line))) continue;
    let m: RegExpMatchArray | null;

    if ((m = line.match(RE_BAB))) {
      const no = /^\d+$/.test(m[1]) ? Number(m[1]) : romanToInt(m[1]);
      newBab(no, m[2] || "");
      menungguJudul = !bersihkan(m[2] || "");
      continue;
    }
    if (menungguJudul && cur) {
      const c = cur as BabInput;
      c.judul = bersihkan(line.replace(RE_BULLET, "$1"));
      menungguJudul = false;
      continue;
    }
    if (hasRomanTop && (m = line.match(RE_ROMAN_TOP))) {
      newBab(romanToInt(m[1]), m[2]);
      continue;
    }
    if ((m = line.match(RE_NUM_SUB))) {
      if (!cur || (!hasBabMarker && (cur as BabInput).no !== Number(m[1]) && !bab.some((b) => b.no === Number(m![1])))) {
        newBab(Number(m[1]), `Bab ${m[1]}`);
      }
      addSub(`${m[1]}.${m[2]}`, m[3]);
      continue;
    }
    if ((m = line.match(RE_NUM_TOP))) {
      if (hasBabMarker || hasRomanTop) addSub(m[1], m[2]);
      else newBab(Number(m[1]), m[2]);
      continue;
    }
    if ((m = line.match(RE_LETTER)) && m[2].length > 1) {
      addSub(m[1].toUpperCase(), m[2]);
      continue;
    }
    if ((m = line.match(RE_BULLET))) {
      addSub(null, m[1]);
      continue;
    }
    if (cur && (indent || hasBabMarker || hasNumSub || hasRomanTop)) addSub(null, line);
    else newBab(null, line);
  }

  // Bab tanpa judul → pakai sub-bab pertama sebagai judul
  return bab
    .map((b) => {
      if (b.judul) return b;
      const [first, ...rest] = b.subBab;
      return { ...b, judul: first?.judul ?? `Bab ${b.no}`, subBab: rest };
    })
    .filter((b) => b.judul)
    .slice(0, 24)
    .map((b) => ({ ...b, subBab: b.subBab.slice(0, 15) }));
}

/** Kembalikan daftar isi ke bentuk teks standar (untuk ditampilkan/disimpan). */
export function formatDaftarIsi(bab: BabInput[]): string {
  return bab
    .map((b) => [`Bab ${b.no}: ${b.judul}`, ...b.subBab.map((s: SubBabInput) => `${/^\d+\.\d/.test(s.kode) ? s.kode : s.kode + "."} ${s.judul}`)].join("\n"))
    .join("\n");
}

export function hashDaftarIsi(text: string): string {
  const norm = text.toLowerCase().replace(/\s+/g, " ").trim();
  let h1 = 0x811c9dc5;
  let h2 = 0;
  for (let i = 0; i < norm.length; i++) {
    const c = norm.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = (Math.imul(h2, 31) + c) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}
