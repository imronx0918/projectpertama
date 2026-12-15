"use client";
import type { DokumenSet, JenisDokumen, PerangkatRecord } from "@/lib/types";
import type { SchoolConfigData } from "@/lib/integration/types";
import { labelKerangkaProfil } from "@/lib/kurikulum/profil";
import { AsesmenView, AtpView, Identitas, KktpView, Kop, LampiranView, ModulView, Pengesahan, PromesView, ProtaView } from "./views";

export const JUDUL_DOK: Record<JenisDokumen, string> = {
  atp: "Analisis Capaian Pembelajaran, Tujuan Pembelajaran, dan Alur Tujuan Pembelajaran",
  prota: "Program Tahunan (Prota)",
  promes: "Program Semester (Promes)",
  modul: "Modul Ajar",
  kktp: "Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)",
  lampiran: "Lampiran Modul Ajar: LKPD, Bahan Bacaan, Glosarium & Daftar Pustaka",
  asesmen: "Instrumen Asesmen: Diagnostik, Formatif, dan Sumatif",
};

export function DocSwitch({
  jenis, dok, p, s, onRegen, busyBab, withKop = true,
}: {
  jenis: JenisDokumen;
  dok: Partial<DokumenSet>;
  p: PerangkatRecord;
  s: SchoolConfigData;
  onRegen?: (babNo: number) => void;
  busyBab?: number | null;
  withKop?: boolean;
}) {
  const r = p.rancangan!;
  const extra: [string, string][] =
    jenis === "atp"
      ? [["Buku Pegangan", p.input.judulBuku || "-"], ["Model Pembelajaran", r.modelNama], ["Kerangka Profil", labelKerangkaProfil(r.kerangkaProfil)]]
      : jenis === "prota"
        ? [["Alokasi per Minggu", `${r.jpPerMinggu} JP`]]
        : jenis === "promes"
          ? [["Alokasi", `${r.jpPerMinggu} JP/minggu · ${r.jpPerPertemuan} JP/pertemuan`]]
          : [];
  let body: React.ReactNode = <p className="text-muted">Dokumen belum tersedia.</p>;
  if (jenis === "atp" && dok.atp) body = <AtpView d={dok.atp} r={r} />;
  if (jenis === "prota" && dok.prota) body = <ProtaView d={dok.prota} />;
  if (jenis === "promes" && dok.promes) body = <PromesView d={dok.promes} />;
  if (jenis === "modul" && dok.modul) body = <ModulView d={dok.modul} r={r} p={p} s={s} onRegen={onRegen} busyBab={busyBab} />;
  if (jenis === "kktp" && dok.kktp) body = <KktpView d={dok.kktp} r={r} onRegen={onRegen} busyBab={busyBab} />;
  if (jenis === "lampiran" && dok.lampiran) body = <LampiranView d={dok.lampiran} onRegen={onRegen} busyBab={busyBab} />;
  if (jenis === "asesmen" && dok.asesmen) body = <AsesmenView d={dok.asesmen} r={r} onRegen={onRegen} busyBab={busyBab} />;
  return (
    <div className="doc">
      {withKop && <Kop s={s} />}
      {jenis !== "modul" && (
        <>
          <h2>{JUDUL_DOK[jenis]}{jenis === "promes" && dok.promes ? ` — Semester ${dok.promes.semester}` : ""}</h2>
          <Identitas p={p} s={s} extra={extra} />
        </>
      )}
      {body}
      <Pengesahan p={p} s={s} />
    </div>
  );
}
