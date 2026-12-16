/**
 * Ekspor dokumen resmi ke Microsoft Word (.docx) dengan Kop Surat sekolah dinamis,
 * ukuran kertas A4 / F4 (21,5 × 33 cm), tabel terstruktur, dan blok tanda tangan pengesahan.
 */
import {
  AlignmentType, BorderStyle, Document, Footer, ImageRun, Packer, PageNumber, PageOrientation,
  Paragraph, ShadingType, Table, TableCell, TableLayoutType, TableRow, TextRun, VerticalAlign, WidthType,
  convertMillimetersToTwip, type ISectionOptions, type ParagraphChild,
} from "docx";
import type {
  DokATP, DokAsesmen, DokKKTP, DokLampiran, DokModul, DokPromes, DokProta, JenisDokumen,
  ModulUnit, PerangkatRecord, UkuranKertas,
} from "@/lib/types";
import { LABEL_DOKUMEN } from "@/lib/types";
import { getSchoolConfig, type SchoolConfigData } from "@/lib/integration/adapter";
import { romawi } from "@/lib/kurikulum/fase";
import { labelKerangkaProfil } from "@/lib/kurikulum/profil";
import { KOP_UKURAN_DEFAULT, type KopUkuranKey } from "@/lib/kop";

export type JenisEkspor = JenisDokumen | "paket";

const FONT = "Times New Roman";
const SZ = 22; // 11 pt
const SZ_TABEL = 20; // 10 pt
const HEAD_FILL = "D9E7E1";
const MUTED_FILL = "EEEEEE";

const KERTAS: Record<UkuranKertas, { w: number; h: number }> = {
  A4: { w: convertMillimetersToTwip(210), h: convertMillimetersToTwip(297) },
  F4: { w: convertMillimetersToTwip(215), h: convertMillimetersToTwip(330) },
};
const MARGIN = { top: convertMillimetersToTwip(20), bottom: convertMillimetersToTwip(20), left: convertMillimetersToTwip(25), right: convertMillimetersToTwip(20) };

interface Ctx {
  p: PerangkatRecord;
  s: SchoolConfigData;
  paper: UkuranKertas;
}

/* ───────────── Primitif ───────────── */
const run = (text: string, o: { bold?: boolean; italics?: boolean; size?: number; allCaps?: boolean; color?: string } = {}) =>
  new TextRun({ text, font: FONT, size: o.size ?? SZ, bold: o.bold, italics: o.italics, allCaps: o.allCaps, color: o.color });

function para(text: string | ParagraphChild[], o: { bold?: boolean; align?: "left" | "center" | "right" | "both"; size?: number; after?: number; before?: number; indent?: number; italics?: boolean; keepNext?: boolean } = {}) {
  const align = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT, both: AlignmentType.JUSTIFIED }[o.align ?? "left"];
  return new Paragraph({
    alignment: align,
    spacing: { after: o.after ?? 80, before: o.before ?? 0, line: 276 },
    indent: o.indent ? { left: o.indent } : undefined,
    keepNext: o.keepNext,
    children: typeof text === "string" ? [run(text, { bold: o.bold, size: o.size, italics: o.italics })] : text,
  });
}

const judul = (text: string, size = 26) => para([run(text, { bold: true, size, allCaps: true })], { align: "center", after: 60 });
const subjudul = (text: string) => para([run(text, { bold: true, size: 24 })], { before: 160, after: 80, keepNext: true });
const heading3 = (text: string) => para([run(text, { bold: true })], { before: 100, after: 60, keepNext: true });

function bullets(items: string[], numbered = false, indent = 360): Paragraph[] {
  return items.filter(Boolean).map((t, i) =>
    new Paragraph({
      spacing: { after: 40, line: 264 },
      indent: { left: indent, hanging: 280 },
      alignment: AlignmentType.JUSTIFIED,
      children: [run(`${numbered ? `${i + 1}.` : "•"}\t${t}`)],
      tabStops: [{ type: "left", position: indent }],
    }),
  );
}

const border = { style: BorderStyle.SINGLE, size: 4, color: "555555" };
const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const BORDERS = { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border };
const NO_BORDERS = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder, insideHorizontal: noBorder, insideVertical: noBorder };

interface CellOpt {
  bold?: boolean;
  fill?: string;
  align?: "left" | "center" | "right";
  colSpan?: number;
  rowSpan?: number;
  width?: number; // persen
  size?: number;
}

