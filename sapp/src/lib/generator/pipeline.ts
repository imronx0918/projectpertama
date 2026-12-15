/**
 * Pipeline "one-click cascade": daftar isi → rencana (Bab→CP→TP→JP) → ATP → Prota → Promes →
 * penjabaran per bab (book expander) → Modul Ajar → KKTP → Lampiran → Asesmen.
 * Setiap langkah melaporkan progres lewat callback `emit` (dialirkan ke browser sebagai NDJSON).
 */
import type { BabInput, PerangkatInput, ProgressEvent, Semester } from "@/lib/types";
import { getAIClient, engineInfo } from "@/lib/ai/client";
import { jabarkanBab, rencanakan } from "@/lib/ai/book-expander";
import { parseDaftarIsi } from "@/lib/daftar-isi/parser";
import { cariReferensi, simpanReferensi } from "@/lib/daftar-isi/referensi";
import { ambilKatalog } from "@/lib/kurikulum/referensi";
import { faseDariKelas } from "@/lib/kurikulum/fase";
import { getCurrentTeacher, saveTeacherProfile, scopeFilter } from "@/lib/integration/adapter";
import * as repo from "@/lib/repo/perangkat";
import { buildContext, type GenContext } from "./context";
import { buildRancangan } from "./perencana";
import { babDariCP } from "./template-engine";
import { buildATP, buildAsesmen, buildKKTP, buildLampiran, buildModul, buildPromes, buildProta } from "./dokumen";
import type { KontenBab } from "./schema";

export const LANGKAH = [
  { key: "persiapan", label: "Membaca daftar isi buku & Capaian Pembelajaran" },
  { key: "rencana", label: "Memetakan Bab → CP → TP & membagi alokasi JP" },
  { key: "atp", label: "Analisis CP, TP & ATP" },
  { key: "prota", label: "Program Tahunan (Prota)" },
  { key: "promes", label: "Program Semester (Promes)" },
  { key: "penjabaran", label: "Menjabarkan materi tiap bab (konsep, kegiatan, soal)" },
  { key: "modul", label: "Modul Ajar / RPP+" },
  { key: "kktp", label: "KKTP (rubrik 4 skala)" },
  { key: "lampiran", label: "LKPD, Bahan Bacaan, Glosarium & Daftar Pustaka" },
  { key: "asesmen", label: "Instrumen Asesmen & Bank Soal" },
  { key: "simpan", label: "Menyelaraskan & menyimpan dokumen" },
];

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

/** Daftar isi cadangan bila guru mengosongkan: katalog bawaan → disusun dari elemen CP. */
async function daftarIsiCadangan(ctx: GenContext, semester: Semester): Promise<{ bab: BabInput[]; sumber: "katalog" | "cp" }> {
  const i = ctx.input;
  const kat = await ambilKatalog(i.jenjang, i.kelas, i.mapel, semester, i.konsentrasi);
  if (kat) return { bab: parseDaftarIsi(kat.daftarIsi), sumber: "katalog" };
  const c2 = { ...ctx, input: { ...ctx.input, semester } };
  return { bab: babDariCP(c2), sumber: "cp" };
}

export async function daftarIsiSemesterLain(ctx: GenContext): Promise<{ bab: BabInput[]; sumber: string }> {
  const i = ctx.input;
  const sem: Semester = i.semester === "Ganjil" ? "Genap" : "Ganjil";
  const ref = await cariReferensi(i.jenjang, i.kelas, i.mapel, sem, i.konsentrasi, 1);
  if (ref[0]) return { bab: parseDaftarIsi(ref[0].daftarIsi), sumber: "Daftar isi tersimpan" };
  const c = await daftarIsiCadangan(ctx, sem);
  return { bab: c.bab, sumber: c.sumber === "katalog" ? "Katalog referensi umum" : "Disusun dari CP" };
}

