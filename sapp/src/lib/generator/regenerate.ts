/**
 * Regenerate per bagian tanpa mengulang seluruh paket.
 * - Tanpa babNo  : dokumen disusun ulang dari rancangan & konten tersimpan (cepat, tanpa AI; mereset suntingan).
 * - Dengan babNo : bab tsb dijabarkan ulang (AI bila tersedia) lalu hanya bagian bab itu yang diganti.
 */
import type { DokAsesmen, DokKKTP, DokLampiran, DokModul, JenisDokumen } from "@/lib/types";
import { getAIClient } from "@/lib/ai/client";
import { jabarkanBab } from "@/lib/ai/book-expander";
import { parseDaftarIsi } from "@/lib/daftar-isi/parser";
import * as repo from "@/lib/repo/perangkat";
import { buildContext } from "./context";
import { kontenTemplate } from "./template-engine";
import { buildATP, buildAsesmen, buildKKTP, buildLampiran, buildModul, buildModulUnit, buildPromes, buildProta } from "./dokumen";
import { daftarIsiSemesterLain } from "./pipeline";

export async function regenerateBagian(id: string, jenis: JenisDokumen, babNo?: number) {
  const p = await repo.getPerangkat(id);
  if (!p || !p.rancangan) throw new Error("Perangkat tidak ditemukan atau belum selesai dibuat");
  const r = p.rancangan;
  const ctx = await buildContext(p.input, parseDaftarIsi(p.input.daftarIsi));
  // Pertahankan parameter rancangan asli (model, JP) agar konsisten.
  ctx.jpPerPertemuan = r.jpPerPertemuan;
  ctx.jpPerMinggu = r.jpPerMinggu;
  let konten = (await repo.getKonten(id)) ?? r.bab.map((b, i) => kontenTemplate(ctx, b, i > 0 ? r.bab[i - 1].judul : null));
  let sumber = "rancangan";

  if (babNo != null && ["modul", "kktp", "lampiran", "asesmen"].includes(jenis)) {
    const idx = r.bab.findIndex((b) => b.no === babNo);
    if (idx < 0) throw new Error(`Bab ${babNo} tidak ditemukan`);
    const client = getAIClient();
    const hasil = await jabarkanBab(ctx, client, r.bab[idx], idx > 0 ? r.bab[idx - 1].judul : null, {
      nomorSoalAwal: idx * 7 + Date.now() % 4,
      nPg: Math.max(3, konten[idx]?.soalPg.length || 4),
    });
    konten = konten.map((k, i) => (i === idx ? hasil.konten : k));
    await repo.saveKonten(id, konten);
    sumber = hasil.sumber + (hasil.error ? ` (AI gagal: ${hasil.error.slice(0, 120)})` : "");

    const d = p.dokumen;
    if (jenis === "modul" && d.modul) {
      const units = d.modul.units.map((u) => (u.babNo === babNo ? buildModulUnit(r, r.bab[idx], konten[idx]) : u));
      await repo.saveDokumen(id, "modul", { units } satisfies DokModul);
    } else if (jenis === "kktp" && d.kktp) {
      const baru = buildKKTP(r, konten);
      const kode = new Set(r.bab[idx].tp.map((t) => t.kode));
      const kriteria = d.kktp.kriteria.map((k) => (kode.has(k.tpKode) ? baru.kriteria.find((x) => x.tpKode === k.tpKode) ?? k : k));
      await repo.saveDokumen(id, "kktp", { ...d.kktp, kriteria } satisfies DokKKTP);
    } else if (jenis === "lampiran" && d.lampiran) {
      const baru = buildLampiran(r, konten, ctx.kejuruan);
      const lampiran: DokLampiran = {
        ...d.lampiran,
        lkpd: d.lampiran.lkpd.map((l) => (l.babNo === babNo ? baru.lkpd.find((x) => x.babNo === babNo) ?? l : l)),
        bahanBacaan: d.lampiran.bahanBacaan.map((b) => (b.babNo === babNo ? baru.bahanBacaan.find((x) => x.babNo === babNo) ?? b : b)),
        glosarium: baru.glosarium,
      };
      await repo.saveDokumen(id, "lampiran", lampiran);
    } else if (jenis === "asesmen" && d.asesmen) {
      const baru = buildAsesmen(r, konten, ctx.kejuruan);
      const pgLama = d.asesmen.pg.filter((s) => s.babNo !== babNo);
      const urLama = d.asesmen.uraian.filter((s) => s.babNo !== babNo);
      const urutBab = (x: { babNo: number }) => r.bab.findIndex((b) => b.no === x.babNo);
      const pg = [...pgLama, ...baru.pg.filter((s) => s.babNo === babNo)].sort((a, b) => urutBab(a) - urutBab(b)).map((s, i) => ({ ...s, no: i + 1 }));
      const uraian = [...urLama, ...baru.uraian.filter((s) => s.babNo === babNo)].sort((a, b) => urutBab(a) - urutBab(b)).map((s, i) => ({ ...s, no: pg.length + i + 1 }));
      const materi = (no: number) => r.bab.find((b) => b.no === no)?.judul ?? "";
      const asesmen: DokAsesmen = {
        ...d.asesmen,
        pg,
        uraian,
        kisiKisi: [
          ...pg.map((s) => ({ no: s.no, jenis: "PG" as const, tpKode: s.tpKode, materi: materi(s.babNo), indikator: s.indikator, level: s.level })),
          ...uraian.map((s) => ({ no: s.no, jenis: "Uraian" as const, tpKode: s.tpKode, materi: materi(s.babNo), indikator: s.indikator, level: s.level })),
        ],
      };
      await repo.saveDokumen(id, "asesmen", asesmen);
    }
  } else {
    switch (jenis) {
      case "atp":
        await repo.saveDokumen(id, "atp", buildATP(r));
        break;
      case "prota":
        await repo.saveDokumen(id, "prota", buildProta(r, await daftarIsiSemesterLain(ctx)));
        break;
      case "promes":
        await repo.saveDokumen(id, "promes", buildPromes(r));
        break;
      case "modul":
        await repo.saveDokumen(id, "modul", buildModul(r, konten));
        break;
      case "kktp":
        await repo.saveDokumen(id, "kktp", { ...buildKKTP(r, konten), mode: p.dokumen.kktp?.mode ?? r.modeKktp });
        break;
      case "lampiran":
        await repo.saveDokumen(id, "lampiran", buildLampiran(r, konten, ctx.kejuruan));
        break;
      case "asesmen":
        await repo.saveDokumen(id, "asesmen", buildAsesmen(r, konten, ctx.kejuruan));
        break;
    }
  }
  const updated = await repo.getPerangkat(id);
  return { perangkat: updated!, sumber };
}