function cell(content: string | string[] | Paragraph[], o: CellOpt = {}): TableCell {
  const align = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT }[o.align ?? "left"];
  const children =
    Array.isArray(content) && content[0] instanceof Paragraph
      ? (content as Paragraph[])
      : (Array.isArray(content) ? (content as string[]) : [content as string]).map(
          (t) => new Paragraph({ alignment: align, spacing: { after: 0, line: 252 }, children: [run(t ?? "", { bold: o.bold, size: o.size ?? SZ_TABEL })] }),
        );
  return new TableCell({
    children: children.length ? children : [new Paragraph("")],
    columnSpan: o.colSpan,
    rowSpan: o.rowSpan,
    verticalAlign: VerticalAlign.TOP,
    shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: "auto" } : undefined,
    width: o.width ? { size: o.width, type: WidthType.PERCENTAGE } : undefined,
    margins: { top: 50, bottom: 50, left: 80, right: 80 },
  });
}

function table(header: string[] | null, rows: (string | TableCell)[][], widths?: number[], o: { borders?: boolean; headerRows?: TableRow[] } = {}) {
  const hdr = header
    ? [new TableRow({ tableHeader: true, children: header.map((h, i) => cell(h, { bold: true, fill: HEAD_FILL, align: "center", width: widths?.[i] })) })]
    : [];
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.AUTOFIT,
    borders: o.borders === false ? NO_BORDERS : BORDERS,
    rows: [
      ...(o.headerRows ?? []),
      ...hdr,
      ...rows.map((r) => new TableRow({ cantSplit: true, children: r.map((c, i) => (c instanceof TableCell ? c : cell(c, { width: widths?.[i] }))) })),
    ],
  });
}

/** Tabel identitas tanpa garis: label | : | isi */
function kv(rows: [string, string][]) {
  return table(
    null,
    rows.map(([k, v]) => [cell(k, { width: 30, size: SZ }), cell(":", { width: 3, size: SZ }), cell(v, { width: 67, size: SZ })]),
    undefined,
    { borders: false },
  );
}

const spacer = (after = 120) => new Paragraph({ spacing: { after }, children: [] });

/* ───────────── Kop surat & tanda tangan ───────────── */
function imageFromDataUrl(dataUrl: string | null, size = 70): ImageRun | null {
  if (!dataUrl) return null;
  const m = dataUrl.match(/^data:image\/(png|jpe?g|gif|bmp);base64,(.+)$/i);
  if (!m) return null;
  const type = (m[1].toLowerCase().startsWith("jp") ? "jpg" : m[1].toLowerCase()) as "png" | "jpg" | "gif" | "bmp";
  try {
    return new ImageRun({ type, data: Buffer.from(m[2], "base64"), transformation: { width: size, height: size } });
  } catch {
    return null;
  }
}

function kop(c: Ctx): (Paragraph | Table)[] {
  const s = c.s;
  const hp = (k: KopUkuranKey) => (s[k] ?? KOP_UKURAN_DEFAULT[k]) * 2; // pt → half-point
  const kiri = imageFromDataUrl(s.logoDataUrl);
  const kanan = imageFromDataUrl(s.logoKananUrl);
  const tengah: Paragraph[] = [
    ...(s.instansiInduk1 ? [para([run(s.instansiInduk1, { bold: true, size: hp("kopUkuranInstansi"), allCaps: true })], { align: "center", after: 0 })] : []),
    ...(s.instansiInduk2 ? [para([run(s.instansiInduk2, { bold: true, size: hp("kopUkuranInstansi"), allCaps: true })], { align: "center", after: 0 })] : []),
    para([run(s.namaSekolah || "NAMA SEKOLAH", { bold: true, size: hp("kopUkuranSekolah"), allCaps: true })], { align: "center", after: 0 }),
    ...(s.npsn ? [para([run(`NPSN: ${s.npsn}`, { size: hp("kopUkuranAlamat") })], { align: "center", after: 0 })] : []),
    para([run([s.alamat, s.kota].filter(Boolean).join(", "), { size: hp("kopUkuranAlamat") })], { align: "center", after: 0 }),
    ...(s.telepon || s.email || s.website
      ? [para([run([s.telepon && `Telp. ${s.telepon}`, s.email && `Email: ${s.email}`, s.website].filter(Boolean).join(" · "), { size: hp("kopUkuranKontak") })], { align: "center", after: 0 })]
      : []),
  ];
  const imgCell = (img: ImageRun | null) =>
    new TableCell({ width: { size: 14, type: WidthType.PERCENTAGE }, verticalAlign: VerticalAlign.CENTER, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: img ? [img] : [] })] });
  const t = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: [new TableRow({ children: [imgCell(kiri), new TableCell({ width: { size: 72, type: WidthType.PERCENTAGE }, verticalAlign: VerticalAlign.CENTER, children: tengah }), imgCell(kanan)] })],
  });
  const garis = new Paragraph({
    spacing: { after: 160 },
    border: { bottom: { style: BorderStyle.THICK_THIN_MEDIUM_GAP, size: 18, color: "000000", space: 1 } },
    children: [],
  });
  return [t, garis];
}