export async function generatePerangkat(input: PerangkatInput, emit: (e: ProgressEvent) => void, req?: Request): Promise<string> {
  const client = getAIClient();
  const info = engineInfo();
  const teacher = await saveTeacherProfile({ nama: input.namaGuru, nip: input.nipGuru, jenisNomor: input.jenisNomor }, req).catch(() => getCurrentTeacher(req));
  const { sekolahRef } = await scopeFilter(req);
  const id = await repo.createPerangkat(input, faseDariKelas(input.kelas), teacher.id || null, `${info.engine} (${info.model})`, sekolahRef);
  emit({ type: "start", id, engine: info.engine, steps: LANGKAH });

  const step = (key: string, status: "running" | "done" | "fallback" | "error", message?: string) => emit({ type: "step", key, status, message });
  let adaCadangan = false;

  try {
    // 1. Persiapan
    step("persiapan", "running");
    let babInput = parseDaftarIsi(input.daftarIsi);
    let sumberDaftarIsi: "guru" | "katalog" | "cp" = "guru";
    if (babInput.length) {
      await simpanReferensi({ ...input, dibuatOleh: input.namaGuru });
    }
    const ctx = await buildContext(input, babInput);
    if (!babInput.length && !client) {
      const c = await daftarIsiCadangan(ctx, input.semester);
      babInput = c.bab;
      sumberDaftarIsi = c.sumber;
      ctx.babInput = babInput;
    } else if (!babInput.length) {
      sumberDaftarIsi = "cp";
    }
    step(
      "persiapan",
      "done",
      babInput.length
        ? `${babInput.length} bab terbaca (${sumberDaftarIsi === "guru" ? "daftar isi guru" : sumberDaftarIsi === "katalog" ? "katalog bawaan" : "disusun dari CP"}) · CP Fase ${ctx.fase}: ${ctx.cp.elemen.length} elemen`
        : `Daftar isi kosong → AI menyusun bab dari CP Fase ${ctx.fase}`,
    );

    // 2. Rencana
    step("rencana", "running", client ? `Meminta ${info.engine} memetakan bab ke CP…` : "Generator template lokal");
    let { rencana, sumber, error } = await rencanakan(ctx, client, (n) => step("rencana", "running", `Menerima respons AI… ${n.toLocaleString("id-ID")} karakter`));
    if (!babInput.length && sumber === "template") {
      const c = await daftarIsiCadangan(ctx, input.semester);
      babInput = c.bab;
      sumberDaftarIsi = c.sumber;
      ctx.babInput = babInput;
      ({ rencana } = await rencanakan(ctx, null));
    }
    if (error) adaCadangan = true;
    const rancangan = buildRancangan(ctx, rencana, client ? client.name : "template", sumberDaftarIsi, babInput);
    await repo.saveRancangan(id, rancangan);
    step(
      "rencana",
      error ? "fallback" : "done",
      `${rancangan.bab.length} bab · ${rancangan.bab.reduce((a, b) => a + b.tp.length, 0)} TP · ${rancangan.totalJp} JP (${rancangan.mingguEfektif} minggu efektif)` +
        (error ? ` — AI gagal, memakai template: ${error.slice(0, 120)}` : ""),
    );

    // 3–5. ATP, Prota, Promes (deterministik dari rancangan)
    step("atp", "running");
    await repo.saveDokumen(id, "atp", buildATP(rancangan));
    step("atp", "done");
    step("prota", "running");
    await repo.saveDokumen(id, "prota", buildProta(rancangan, await daftarIsiSemesterLain(ctx)));
    step("prota", "done");
    step("promes", "running");
    await repo.saveDokumen(id, "promes", buildPromes(rancangan));
    step("promes", "done");

    // 6. Penjabaran per bab
    step("penjabaran", "running", `0/${rancangan.bab.length} bab`);
    const nPgTotal = input.opsi.jumlahPg && input.opsi.jumlahPg > 0 ? input.opsi.jumlahPg : 0;
    const nPgBab = nPgTotal ? Math.max(2, Math.ceil(nPgTotal / rancangan.bab.length)) : Math.min(8, Math.max(3, rancangan.bab[0]?.tp.length * 2 || 4));
    let selesai = 0;
    let soalAwal = 0;
    const offsets = rancangan.bab.map((b) => {
      const o = soalAwal;
      soalAwal += b.tp.length * 2 + 1;
      return o;
    });
    const hasil = await mapLimit(rancangan.bab, client ? 2 : 4, async (b, i) => {
      const r = await jabarkanBab(ctx, client, b, i > 0 ? rancangan.bab[i - 1].judul : null, {
        nomorSoalAwal: offsets[i],
        nPg: nPgBab,
        onProgress: (n) => step("penjabaran", "running", `Bab ${b.no}: ${b.judul} — ${n.toLocaleString("id-ID")} karakter`),
      });
      selesai++;
      if (r.error) adaCadangan = true;
      step("penjabaran", "running", `${selesai}/${rancangan.bab.length} bab · Bab ${b.no} ${r.sumber === "template" && client ? "(cadangan template)" : "selesai"}`);
      return r;
    });
    const konten: KontenBab[] = hasil.map((h) => h.konten);
    await repo.saveKonten(id, konten);
    const gagal = hasil.filter((h) => h.error);
    step("penjabaran", gagal.length ? "fallback" : "done", gagal.length ? `${gagal.length} bab memakai template cadangan (${gagal[0].error?.slice(0, 100)})` : `${rancangan.bab.length} bab dijabarkan`);

    // 7–10. Dokumen turunan
    step("modul", "running");
    await repo.saveDokumen(id, "modul", buildModul(rancangan, konten));
    step("modul", "done", `${rancangan.bab.length} unit modul`);
    step("kktp", "running");
    await repo.saveDokumen(id, "kktp", buildKKTP(rancangan, konten));
    step("kktp", "done");
    step("lampiran", "running");
    await repo.saveDokumen(id, "lampiran", buildLampiran(rancangan, konten, ctx.kejuruan));
    step("lampiran", "done");
    step("asesmen", "running");
    const asesmen = buildAsesmen(rancangan, konten, ctx.kejuruan, { pg: nPgTotal || undefined, uraian: input.opsi.jumlahUraian });
    await repo.saveDokumen(id, "asesmen", asesmen);
    step("asesmen", "done", `${asesmen.pg.length} PG · ${asesmen.uraian.length} uraian`);

    step("simpan", "running");
    await repo.updateStatus(id, "selesai", adaCadangan ? "Sebagian bagian memakai generator template karena panggilan AI gagal." : null,
      `${info.engine} (${info.model})${adaCadangan && client ? " + template cadangan" : ""}`);
    step("simpan", "done");
    emit({ type: "done", id });
    return id;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await repo.updateStatus(id, "gagal", msg).catch(() => {});
    emit({ type: "error", message: msg, id });
    return id;
  }
}
