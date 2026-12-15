/**
 * Perencana: menggabungkan pemetaan (AI/template) dengan daftar isi guru menjadi Rancangan —
 * sumber kebenaran tunggal kode TP, urutan bab, dan alokasi JP untuk seluruh dokumen.
 * Pembagian JP dihitung deterministik agar total selalu tepat sama dengan JP efektif semester.
 */
import type { BabRencana, EngineName, Rancangan, TujuanPembelajaran } from "@/lib/types";
import { daftarProfil, profilUntukMapel } from "@/lib/kurikulum/profil";
import type { GenContext } from "./context";
import type { RencanaAI, RencanaBabAI } from "./schema";
import { rencanaTemplate, rumuskanTP } from "./template-engine";
import { bagiBerbobot } from "./teks";

function cocokkanProfil(ctx: GenContext, list: string[], idx: number): string[] {
  const valid = daftarProfil(ctx.kerangkaProfil);
  const hasil = list
    .map((p) => valid.find((v) => v.toLowerCase() === p.toLowerCase() || v.toLowerCase().includes(p.toLowerCase().slice(0, 12)) || p.toLowerCase().includes(v.toLowerCase().split(",")[0].slice(0, 12))))
    .filter((v): v is (typeof valid)[number] => !!v);
  const uniq = [...new Set(hasil)];
  return uniq.length ? uniq.slice(0, 3) : profilUntukMapel(ctx.input.mapel, ctx.kerangkaProfil, idx);
}

function cocokkanElemen(ctx: GenContext, list: string[], fallback: string[]): string[] {
  const el = ctx.cp.elemen.map((e) => e.nama);
  const hasil = list
    .map((x) => el.find((e) => e.toLowerCase() === x.toLowerCase()) ?? el.find((e) => e.toLowerCase().includes(x.toLowerCase()) || x.toLowerCase().includes(e.toLowerCase())))
    .filter((v): v is string => !!v);
  return hasil.length ? [...new Set(hasil)] : fallback;
}

export function buildRancangan(
  ctx: GenContext,
  rencana: RencanaAI,
  engine: EngineName,
  sumberDaftarIsi: Rancangan["sumberDaftarIsi"],
  babSumber: { no: number; judul: string; subBab: { kode: string; judul: string }[] }[],
): Rancangan {
  const tpl = rencanaTemplate(ctx, babSumber);

  // Bab mengikuti daftar isi guru/katalog bila ada; jika kosong, pakai susunan dari AI.
  const dasar: RencanaBabAI[] = babSumber.length
    ? babSumber.map((b, i) => {
        const ai = rencana.bab.find((x) => x.no === b.no && x.judul) ?? rencana.bab[i];
        const t = tpl.bab[i];
        return {
          ...t,
          ...(ai ?? {}),
          no: b.no,
          judul: b.judul,
          subBab: b.subBab,
          tp: ai?.tp?.filter((x) => x.rumusan.trim()).length ? ai.tp.filter((x) => x.rumusan.trim()) : t.tp,
          elemenCP: cocokkanElemen(ctx, ai?.elemenCP ?? [], t.elemenCP),
          profil: ai?.profil ?? t.profil,
          konsepInti: ai?.konsepInti?.length ? ai.konsepInti : t.konsepInti,
          kataKunci: ai?.kataKunci?.length ? ai.kataKunci : t.kataKunci,
          cpTerkait: ai?.cpTerkait || t.cpTerkait,
          bobot: ai?.bobot && ai.bobot > 0 ? ai.bobot : t.bobot,
        };
      })
    : rencana.bab
        .filter((b) => b.judul.trim())
        .map((b, i) => ({
          ...b,
          no: b.no || i + 1,
          subBab: b.subBab.filter((s) => s.judul).map((s, j) => ({ kode: s.kode || String.fromCharCode(65 + j), judul: s.judul })),
        }));

  // ── Alokasi JP ──
  const jpp = ctx.jpPerPertemuan;
  const totalPertemuan = Math.max(dasar.length, Math.floor(ctx.totalJp / jpp));
  const sisaJp = Math.max(0, ctx.totalJp - totalPertemuan * jpp);
  const pertemuanBab = bagiBerbobot(dasar.map((b) => Math.min(Math.max(b.bobot, 0.5), 5)), totalPertemuan, 2);

  let nomorTP = 0;
  const bab: BabRencana[] = dasar.map((b, bi) => {
    const pertemuan = pertemuanBab[bi];
    const tpRaw = b.tp.slice(0, Math.max(1, Math.min(b.tp.length, pertemuan)));
    const pertemuanTP = bagiBerbobot(tpRaw.map(() => 1), pertemuan, 1);
    const elemenCP = cocokkanElemen(ctx, b.elemenCP, ctx.cp.elemen.slice(0, 1).map((e) => e.nama));
    const profil = cocokkanProfil(ctx, b.profil, bi);
    const tp: TujuanPembelajaran[] = tpRaw.map((t, ti) => {
      nomorTP++;
      const fallback = rumuskanTP(ctx, t.subBab.length ? t.subBab : [b.judul], ti, tpRaw.length, `${b.judul}-${ti}`);
      const extra = bi === dasar.length - 1 && ti === tpRaw.length - 1 ? sisaJp : 0;
      return {
        kode: `TP.${ctx.input.kelas}.${nomorTP}`,
        babNo: b.no,
        rumusan: t.rumusan || fallback.rumusan,
        kompetensi: t.kompetensi || fallback.kompetensi,
        lingkupMateri: t.lingkupMateri || fallback.lingkupMateri,
        elemen: cocokkanElemen(ctx, [t.elemen], elemenCP)[0] ?? "",
        levelKognitif: /^C[1-6]$/.test(t.levelKognitif.trim().toUpperCase()) ? t.levelKognitif.trim().toUpperCase() : fallback.levelKognitif,
        jp: pertemuanTP[ti] * jpp + extra,
        profil,
        subBab: t.subBab.filter((x) => b.subBab.some((s) => s.judul.toLowerCase() === x.toLowerCase())),
      };
    });
    const jp = tp.reduce((a, t) => a + t.jp, 0);
    return {
      no: b.no,
      judul: b.judul,
      subBab: b.subBab,
      elemenCP,
      cpTerkait: b.cpTerkait,
      jp,
      pertemuan,
      profil,
      konsepInti: b.konsepInti.slice(0, 6),
      kataKunci: b.kataKunci.slice(0, 8),
      tp,
    };
  });

  return {
    identitas: ctx.identitas,
    capaianUmum: ctx.cp.capaianUmum,
    elemenCP: ctx.cp.elemen,
    model: ctx.model.key,
    modelNama: ctx.model.nama,
    pendekatan: ctx.model.pendekatan,
    kerangkaProfil: ctx.kerangkaProfil,
    modeKktp: ctx.modeKktp,
    jpPerMinggu: ctx.jpPerMinggu,
    jpPerPertemuan: jpp,
    menitPerJp: ctx.menitPerJp,
    mingguEfektif: ctx.mingguEfektif,
    totalJp: ctx.totalJp,
    sumberDaftarIsi,
    bab,
    engine,
    catatan: ctx.input.opsi.catatan ?? "",
  };
}