function tanggalIndonesia(d = new Date()): string {
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function ttd(c: Ctx): Table {
  const { p, s } = c;
  const nomor = (jenis: string, n: string) => (n ? `${jenis}. ${n}` : `${jenis}. -`);
  const kolom = (lines: [string, boolean?][]) =>
    new TableCell({
      width: { size: 50, type: WidthType.PERCENTAGE },
      children: lines.map(([t, b]) => para([run(t, { bold: b })], { align: "center", after: 0 })),
    });
  const jenisNomorGuru = p.input.jenisNomor === "-" ? "NIP/NIY" : p.input.jenisNomor;
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          kolom([["Mengetahui,"], [`Kepala ${s.namaSekolah || "Sekolah"}`], [""], [""], [""], [""], [s.kepalaSekolah || "(.................................)", true], [nomor("NIP", s.nipKepala)]]),
          kolom([[`${s.kota || "................"}, ${tanggalIndonesia()}`], ["Guru Mata Pelajaran"], [""], [""], [""], [""], [p.input.namaGuru, true], [nomor(jenisNomorGuru, p.input.nipGuru)]]),
        ],
      }),
    ],
  });
}

function identitas(c: Ctx, extra: [string, string][] = []): Table {
  const i = c.p.input;
  const rows: [string, string][] = [
    ["Satuan Pendidikan", c.s.namaSekolah || "-"],
    ["Mata Pelajaran", i.mapel],
    ...(i.jenjang === "SMK" && i.konsentrasi ? ([["Program/Konsentrasi Keahlian", c.p.rancangan?.identitas.programKeahlian ? `${c.p.rancangan.identitas.programKeahlian} / ${c.p.rancangan.identitas.konsentrasi}` : i.konsentrasi]] as [string, string][]) : []),
    ["Fase / Kelas", `${c.p.fase} / ${romawi(i.kelas)} (${i.kelas})`],
    ["Semester", i.semester],
    ["Tahun Pelajaran", i.tahunPelajaran],
    ["Penyusun", i.namaGuru],
    ...extra,
  ];
  return kv(rows);
}

/* ───────────── Isi per dokumen ───────────── */
function isiATP(c: Ctx, d: DokATP): (Paragraph | Table)[] {
  const r = c.p.rancangan!;
  return [
    judul("Analisis Capaian Pembelajaran, Tujuan Pembelajaran,"),
    judul("dan Alur Tujuan Pembelajaran (ATP)"),
    spacer(80),
    identitas(c, [["Buku Pegangan", c.p.input.judulBuku || "-"]]),
    subjudul("A. Capaian Pembelajaran"),
    para(d.capaianUmum, { align: "both" }),
    table(["No", "Elemen", "Capaian Pembelajaran"], d.elemen.map((e, i) => [String(i + 1), e.nama, e.deskripsi]), [6, 24, 70]),
    subjudul("B. Analisis CP menjadi Tujuan Pembelajaran"),
    table(
      ["No", "Elemen", "Kompetensi", "Lingkup Materi (Bab/Sub-bab Buku)", "Kode TP"],
      d.analisis.map((a, i) => [String(i + 1), a.elemen, a.kompetensi, a.lingkupMateri, a.tpKode]),
      [6, 20, 14, 46, 14],
    ),
    subjudul("C. Alur Tujuan Pembelajaran"),
    table(
      ["No", "Kode TP", "Tujuan Pembelajaran", "Bab / Sub-bab", "JP", labelKerangkaProfil(r.kerangkaProfil)],
      d.atp.map((a) => [String(a.no), a.tpKode, a.tujuan, `${a.bab}${a.subBab ? `\n${a.subBab}` : ""}`, String(a.jp), a.profil]),
      [5, 9, 36, 24, 6, 20],
    ),
    para(`Total alokasi waktu: ${d.atp.reduce((x, a) => x + a.jp, 0)} JP · Teknik asesmen: ${d.atp[0]?.asesmen ?? "-"}`, { before: 80, italics: true }),
  ];
}

