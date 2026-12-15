/**
 * BOOK EXPANDER — menjabarkan Daftar Isi Buku Pegangan menjadi perangkat pembelajaran.
 *
 * 1. `rencanakan()`  : memetakan setiap Bab & Sub-bab ke elemen CP resmi, merumuskan TP berurutan,
 *                      dan memberi bobot keluasan materi (dipakai perencana untuk membagi JP semester).
 * 2. `jabarkanBab()` : per bab, menjabarkan konsep inti, contoh kontekstual, kegiatan per sintaks,
 *                      LKPD, Bahan Bacaan, Glosarium, KKTP, dan Soal yang setia pada istilah & urutan buku.
 *
 * Bila AI tidak tersedia/gagal, setiap bagian otomatis diisi generator template (per bab, bukan
 * seluruh paket), sehingga proses tidak pernah berhenti di tengah jalan.
 */
import type { BabRencana } from "@/lib/types";
import type { GenContext } from "@/lib/generator/context";
import { KontenBabSchema, RencanaAISchema, type KontenBab, type RencanaAI } from "@/lib/generator/schema";
import { kontenTemplate, rencanaTemplate } from "@/lib/generator/template-engine";
import { formatDaftarIsi } from "@/lib/daftar-isi/parser";
import { extractJSON, type AIClient } from "./client";
import { SYSTEM_PROMPT, promptKontenBab, promptRencana } from "./prompts";

export type Sumber = "ai" | "template" | "campuran";

async function panggilJSON<T>(
  client: AIClient,
  prompt: string,
  parse: (raw: unknown) => T,
  onProgress?: (chars: number) => void,
  maxTokens?: number,
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const text = await client.generateText({
        system: SYSTEM_PROMPT,
        prompt: attempt === 0 ? prompt : `${prompt}\n\nPERINGATAN: respons sebelumnya bukan JSON valid. Kirim HANYA JSON.`,
        onProgress,
        maxTokens,
      });
      return parse(extractJSON(text));
    } catch (e) {
      lastErr = e;
      // Error HTTP (kuota/kunci salah) tidak perlu diulang.
      if (e instanceof Error && /HTTP (401|403|404|429)/.test(e.message)) break;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

export async function rencanakan(
  ctx: GenContext,
  client: AIClient | null,
  onProgress?: (chars: number) => void,
): Promise<{ rencana: RencanaAI; sumber: Sumber; error?: string }> {
  if (!client) return { rencana: rencanaTemplate(ctx, ctx.babInput), sumber: "template" };
  try {
    const rencana = await panggilJSON(
      client,
      promptRencana(ctx, formatDaftarIsi(ctx.babInput)),
      (raw) => RencanaAISchema.parse(raw),
      onProgress,
      6000,
    );
    if (!rencana.bab.length) throw new Error("AI tidak mengembalikan daftar bab");
    return { rencana, sumber: "ai" };
  } catch (e) {
    return { rencana: rencanaTemplate(ctx, ctx.babInput), sumber: "template", error: (e as Error).message };
  }
}

const kosong = (v: unknown): boolean =>
  v == null ||
  (typeof v === "string" && !v.trim()) ||
  (Array.isArray(v) && v.length === 0) ||
  (typeof v === "object" && !Array.isArray(v) && Object.values(v as object).every(kosong));

const HURUF = ["A", "B", "C", "D", "E"];

/** Gabungkan hasil AI dengan template: field AI yang kosong/rusak diisi template; kode TP dinormalkan. */
export function gabungKonten(ai: KontenBab, tpl: KontenBab, bab: BabRencana, nSintaks: number): KontenBab {
  const out = { ...tpl } as KontenBab;
  for (const k of Object.keys(tpl) as (keyof KontenBab)[]) {
    if (!kosong(ai[k])) (out as Record<string, unknown>)[k] = ai[k];
  }
  const kodeValid = new Set(bab.tp.map((t) => t.kode));
  const fixKode = (kode: string, i: number) => (kodeValid.has(kode.trim()) ? kode.trim() : bab.tp[Math.min(i, bab.tp.length - 1)]?.kode ?? "");

  out.kegiatanTP = bab.tp.map((tp, i) => {
    const a = ai.kegiatanTP.find((x) => x.tpKode.trim() === tp.kode) ?? ai.kegiatanTP[i];
    const t = tpl.kegiatanTP[i];
    const inti = a?.inti?.length ? [...a.inti.slice(0, nSintaks), ...t.inti.slice(a.inti.length)].slice(0, nSintaks) : t.inti;
    return {
      tpKode: tp.kode,
      pendahuluan: a?.pendahuluan?.length ? a.pendahuluan : t.pendahuluan,
      inti,
      penutup: a?.penutup?.length ? a.penutup : t.penutup,
    };
  });
  out.kktp = bab.tp.map((tp, i) => {
    const a = ai.kktp.find((x) => x.tpKode.trim() === tp.kode) ?? ai.kktp[i];
    const t = tpl.kktp[i];
    return a && a.cakap ? { ...t, ...Object.fromEntries(Object.entries(a).filter(([, v]) => !kosong(v))), tpKode: tp.kode } : t;
  });
  out.soalPg = out.soalPg
    .filter((s) => s.pertanyaan && s.opsi.length >= 3)
    .map((s, i) => {
      const opsi = s.opsi.slice(0, 5).map((o) => o.replace(/^\s*[A-Ea-e][.)]\s*/, "").trim());
      const kunci = s.kunci.trim().toUpperCase().charAt(0);
      return { ...s, tpKode: fixKode(s.tpKode, i), opsi, kunci: HURUF.slice(0, opsi.length).includes(kunci) ? kunci : "A" };
    });
  if (!out.soalPg.length) out.soalPg = tpl.soalPg;
  out.soalUraian = out.soalUraian.filter((s) => s.pertanyaan).map((s, i) => ({ ...s, tpKode: fixKode(s.tpKode, i), skorMaks: s.skorMaks > 0 ? s.skorMaks : 10 }));
  if (!out.soalUraian.length) out.soalUraian = tpl.soalUraian;
  if (!out.bahanBacaan.bagian.length) out.bahanBacaan = { ...out.bahanBacaan, bagian: tpl.bahanBacaan.bagian };
  if (!out.lkpd.tabel.kolom.length) out.lkpd = { ...out.lkpd, tabel: tpl.lkpd.tabel };
  return out;
}

export async function jabarkanBab(
  ctx: GenContext,
  client: AIClient | null,
  bab: BabRencana,
  prevJudul: string | null,
  opts: { nomorSoalAwal: number; nPg: number; onProgress?: (chars: number) => void },
): Promise<{ konten: KontenBab; sumber: Sumber; error?: string }> {
  const tpl = kontenTemplate(ctx, bab, prevJudul, opts.nomorSoalAwal);
  if (!client) return { konten: tpl, sumber: "template" };
  try {
    const menit = ctx.jpPerPertemuan * ctx.menitPerJp;
    const ai = await panggilJSON(
      client,
      promptKontenBab(ctx, bab, prevJudul, menit, opts.nPg),
      (raw) => KontenBabSchema.parse(raw),
      opts.onProgress,
    );
    const konten = gabungKonten(ai, tpl, bab, ctx.model.sintaks.length);
    const terisi = (Object.keys(tpl) as (keyof KontenBab)[]).filter((k) => !kosong(ai[k])).length;
    return { konten, sumber: terisi >= Object.keys(tpl).length - 2 ? "ai" : "campuran" };
  } catch (e) {
    return { konten: tpl, sumber: "template", error: (e as Error).message };
  }
}