function isiProta(c: Ctx, d: DokProta): (Paragraph | Table)[] {
  return [
    judul("Program Tahunan (Prota)"),
    spacer(80),
    identitas(c, [["Alokasi per Minggu", `${d.jpPerMinggu} JP`]]),
    subjudul("A. Distribusi Materi dan Alokasi Waktu"),
    table(
      ["Semester", "No", "Bab / Materi Pokok", "Kode TP", "Alokasi (JP)", "Keterangan"],
      [
        ...d.rows.map((r) => [r.semester, String(r.no), r.materi, r.tp, String(r.jp), r.keterangan]),
        [cell("Jumlah", { bold: true, colSpan: 4, align: "right" }), cell(String(d.rows.reduce((a, r) => a + r.jp, 0)), { bold: true, align: "center" }), cell("")],
      ],
      [11, 5, 38, 20, 10, 16],
    ),
    subjudul("B. Rincian Minggu Efektif"),
    table(
      ["Semester", "Jumlah Minggu", "Minggu Efektif", "Minggu Tidak Efektif", "JP Efektif", "JP Terpakai", "Keterangan"],
      d.ringkasan.map((r) => [r.semester, String(r.mingguTotal), String(r.mingguEfektif), String(r.mingguTidakEfektif), String(r.jpEfektif), String(r.jpTerpakai), r.keterangan]),
    ),
  ];
}

function isiPromes(c: Ctx, d: DokPromes): (Paragraph | Table)[] {
  const n = d.kalender.length;
  const fillFor = (i: number) => (d.kalender[i].jenis === "efektif" ? undefined : MUTED_FILL);
  const headerRows = [
    new TableRow({
      tableHeader: true,
      children: [
        cell("No", { bold: true, fill: HEAD_FILL, align: "center", rowSpan: 2, size: 16 }),
        cell("Kode TP", { bold: true, fill: HEAD_FILL, align: "center", rowSpan: 2, size: 16 }),
        cell("Bab / Lingkup Materi", { bold: true, fill: HEAD_FILL, align: "center", rowSpan: 2, size: 16 }),
        cell("JP", { bold: true, fill: HEAD_FILL, align: "center", rowSpan: 2, size: 16 }),
        ...d.bulan.map((b) => cell(b.nama, { bold: true, fill: HEAD_FILL, align: "center", colSpan: b.jumlahMinggu, size: 16 })),
      ],
    }),
    new TableRow({
      tableHeader: true,
      children: d.kalender.map((w, i) => cell(String(w.mingguKe), { bold: true, fill: fillFor(i) ?? HEAD_FILL, align: "center", size: 16 })),
    }),
  ];
  const rows = d.rows.map((r) => [
    cell(String(r.no), { align: "center", size: 16 }),
    cell(r.kode, { size: 16 }),
    cell(r.materi, { size: 16, width: 26 }),
    cell(r.jp ? String(r.jp) : "", { align: "center", size: 16 }),
    ...Array.from({ length: n }, (_, i) => cell(r.sel[i] ?? "", { align: "center", size: 14, fill: fillFor(i), bold: r.jenis === "khusus" })),
  ]);
  return [
    judul(`Program Semester (Promes) — Semester ${d.semester}`),
    spacer(60),
    identitas(c),
    spacer(80),
    table(null, rows, undefined, { headerRows }),
    heading3("Keterangan:"),
    ...bullets(d.keterangan),
  ];
}

function pertemuanTable(u: ModulUnit["pertemuan"][number]): Table {
  const sect = (label: string, items: { tahap: string; deskripsi: string; menit: number }[]) => [
    [cell(label, { bold: true, fill: MUTED_FILL, colSpan: 3 })],
    ...items.map((l) => [cell(l.tahap, { width: 24 }), cell(l.deskripsi, { width: 62 }), cell(`${l.menit} menit`, { align: "center", width: 14 })]),
  ];
  return table(["Tahap / Sintaks", "Kegiatan Pembelajaran", "Waktu"], [...sect("Pendahuluan", u.pendahuluan), ...sect("Kegiatan Inti", u.inti), ...sect("Penutup", u.penutup)], [24, 62, 14]);
}

function isiModulUnit(c: Ctx, u: ModulUnit, lampiran: DokLampiran | undefined, asesmen: DokAsesmen | undefined, kktp: DokKKTP | undefined): (Paragraph | Table)[] {
  const i = c.p.input;
  const r = c.p.rancangan!;
  const idt = r.identitas;
  const lk = lampiran?.lkpd.find((x) => x.babNo === u.babNo);
  const bb = lampiran?.bahanBacaan.find((x) => x.babNo === u.babNo);
  const tpKode = new Set(r.bab.find((b) => b.no === u.babNo)?.tp.map((t) => t.kode) ?? []);
  const soal = asesmen ? [...asesmen.pg, ...asesmen.uraian].filter((s) => s.babNo === u.babNo) : [];
  return [
    judul("Modul Ajar"),
    para([run(`Bab ${u.babNo}: ${u.judul}`, { bold: true, size: 24 })], { align: "center", after: 120 }),
    subjudul("I. INFORMASI UMUM"),
    kv([
      ["Nama Penyusun", `${i.namaGuru}${i.nipGuru ? ` (${i.jenisNomor} ${i.nipGuru})` : ""}`],
      ["Satuan Pendidikan", c.s.namaSekolah || "-"],
      ["Tahun Pelajaran", i.tahunPelajaran],
      ["Jenjang / Fase / Kelas", `${i.jenjang} / ${c.p.fase} / ${romawi(i.kelas)}`],
      ["Mata Pelajaran", i.mapel],
      ...(i.jenjang === "SMK" && idt.konsentrasi ? ([["Konsentrasi Keahlian", `${idt.programKeahlian ? idt.programKeahlian + " / " : ""}${idt.konsentrasi}`]] as [string, string][]) : []),
      ["Semester", i.semester],
      ["Alokasi Waktu", u.alokasi],
      ["Model Pembelajaran", u.modelPembelajaran],
      ["Moda Pembelajaran", u.modaPembelajaran],
    ]),
    heading3("A. Kompetensi Awal"),
    para(u.kompetensiAwal, { align: "both" }),
    heading3(`B. ${labelKerangkaProfil(r.kerangkaProfil)}`),
    ...bullets(u.profil),
    heading3("C. Sarana dan Prasarana"),
    ...bullets(u.saranaPrasarana),
    heading3("D. Target Peserta Didik"),
    para(u.targetPesertaDidik, { align: "both" }),
    subjudul("II. KOMPONEN INTI"),
    heading3("A. Tujuan Pembelajaran"),
    ...bullets(u.tujuan, true),
    heading3("B. Pemahaman Bermakna"),
    ...bullets(u.pemahamanBermakna),
    heading3("C. Pertanyaan Pemantik"),
    ...bullets(u.pertanyaanPemantik, true),
    heading3("D. Persiapan Pembelajaran"),
    ...bullets(u.persiapan, true),
    heading3("E. Kegiatan Pembelajaran"),
    ...u.pertemuan.flatMap((p) => [
      para([run(`Pertemuan ke-${p.ke}`, { bold: true }), run(` (${p.tpKode} · ${p.jp} JP) — ${p.subBab}`)], { before: 80, keepNext: true }),
      pertemuanTable(p),
    ]),
    heading3("F. Asesmen"),
    ...bullets([
      "Asesmen diagnostik (awal): kognitif & non-kognitif — lihat dokumen Instrumen Asesmen.",
      "Asesmen formatif: observasi sikap, LKPD, dan rubrik unjuk kerja selama proses pembelajaran.",
      `Asesmen sumatif lingkup materi Bab ${u.babNo}: ${soal.length} butir soal (lihat Instrumen Asesmen & KKTP).`,
    ]),
    heading3("G. Pembelajaran Berdiferensiasi"),
    kv([
      ["Diferensiasi Konten", u.diferensiasi.konten],
      ["Diferensiasi Proses", u.diferensiasi.proses],
      ["Diferensiasi Produk", u.diferensiasi.produk],
    ]),
    heading3("H. Refleksi Guru"),
    ...bullets(u.refleksiGuru, true),
    heading3("I. Refleksi Peserta Didik"),
    ...bullets(u.refleksiPesertaDidik, true),
    ...(kktp
      ? [
          heading3("J. Kriteria Ketercapaian Tujuan Pembelajaran (ringkas)"),
          table(
            ["Kode TP", "Baru Berkembang", "Layak", "Cakap", "Mahir"],
            kktp.kriteria.filter((k) => tpKode.has(k.tpKode)).map((k) => [k.tpKode, k.rubrik.baruBerkembang, k.rubrik.layak, k.rubrik.cakap, k.rubrik.mahir]),
            [10, 22, 22, 23, 23],
          ),
        ]
      : []),
    subjudul("III. LAMPIRAN"),
    ...(lk ? [heading3("Lampiran 1. Lembar Kerja Peserta Didik (LKPD)"), ...isiLKPD(lk)] : []),
    ...(bb ? [heading3("Lampiran 2. Bahan Bacaan Guru & Peserta Didik"), ...isiBahan(bb)] : []),
    ...(lampiran
      ? [
          heading3("Lampiran 3. Glosarium"),
          table(["Istilah", "Definisi"], lampiran.glosarium.map((g) => [g.istilah, g.definisi]), [28, 72]),
          heading3("Lampiran 4. Daftar Pustaka"),
          ...bullets(lampiran.daftarPustaka),
        ]
      : []),
  ];
}

function isiLKPD(l: DokLampiran["lkpd"][number]): (Paragraph | Table)[] {
  return [
    para([run(l.judul, { bold: true, size: 24 })], { align: "center", after: 60 }),
    para(`Tujuan Pembelajaran: ${l.tpKode}`, { align: "center", italics: true }),
    kv([["Nama Anggota Kelompok", "1. .................... 2. .................... 3. .................... 4. ...................."], ["Kelas / Kelompok", "........................................"]]),
    heading3("Petunjuk Belajar"),
    ...bullets(l.petunjuk, true),
    heading3("Alat dan Bahan"),
    ...bullets(l.alatBahan),
    heading3("Langkah Kerja"),
    ...bullets(l.langkahKerja, true),
    heading3("Tabel Kerja"),
    table(l.tabel.kolom, l.tabel.baris.map((b) => l.tabel.kolom.map((_, i) => b[i] ?? ""))),
    heading3("Pertanyaan Diskusi"),
    ...bullets(l.pertanyaan, true),
    heading3("Rubrik Penilaian LKPD"),
    table(["Aspek", "4 (Sangat Baik)", "3 (Baik)", "2 (Cukup)", "1 (Perlu Bimbingan)"], l.rubrik.map((r) => [r.aspek, r.skor4, r.skor3, r.skor2, r.skor1])),
  ];
}

function isiBahan(b: DokLampiran["bahanBacaan"][number]): (Paragraph | Table)[] {
  return [
    para([run(b.judul, { bold: true, size: 24 })], { after: 60 }),
    para(b.pengantar, { align: "both" }),
    ...b.bagian.flatMap((x) => [
      para([run(x.subBab, { bold: true })], { before: 80, keepNext: true }),
      para(x.uraian, { align: "both" }),
      ...(x.konsepKunci.length ? [para([run("Konsep kunci: ", { bold: true }), run(x.konsepKunci.join("; "))])] : []),
      ...(x.contoh ? [para([run("Contoh: ", { bold: true, italics: true }), run(x.contoh, { italics: true })], { align: "both" })] : []),
    ]),
    ...(b.rangkuman.length ? [para([run("Rangkuman", { bold: true })], { before: 80 }), ...bullets(b.rangkuman)] : []),
  ];
}

function isiKKTP(c: Ctx, d: DokKKTP): (Paragraph | Table)[] {
  const tabelUtama =
    d.mode === "deskripsi"
      ? table(["Kode TP", "Tujuan Pembelajaran", "Tercapai", "Belum Tercapai"], d.kriteria.map((k) => [k.tpKode, k.tujuan, k.deskripsi.tercapai, k.deskripsi.belumTercapai]), [9, 35, 28, 28])
      : d.mode === "interval"
        ? table(["Kode TP", "Tujuan Pembelajaran", "Indikator Ketercapaian", "0–40", "41–65", "66–85", "86–100"], d.kriteria.map((k) => [k.tpKode, k.tujuan, k.indikator, "", "", "", ""]), [9, 33, 30, 7, 7, 7, 7])
        : table(
            ["Kode TP", "Tujuan Pembelajaran", "Baru Berkembang", "Layak", "Cakap", "Mahir"],
            d.kriteria.map((k) => [k.tpKode, k.tujuan, k.rubrik.baruBerkembang, k.rubrik.layak, k.rubrik.cakap, k.rubrik.mahir]),
            [8, 24, 17, 17, 17, 17],
          );
  return [
    judul("Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)"),
    spacer(80),
    identitas(c, [["Pendekatan KKTP", d.mode === "rubrik" ? "Rubrik 4 skala" : d.mode === "deskripsi" ? "Deskripsi kriteria" : "Interval nilai"]]),
    subjudul("A. Kriteria per Tujuan Pembelajaran"),
    tabelUtama,
    subjudul("B. Interval Nilai dan Tindak Lanjut"),
    table(["Kategori", "Interval Nilai", "Tindak Lanjut"], d.interval.map((x) => [x.label, x.rentang, x.tindakLanjut]), [22, 18, 60]),
    subjudul("C. Rencana Tindak Lanjut"),
    heading3("Remedial"),
    ...bullets(d.tindakLanjut.remedial),
    heading3("Pengayaan"),
    ...bullets(d.tindakLanjut.pengayaan),
  ];
}

function isiLampiran(c: Ctx, d: DokLampiran): (Paragraph | Table)[] {
  return [
    judul("Lampiran Modul Ajar"),
    judul("LKPD, Bahan Bacaan, Glosarium & Daftar Pustaka", 22),
    spacer(80),
    identitas(c),
    subjudul("A. Lembar Kerja Peserta Didik (LKPD)"),
    ...d.lkpd.flatMap((l) => [...isiLKPD(l), spacer(200)]),
    subjudul("B. Bahan Bacaan Guru & Peserta Didik"),
    ...d.bahanBacaan.flatMap((b) => [...isiBahan(b), spacer(120)]),
    subjudul("C. Glosarium"),
    table(["No", "Istilah", "Definisi"], d.glosarium.map((g, i) => [String(i + 1), g.istilah, g.definisi]), [6, 26, 68]),
    subjudul("D. Daftar Pustaka"),
    ...bullets(d.daftarPustaka),
  ];
}

const HURUF = ["A", "B", "C", "D", "E"];
function isiAsesmen(c: Ctx, d: DokAsesmen, kktp?: DokKKTP): (Paragraph | Table)[] {
  const blankRows = (n: number, cols: number) => Array.from({ length: n }, (_, i) => [String(i + 1), ...Array(cols - 1).fill("")]);
  return [
    judul("Instrumen Asesmen"),
    judul("Diagnostik, Formatif, dan Sumatif", 22),
    spacer(80),
    identitas(c),
    subjudul("A. Asesmen Diagnostik (Awal)"),
    heading3("1. Diagnostik Kognitif"),
    table(["No", "Pertanyaan", "Tujuan"], d.diagnostikKognitif.map((x) => [String(x.no), x.pertanyaan, x.tujuan]), [6, 64, 30]),
    heading3("2. Diagnostik Non-Kognitif"),
    table(["No", "Pertanyaan", "Aspek"], d.diagnostikNonKognitif.map((x) => [String(x.no), x.pertanyaan, x.aspek]), [6, 64, 30]),
    heading3("Tindak Lanjut Hasil Diagnostik"),
    ...bullets(d.tindakLanjutDiagnostik),
    subjudul("B. Asesmen Formatif"),
    heading3("1. Aspek dan Indikator Observasi"),
    table(["No", "Aspek", "Indikator"], d.formatifObservasi.map((x, i) => [String(i + 1), x.aspek, x.indikator]), [6, 34, 60]),
    heading3("2. Lembar Observasi (skor 1–4)"),
    table(["No", "Nama Peserta Didik", ...d.formatifObservasi.map((_, i) => `A${i + 1}`), "Jumlah"], blankRows(8, d.formatifObservasi.length + 3)),
    para(`Keterangan: ${d.formatifObservasi.map((x, i) => `A${i + 1} = ${x.aspek}`).join("; ")}.`, { italics: true, size: 18 }),
    heading3("3. Rubrik Unjuk Kerja"),
    table(["Aspek", "4 (Sangat Baik)", "3 (Baik)", "2 (Cukup)", "1 (Perlu Bimbingan)"], d.formatifUnjukKerja.map((r) => [r.aspek, r.skor4, r.skor3, r.skor2, r.skor1])),
    subjudul("C. Asesmen Sumatif"),
    heading3("1. Kisi-Kisi Soal"),
    table(["No", "Bentuk", "Kode TP", "Materi (Bab)", "Indikator Soal", "Level"], d.kisiKisi.map((k) => [String(k.no), k.jenis, k.tpKode, k.materi, k.indikator, k.level]), [6, 10, 10, 20, 46, 8]),
    heading3("2. Naskah Soal"),
    para([run("I. Pilihan Ganda — ", { bold: true }), run("Pilihlah satu jawaban yang paling tepat!")]),
    ...d.pg.flatMap((s) => [
      ...(s.stimulus ? [para([run(`${s.no}. `, { bold: true }), run(s.stimulus, { italics: true })], { align: "both", after: 20, keepNext: true }), para(s.pertanyaan, { indent: 360, after: 20, keepNext: true })] : [para([run(`${s.no}. `, { bold: true }), run(s.pertanyaan)], { align: "both", after: 20, keepNext: true })]),
      ...s.opsi.map((o, i) => para(`${HURUF[i]}. ${o}`, { indent: 720, after: 0, keepNext: i < s.opsi.length - 1 })),
      spacer(60),
    ]),
    para([run("II. Uraian — ", { bold: true }), run("Jawablah pertanyaan berikut dengan jelas dan lengkap!")], { before: 120 }),
    ...d.uraian.flatMap((s) => [
      ...(s.stimulus ? [para([run(`${s.no}. `, { bold: true }), run(s.stimulus, { italics: true })], { align: "both", after: 20, keepNext: true }), para(s.pertanyaan, { indent: 360 })] : [para([run(`${s.no}. `, { bold: true }), run(s.pertanyaan)], { align: "both" })]),
    ]),
    heading3("3. Kunci Jawaban Pilihan Ganda"),
    table(["No", "Kunci", "Pembahasan Singkat"], d.pg.map((s) => [String(s.no), s.kunci, s.pembahasan]), [8, 10, 82]),
    heading3("4. Kunci dan Pedoman Penskoran Uraian"),
    table(["No", "Kunci Jawaban", "Pedoman Skor", "Skor Maks"], d.uraian.map((s) => [String(s.no), s.kunci, s.pedoman.join("\n"), String(s.skorMaks)]), [6, 50, 34, 10]),
    heading3("5. Pengolahan Nilai"),
    ...bullets(d.pedomanPenskoran),
    ...(kktp ? [table(["Kategori", "Interval", "Tindak Lanjut"], kktp.interval.map((x) => [x.label, x.rentang, x.tindakLanjut]), [22, 18, 60])] : []),
  ];
}

/* ───────────── Rakit dokumen ───────────── */
function section(c: Ctx, children: (Paragraph | Table)[], landscape = false, label = ""): ISectionOptions {
  const k = KERTAS[c.paper];
  return {
    properties: {
      page: {
        size: { width: k.w, height: k.h, orientation: landscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT },
        margin: landscape ? { top: MARGIN.left, bottom: MARGIN.right, left: MARGIN.top, right: MARGIN.bottom } : MARGIN,
      },
    },
    footers: {
      default: new Footer({
        children: [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              run(`${label} · ${c.p.input.mapel} Kelas ${romawi(c.p.input.kelas)} · Hal. `, { size: 16, color: "666666" }),
              new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: "666666" }),
            ],
          }),
        ],
      }),
    },
    children: [...kop(c), ...children, spacer(240), ttd(c)],
  };
}

function sectionsFor(c: Ctx, jenis: JenisDokumen): ISectionOptions[] {
  const d = c.p.dokumen;
  const L = LABEL_DOKUMEN[jenis];
  switch (jenis) {
    case "atp":
      return d.atp ? [section(c, isiATP(c, d.atp), false, L)] : [];
    case "prota":
      return d.prota ? [section(c, isiProta(c, d.prota), false, L)] : [];
    case "promes":
      return d.promes ? [section(c, isiPromes(c, d.promes), true, L)] : [];
    case "modul":
      return d.modul ? d.modul.units.map((u) => section(c, isiModulUnit(c, u, d.lampiran, d.asesmen, d.kktp), false, `${L} Bab ${u.babNo}`)) : [];
    case "kktp":
      return d.kktp ? [section(c, isiKKTP(c, d.kktp), false, L)] : [];
    case "lampiran":
      return d.lampiran ? [section(c, isiLampiran(c, d.lampiran), false, L)] : [];
    case "asesmen":
      return d.asesmen ? [section(c, isiAsesmen(c, d.asesmen, d.kktp), false, L)] : [];
  }
}

export const URUTAN_EKSPOR: JenisDokumen[] = ["atp", "prota", "promes", "modul", "kktp", "lampiran", "asesmen"];

export async function buildDocx(p: PerangkatRecord, jenis: JenisEkspor, paper?: UkuranKertas): Promise<Buffer> {
  if (!p.rancangan) throw new Error("Perangkat belum memiliki rancangan");
  const s = await getSchoolConfig();
  const c: Ctx = { p, s, paper: paper ?? s.kertasDefault };
  const sections = jenis === "paket" ? URUTAN_EKSPOR.flatMap((j) => sectionsFor(c, j)) : sectionsFor(c, jenis);
  if (!sections.length) throw new Error("Dokumen belum tersedia");
  const doc = new Document({
    creator: p.input.namaGuru || "SAPP",
    title: `${jenis === "paket" ? "Perangkat Pembelajaran" : LABEL_DOKUMEN[jenis]} ${p.input.mapel} Kelas ${p.input.kelas}`,
    description: "Dihasilkan oleh SAPP — Sistem Automasi Perangkat Pembelajaran",
    styles: { default: { document: { run: { font: FONT, size: SZ } } } },
    sections,
  });
  return Packer.toBuffer(doc);
}

export function namaFile(p: PerangkatRecord, jenis: JenisEkspor, paper: UkuranKertas): string {
  const label = jenis === "paket" ? "Perangkat_Lengkap" : LABEL_DOKUMEN[jenis].replace(/[^A-Za-z0-9]+/g, "_");
  const no = jenis === "paket" ? "" : String(URUTAN_EKSPOR.indexOf(jenis) + 1).padStart(2, "0") + "_";
  const mapel = p.input.mapel.replace(/[^A-Za-z0-9]+/g, "_").replace(/_+$/, "");
  return `${no}${label}_${mapel}_Kelas${p.input.kelas}_${p.input.semester}_${paper}.docx`.replace(/_+/g, "_");
}
