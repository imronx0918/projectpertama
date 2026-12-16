"use client";
/* Tampilan pratinjau 7 dokumen. Dipakai di workspace (dapat disunting) dan halaman cetak (read-only). */
import { RefreshCw } from "lucide-react";
import type {
  DokATP, DokAsesmen, DokKKTP, DokLampiran, DokModul, DokPromes, DokProta, ModeKKTP, PerangkatRecord, Rancangan,
} from "@/lib/types";
import type { SchoolConfigData } from "@/lib/integration/types";
import { romawi } from "@/lib/kurikulum/fase";
import { labelKerangkaProfil } from "@/lib/kurikulum/profil";
import { L, T, useEdit } from "./edit";
import { KOP_UKURAN_DEFAULT, ptKePx } from "@/lib/kop";

const HURUF = ["A", "B", "C", "D", "E"];

/* ───────────── Kop, identitas, pengesahan ───────────── */
export function Kop({ s }: { s: SchoolConfigData }) {
  const px = {
    instansi: ptKePx(s.kopUkuranInstansi ?? KOP_UKURAN_DEFAULT.kopUkuranInstansi),
    sekolah: ptKePx(s.kopUkuranSekolah ?? KOP_UKURAN_DEFAULT.kopUkuranSekolah),
    alamat: ptKePx(s.kopUkuranAlamat ?? KOP_UKURAN_DEFAULT.kopUkuranAlamat),
    kontak: ptKePx(s.kopUkuranKontak ?? KOP_UKURAN_DEFAULT.kopUkuranKontak),
  };
  return (
    <div className="mb-4 border-b-[3px] border-double border-ink pb-2">
      <div className="flex items-center gap-3">
        <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center">
          {s.logoDataUrl ? <img src={s.logoDataUrl} alt="Logo sekolah" className="max-h-[72px] max-w-[72px] object-contain" /> : null}
        </div>
        <div className="flex-1 text-center leading-tight">
          {s.instansiInduk1 && <p className="font-bold uppercase" style={{ fontSize: px.instansi }}>{s.instansiInduk1}</p>}
          {s.instansiInduk2 && <p className="font-bold uppercase" style={{ fontSize: px.instansi }}>{s.instansiInduk2}</p>}
          <p className="font-bold uppercase" style={{ fontSize: px.sekolah }}>{s.namaSekolah || "Nama Sekolah"}</p>
          {s.npsn && <p style={{ fontSize: px.alamat }}>NPSN: {s.npsn}</p>}
          <p style={{ fontSize: px.alamat }}>{[s.alamat, s.kota].filter(Boolean).join(", ")}</p>
          {(s.telepon || s.email || s.website) && (
            <p style={{ fontSize: px.kontak }}>{[s.telepon && `Telp. ${s.telepon}`, s.email && `Email: ${s.email}`, s.website].filter(Boolean).join(" · ")}</p>
          )}
        </div>
        <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center">
          {s.logoKananUrl ? <img src={s.logoKananUrl} alt="Logo" className="max-h-[72px] max-w-[72px] object-contain" /> : null}
        </div>
      </div>
    </div>
  );
}

export function Identitas({ p, s, extra = [] }: { p: PerangkatRecord; s: SchoolConfigData; extra?: [string, string][] }) {
  const i = p.input;
  const id = p.rancangan?.identitas;
  const rows: [string, string][] = [
    ["Satuan Pendidikan", s.namaSekolah || "-"],
    ["Mata Pelajaran", i.mapel],
    ...(i.jenjang === "SMK" && i.konsentrasi ? ([["Program/Konsentrasi Keahlian", id?.programKeahlian ? `${id.programKeahlian} / ${id.konsentrasi}` : i.konsentrasi]] as [string, string][]) : []),
    ["Fase / Kelas", `${p.fase} / ${romawi(i.kelas)} (${i.kelas})`],
    ["Semester", i.semester],
    ["Tahun Pelajaran", i.tahunPelajaran],
    ["Penyusun", i.namaGuru],
    ...extra,
  ];
  return (
    <table className="kv my-3">
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}>
            <td className="w-[210px]">{k}</td>
            <td className="w-3">:</td>
            <td>{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Pengesahan({ p, s }: { p: PerangkatRecord; s: SchoolConfigData }) {
  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const jn = p.input.jenisNomor === "-" ? "NIP/NIY" : p.input.jenisNomor;
  return (
    <div className="avoid-break mt-8 grid grid-cols-2 gap-6 text-center">
      <div>
        <p>Mengetahui,</p>
        <p>Kepala {s.namaSekolah || "Sekolah"}</p>
        <div className="h-20" />
        <p className="font-bold underline underline-offset-2">{s.kepalaSekolah || "(.................................)"}</p>
        <p>NIP. {s.nipKepala || "-"}</p>
      </div>
      <div>
        <p>{s.kota || "................"}, {tgl}</p>
        <p>Guru Mata Pelajaran</p>
        <div className="h-20" />
        <p className="font-bold underline underline-offset-2">{p.input.namaGuru}</p>
        <p>{jn}. {p.input.nipGuru || "-"}</p>
      </div>
    </div>
  );
}

function RegenBab({ babNo, onRegen, busy }: { babNo: number; onRegen?: (babNo: number) => void; busy?: boolean }) {
  const { editable } = useEdit();
  if (!editable || !onRegen) return null;
  return (
    <button type="button" className="no-print btn-secondary ml-2 px-2 py-1 align-middle font-sans text-xs font-semibold normal-case" onClick={() => onRegen(babNo)} disabled={busy}>
      <RefreshCw className={busy ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} /> Regenerate bab ini
    </button>
  );
}

/* ───────────── 1. ATP ───────────── */
export function AtpView({ d, r }: { d: DokATP; r: Rancangan }) {
  return (
    <div>
      <h3>A. Capaian Pembelajaran</h3>
      <T as="p" p={["capaianUmum"]} v={d.capaianUmum} className="mb-2 text-justify" />
      <table className="t">
        <thead><tr><th className="w-10">No</th><th className="w-48">Elemen</th><th>Capaian Pembelajaran</th></tr></thead>
        <tbody>
          {d.elemen.map((e, i) => (
            <tr key={i}><td className="text-center">{i + 1}</td><td><T p={["elemen", i, "nama"]} v={e.nama} /></td><td><T p={["elemen", i, "deskripsi"]} v={e.deskripsi} /></td></tr>
          ))}
        </tbody>
      </table>
      <h3>B. Analisis CP menjadi Tujuan Pembelajaran</h3>
      <table className="t">
        <thead><tr><th className="w-10">No</th><th>Elemen</th><th>Kompetensi</th><th>Lingkup Materi (Bab/Sub-bab Buku)</th><th className="w-20">Kode TP</th></tr></thead>
        <tbody>
          {d.analisis.map((a, i) => (
            <tr key={i}>
              <td className="text-center">{i + 1}</td>
              <td><T p={["analisis", i, "elemen"]} v={a.elemen} /></td>
              <td><T p={["analisis", i, "kompetensi"]} v={a.kompetensi} /></td>
              <td><T p={["analisis", i, "lingkupMateri"]} v={a.lingkupMateri} /></td>
              <td className="text-center font-semibold">{a.tpKode}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>C. Alur Tujuan Pembelajaran</h3>
      <table className="t">
        <thead><tr><th className="w-10">No</th><th className="w-20">Kode TP</th><th>Tujuan Pembelajaran</th><th>Bab / Sub-bab</th><th className="w-12">JP</th><th className="w-44">{labelKerangkaProfil(r.kerangkaProfil)}</th></tr></thead>
        <tbody>
          {d.atp.map((a, i) => (
            <tr key={i}>
              <td className="text-center">{a.no}</td>
              <td className="text-center font-semibold">{a.tpKode}</td>
              <td><T p={["atp", i, "tujuan"]} v={a.tujuan} /></td>
              <td><span className="font-semibold">{a.bab}</span>{a.subBab && <span className="block text-[12px]"><T p={["atp", i, "subBab"]} v={a.subBab} /></span>}</td>
              <td className="text-center tabular-nums"><T p={["atp", i, "jp"]} v={a.jp} num /></td>
              <td className="text-[12px]"><T p={["atp", i, "profil"]} v={a.profil} /></td>
            </tr>
          ))}
          <tr><td colSpan={4} className="text-right font-bold">Total</td><td className="text-center font-bold tabular-nums">{d.atp.reduce((x, a) => x + Number(a.jp || 0), 0)}</td><td /></tr>
        </tbody>
      </table>
    </div>
  );
}

/* ───────────── 2. Prota ───────────── */
export function ProtaView({ d }: { d: DokProta }) {
  return (
    <div>
      <h3>A. Distribusi Materi dan Alokasi Waktu</h3>
      <table className="t">
        <thead><tr><th className="w-24">Semester</th><th className="w-10">No</th><th>Bab / Materi Pokok</th><th className="w-40">Kode TP</th><th className="w-16">JP</th><th className="w-36">Keterangan</th></tr></thead>
        <tbody>
          {d.rows.map((r, i) => (
            <tr key={i}>
              <td>{r.semester}</td>
              <td className="text-center">{r.no}</td>
              <td><T p={["rows", i, "materi"]} v={r.materi} /></td>
              <td className="text-[12px]"><T p={["rows", i, "tp"]} v={r.tp} /></td>
              <td className="text-center tabular-nums"><T p={["rows", i, "jp"]} v={r.jp} num /></td>
              <td className="text-[12px]"><T p={["rows", i, "keterangan"]} v={r.keterangan} /></td>
            </tr>
          ))}
          <tr><td colSpan={4} className="text-right font-bold">Jumlah</td><td className="text-center font-bold tabular-nums">{d.rows.reduce((a, r) => a + Number(r.jp || 0), 0)}</td><td /></tr>
        </tbody>
      </table>
      <h3>B. Rincian Minggu Efektif ({d.jpPerMinggu} JP/minggu)</h3>
      <table className="t">
        <thead><tr><th>Semester</th><th>Jumlah Minggu</th><th>Minggu Efektif</th><th>Tidak Efektif</th><th>JP Efektif</th><th>JP Terpakai</th><th>Keterangan</th></tr></thead>
        <tbody>
          {d.ringkasan.map((r, i) => (
            <tr key={i} className="text-center tabular-nums">
              <td className="text-left">{r.semester}</td><td>{r.mingguTotal}</td><td>{r.mingguEfektif}</td><td>{r.mingguTidakEfektif}</td><td>{r.jpEfektif}</td><td>{r.jpTerpakai}</td>
              <td className="text-left text-[12px]">{r.keterangan}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ───────────── 3. Promes ───────────── */
export function PromesView({ d }: { d: DokPromes }) {
  const off = (i: number) => d.kalender[i]?.jenis !== "efektif";
  return (
    <div>
      <div className="mt-3 overflow-x-auto">
        <table className="t min-w-[960px] text-[12px]">
          <thead>
            <tr>
              <th rowSpan={2} className="w-8">No</th>
              <th rowSpan={2} className="w-16">Kode</th>
              <th rowSpan={2} className="min-w-[200px]">Bab / Lingkup Materi</th>
              <th rowSpan={2} className="w-10">JP</th>
              {d.bulan.map((b) => <th key={b.nama} colSpan={b.jumlahMinggu}>{b.nama}</th>)}
            </tr>
            <tr>
              {d.kalender.map((w, i) => (
                <th key={i} className={off(i) ? "!bg-sunken" : ""} title={`${w.tanggal} · ${w.label}`}>{w.mingguKe}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {d.rows.map((r, ri) => (
              <tr key={ri} className={r.jenis === "khusus" ? "font-semibold" : ""}>
                <td className="text-center">{r.no}</td>
                <td>{r.kode}</td>
                <td><T p={["rows", ri, "materi"]} v={r.materi} /></td>
                <td className="text-center tabular-nums">{r.jp || ""}</td>
                {r.sel.map((c, i) => (
                  <td key={i} className={`px-0.5 text-center tabular-nums ${off(i) ? "off" : ""}`}>
                    <T p={["rows", ri, "sel", i]} v={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h4>Keterangan:</h4>
      <L p={["keterangan"]} items={d.keterangan} />
    </div>
  );
}

/* ───────────── 4. Modul Ajar ───────────── */
export function ModulView({ d, r, p, s, onRegen, busyBab }: { d: DokModul; r: Rancangan; p: PerangkatRecord; s: SchoolConfigData; onRegen?: (babNo: number) => void; busyBab?: number | null }) {
  const i = p.input;
  return (
    <div>
      {d.units.map((u, ui) => (
        <section key={u.babNo} className="print-page mb-10">
          <h2>Modul Ajar</h2>
          <p className="text-center text-[15px] font-bold">
            Bab {u.babNo}: {u.judul}
            <RegenBab babNo={u.babNo} onRegen={onRegen} busy={busyBab === u.babNo} />
          </p>
          <h3>I. INFORMASI UMUM</h3>
          <table className="kv">
            <tbody>
              {([
                ["Nama Penyusun", `${i.namaGuru}${i.nipGuru ? ` (${i.jenisNomor} ${i.nipGuru})` : ""}`],
                ["Satuan Pendidikan", s.namaSekolah || "-"],
                ["Tahun Pelajaran", i.tahunPelajaran],
                ["Jenjang / Fase / Kelas", `${i.jenjang} / ${p.fase} / ${romawi(i.kelas)}`],
                ["Mata Pelajaran", i.mapel],
                ...(i.jenjang === "SMK" && r.identitas.konsentrasi ? [["Konsentrasi Keahlian", `${r.identitas.programKeahlian ? r.identitas.programKeahlian + " / " : ""}${r.identitas.konsentrasi}`]] : []),
                ["Alokasi Waktu", u.alokasi],
                ["Model Pembelajaran", u.modelPembelajaran],
              ] as [string, string][]).map(([k, v]) => (
                <tr key={k}><td className="w-[210px]">{k}</td><td className="w-3">:</td><td>{v}</td></tr>
              ))}
            </tbody>
          </table>
          <h4>A. Kompetensi Awal</h4>
          <T as="p" p={["units", ui, "kompetensiAwal"]} v={u.kompetensiAwal} className="text-justify" />
          <h4>B. {labelKerangkaProfil(r.kerangkaProfil)}</h4>
          <L p={["units", ui, "profil"]} items={u.profil} />
          <h4>C. Sarana dan Prasarana</h4>
          <L p={["units", ui, "saranaPrasarana"]} items={u.saranaPrasarana} />
          <h4>D. Target Peserta Didik</h4>
          <T as="p" p={["units", ui, "targetPesertaDidik"]} v={u.targetPesertaDidik} className="text-justify" />
          <h3>II. KOMPONEN INTI</h3>
          <h4>A. Tujuan Pembelajaran</h4>
          <L p={["units", ui, "tujuan"]} items={u.tujuan} ordered />
          <h4>B. Pemahaman Bermakna</h4>
          <L p={["units", ui, "pemahamanBermakna"]} items={u.pemahamanBermakna} />
          <h4>C. Pertanyaan Pemantik</h4>
          <L p={["units", ui, "pertanyaanPemantik"]} items={u.pertanyaanPemantik} ordered />
          <h4>D. Persiapan Pembelajaran</h4>
          <L p={["units", ui, "persiapan"]} items={u.persiapan} ordered />
          <h4>E. Kegiatan Pembelajaran</h4>
          {u.pertemuan.map((pt, pi) => (
            <div key={pi} className="mb-3">
              <p className="mb-1"><b>Pertemuan ke-{pt.ke}</b> ({pt.tpKode} · {pt.jp} JP) — <T p={["units", ui, "pertemuan", pi, "subBab"]} v={pt.subBab} /></p>
              <table className="t">
                <thead><tr><th className="w-48">Tahap / Sintaks</th><th>Kegiatan</th><th className="w-20">Waktu</th></tr></thead>
                <tbody>
                  {(["pendahuluan", "inti", "penutup"] as const).map((sec) => [
                    <tr key={sec}><td colSpan={3} className="bg-sunken font-bold">{sec === "pendahuluan" ? "Pendahuluan" : sec === "inti" ? "Kegiatan Inti" : "Penutup"}</td></tr>,
                    ...pt[sec].map((l, li) => (
                      <tr key={sec + li}>
                        <td><T p={["units", ui, "pertemuan", pi, sec, li, "tahap"]} v={l.tahap} /></td>
                        <td><T p={["units", ui, "pertemuan", pi, sec, li, "deskripsi"]} v={l.deskripsi} /></td>
                        <td className="text-center tabular-nums"><T p={["units", ui, "pertemuan", pi, sec, li, "menit"]} v={l.menit} num /> mnt</td>
                      </tr>
                    )),
                  ])}
                </tbody>
              </table>
            </div>
          ))}
          <h4>F. Pembelajaran Berdiferensiasi</h4>
          <table className="kv">
            <tbody>
              {(["konten", "proses", "produk"] as const).map((k) => (
                <tr key={k}><td className="w-[160px] capitalize">Diferensiasi {k}</td><td className="w-3">:</td><td><T p={["units", ui, "diferensiasi", k]} v={u.diferensiasi[k]} /></td></tr>
              ))}
            </tbody>
          </table>
          <h4>G. Refleksi Guru</h4>
          <L p={["units", ui, "refleksiGuru"]} items={u.refleksiGuru} ordered />
          <h4>H. Refleksi Peserta Didik</h4>
          <L p={["units", ui, "refleksiPesertaDidik"]} items={u.refleksiPesertaDidik} ordered />
          <h3>III. LAMPIRAN</h3>
          <p className="text-[13px] italic">LKPD, Bahan Bacaan, Glosarium, dan Daftar Pustaka Bab {u.babNo} tersedia pada tab “LKPD &amp; Bahan Ajar”; instrumen asesmen pada tab “Asesmen”. Pada ekspor .docx Modul Ajar, lampiran disertakan langsung.</p>
        </section>
      ))}
    </div>
  );
}

/* ───────────── 5. KKTP ───────────── */
export function KktpView({ d, onRegen, busyBab, r }: { d: DokKKTP; r: Rancangan; onRegen?: (babNo: number) => void; busyBab?: number | null }) {
  const mode: ModeKKTP = d.mode;
  return (
    <div>
      <p className="text-[13px]">Pendekatan: {mode === "rubrik" ? "Rubrik 4 skala" : mode === "deskripsi" ? "Deskripsi kriteria" : "Interval nilai"}</p>
      {r.bab.map((b) => {
        const kode = new Set(b.tp.map((t) => t.kode));
        const rows = d.kriteria.map((k, i) => ({ k, i })).filter(({ k }) => kode.has(k.tpKode));
        if (!rows.length) return null;
        return (
          <div key={b.no}>
            <h4>Bab {b.no}: {b.judul}<RegenBab babNo={b.no} onRegen={onRegen} busy={busyBab === b.no} /></h4>
            <table className="t">
              {mode === "rubrik" && (
                <>
                  <thead><tr><th className="w-16">Kode</th><th>Tujuan Pembelajaran</th><th>Baru Berkembang</th><th>Layak</th><th>Cakap</th><th>Mahir</th></tr></thead>
                  <tbody>
                    {rows.map(({ k, i }) => (
                      <tr key={i}>
                        <td className="font-semibold">{k.tpKode}</td>
                        <td>{k.tujuan}</td>
                        {(["baruBerkembang", "layak", "cakap", "mahir"] as const).map((x) => <td key={x}><T p={["kriteria", i, "rubrik", x]} v={k.rubrik[x]} /></td>)}
                      </tr>
                    ))}
                  </tbody>
                </>
              )}
              {mode === "deskripsi" && (
                <>
                  <thead><tr><th className="w-16">Kode</th><th>Tujuan Pembelajaran</th><th>Tercapai</th><th>Belum Tercapai</th></tr></thead>
                  <tbody>
                    {rows.map(({ k, i }) => (
                      <tr key={i}>
                        <td className="font-semibold">{k.tpKode}</td><td>{k.tujuan}</td>
                        <td><T p={["kriteria", i, "deskripsi", "tercapai"]} v={k.deskripsi.tercapai} /></td>
                        <td><T p={["kriteria", i, "deskripsi", "belumTercapai"]} v={k.deskripsi.belumTercapai} /></td>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}
              {mode === "interval" && (
                <>
                  <thead><tr><th className="w-16">Kode</th><th>Tujuan Pembelajaran</th><th>Indikator</th>{d.interval.map((x) => <th key={x.label} className="w-16">{x.rentang}</th>)}</tr></thead>
                  <tbody>
                    {rows.map(({ k, i }) => (
                      <tr key={i}>
                        <td className="font-semibold">{k.tpKode}</td><td>{k.tujuan}</td>
                        <td><T p={["kriteria", i, "indikator"]} v={k.indikator} /></td>
                        {d.interval.map((x) => <td key={x.label} />)}
                      </tr>
                    ))}
                  </tbody>
                </>
              )}
            </table>
          </div>
        );
      })}
      <h3>Interval Nilai dan Tindak Lanjut</h3>
      <table className="t">
        <thead><tr><th>Kategori</th><th>Interval</th><th>Tindak Lanjut</th></tr></thead>
        <tbody>
          {d.interval.map((x, i) => (
            <tr key={i}><td className="font-semibold">{x.label}</td><td className="text-center tabular-nums">{x.rentang}</td><td><T p={["interval", i, "tindakLanjut"]} v={x.tindakLanjut} /></td></tr>
          ))}
        </tbody>
      </table>
      <h4>Remedial</h4>
      <L p={["tindakLanjut", "remedial"]} items={d.tindakLanjut.remedial} />
      <h4>Pengayaan</h4>
      <L p={["tindakLanjut", "pengayaan"]} items={d.tindakLanjut.pengayaan} />
    </div>
  );
}

/* ───────────── 6. LKPD & Bahan Ajar ───────────── */
export function LampiranView({ d, onRegen, busyBab }: { d: DokLampiran; onRegen?: (babNo: number) => void; busyBab?: number | null }) {
  return (
    <div>
      <h3>A. Lembar Kerja Peserta Didik (LKPD)</h3>
      {d.lkpd.map((l, li) => (
        <div key={l.babNo} className="print-page mb-8 rounded border border-ink/30 p-4">
          <p className="text-center text-[16px] font-bold"><T p={["lkpd", li, "judul"]} v={l.judul} /><RegenBab babNo={l.babNo} onRegen={onRegen} busy={busyBab === l.babNo} /></p>
          <p className="text-center text-[12px] italic">Tujuan Pembelajaran: {l.tpKode}</p>
          <table className="kv my-2"><tbody>
            <tr><td className="w-[180px]">Nama Anggota Kelompok</td><td className="w-3">:</td><td>1. ............... 2. ............... 3. ............... 4. ...............</td></tr>
            <tr><td>Kelas / Kelompok</td><td>:</td><td>................................</td></tr>
          </tbody></table>
          <h4>Petunjuk Belajar</h4><L p={["lkpd", li, "petunjuk"]} items={l.petunjuk} ordered />
          <h4>Alat dan Bahan</h4><L p={["lkpd", li, "alatBahan"]} items={l.alatBahan} />
          <h4>Langkah Kerja</h4><L p={["lkpd", li, "langkahKerja"]} items={l.langkahKerja} ordered />
          <h4>Tabel Kerja</h4>
          <table className="t">
            <thead><tr>{l.tabel.kolom.map((k, i) => <th key={i}><T p={["lkpd", li, "tabel", "kolom", i]} v={k} /></th>)}</tr></thead>
            <tbody>{l.tabel.baris.map((b, bi) => <tr key={bi}>{l.tabel.kolom.map((_, ci) => <td key={ci} className="h-9"><T p={["lkpd", li, "tabel", "baris", bi, ci]} v={b[ci] ?? ""} /></td>)}</tr>)}</tbody>
          </table>
          <h4>Pertanyaan Diskusi</h4><L p={["lkpd", li, "pertanyaan"]} items={l.pertanyaan} ordered />
          <h4>Rubrik Penilaian LKPD</h4>
          <table className="t">
            <thead><tr><th>Aspek</th><th>4</th><th>3</th><th>2</th><th>1</th></tr></thead>
            <tbody>{l.rubrik.map((r, ri) => (
              <tr key={ri}>{(["aspek", "skor4", "skor3", "skor2", "skor1"] as const).map((k) => <td key={k} className={k === "aspek" ? "font-semibold" : ""}><T p={["lkpd", li, "rubrik", ri, k]} v={r[k]} /></td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      ))}
      <h3>B. Bahan Bacaan Guru &amp; Peserta Didik</h3>
      {d.bahanBacaan.map((b, bi) => (
        <div key={b.babNo} className="mb-6">
          <h4 className="text-[15px]">{b.judul}<RegenBab babNo={b.babNo} onRegen={onRegen} busy={busyBab === b.babNo} /></h4>
          <T as="p" p={["bahanBacaan", bi, "pengantar"]} v={b.pengantar} className="text-justify" />
          {b.bagian.map((x, xi) => (
            <div key={xi} className="mt-2">
              <p className="font-bold"><T p={["bahanBacaan", bi, "bagian", xi, "subBab"]} v={x.subBab} /></p>
              <T as="p" p={["bahanBacaan", bi, "bagian", xi, "uraian"]} v={x.uraian} className="text-justify" />
              {x.konsepKunci.length > 0 && <p><b>Konsep kunci:</b> <T p={["bahanBacaan", bi, "bagian", xi, "konsepKunci"]} v={x.konsepKunci.join("; ")} /></p>}
              {x.contoh && <p className="italic"><b>Contoh:</b> <T p={["bahanBacaan", bi, "bagian", xi, "contoh"]} v={x.contoh} /></p>}
            </div>
          ))}
          {b.rangkuman.length > 0 && <><p className="mt-2 font-bold">Rangkuman</p><L p={["bahanBacaan", bi, "rangkuman"]} items={b.rangkuman} /></>}
        </div>
      ))}
      <h3>C. Glosarium</h3>
      <table className="t">
        <thead><tr><th className="w-10">No</th><th className="w-48">Istilah</th><th>Definisi</th></tr></thead>
        <tbody>{d.glosarium.map((g, i) => (
          <tr key={i}><td className="text-center">{i + 1}</td><td className="font-semibold"><T p={["glosarium", i, "istilah"]} v={g.istilah} /></td><td><T p={["glosarium", i, "definisi"]} v={g.definisi} /></td></tr>
        ))}</tbody>
      </table>
      <h3>D. Daftar Pustaka</h3>
      <L p={["daftarPustaka"]} items={d.daftarPustaka} />
    </div>
  );
}

/* ───────────── 7. Asesmen ───────────── */
export function AsesmenView({ d, r, onRegen, busyBab }: { d: DokAsesmen; r: Rancangan; onRegen?: (babNo: number) => void; busyBab?: number | null }) {
  return (
    <div>
      <h3>A. Asesmen Diagnostik</h3>
      <h4>1. Diagnostik Kognitif</h4>
      <table className="t"><thead><tr><th className="w-10">No</th><th>Pertanyaan</th><th className="w-64">Tujuan</th></tr></thead>
        <tbody>{d.diagnostikKognitif.map((x, i) => <tr key={i}><td className="text-center">{x.no}</td><td><T p={["diagnostikKognitif", i, "pertanyaan"]} v={x.pertanyaan} /></td><td>{x.tujuan}</td></tr>)}</tbody></table>
      <h4>2. Diagnostik Non-Kognitif</h4>
      <table className="t"><thead><tr><th className="w-10">No</th><th>Pertanyaan</th><th className="w-52">Aspek</th></tr></thead>
        <tbody>{d.diagnostikNonKognitif.map((x, i) => <tr key={i}><td className="text-center">{x.no}</td><td><T p={["diagnostikNonKognitif", i, "pertanyaan"]} v={x.pertanyaan} /></td><td>{x.aspek}</td></tr>)}</tbody></table>
      <h4>Tindak Lanjut</h4>
      <L p={["tindakLanjutDiagnostik"]} items={d.tindakLanjutDiagnostik} />
      <h3>B. Asesmen Formatif</h3>
      <h4>1. Lembar Observasi</h4>
      <table className="t"><thead><tr><th className="w-10">No</th><th className="w-56">Aspek</th><th>Indikator</th></tr></thead>
        <tbody>{d.formatifObservasi.map((x, i) => <tr key={i}><td className="text-center">A{i + 1}</td><td><T p={["formatifObservasi", i, "aspek"]} v={x.aspek} /></td><td><T p={["formatifObservasi", i, "indikator"]} v={x.indikator} /></td></tr>)}</tbody></table>
      <h4>2. Rubrik Unjuk Kerja</h4>
      <table className="t"><thead><tr><th>Aspek</th><th>4</th><th>3</th><th>2</th><th>1</th></tr></thead>
        <tbody>{d.formatifUnjukKerja.map((x, i) => <tr key={i}>{(["aspek", "skor4", "skor3", "skor2", "skor1"] as const).map((k) => <td key={k} className={k === "aspek" ? "font-semibold" : ""}><T p={["formatifUnjukKerja", i, k]} v={x[k]} /></td>)}</tr>)}</tbody></table>
      <h3>C. Asesmen Sumatif</h3>
      <h4>1. Kisi-Kisi Soal</h4>
      <table className="t"><thead><tr><th className="w-10">No</th><th className="w-16">Bentuk</th><th className="w-20">Kode TP</th><th className="w-44">Materi</th><th>Indikator Soal</th><th className="w-14">Level</th></tr></thead>
        <tbody>{d.kisiKisi.map((k, i) => <tr key={i}><td className="text-center">{k.no}</td><td>{k.jenis}</td><td>{k.tpKode}</td><td>{k.materi}</td><td><T p={["kisiKisi", i, "indikator"]} v={k.indikator} /></td><td className="text-center">{k.level}</td></tr>)}</tbody></table>
      <h4>2. Naskah Soal — I. Pilihan Ganda</h4>
      {r.bab.map((b) => {
        const list = d.pg.map((s, i) => ({ s, i })).filter(({ s }) => s.babNo === b.no);
        if (!list.length) return null;
        return (
          <div key={b.no} className="mb-3">
            <p className="text-[13px] font-semibold text-muted no-print">Bab {b.no}: {b.judul}<RegenBab babNo={b.no} onRegen={onRegen} busy={busyBab === b.no} /></p>
            <ol className="space-y-3">
              {list.map(({ s, i }) => (
                <li key={i} className="avoid-break">
                  <div className="flex gap-2">
                    <span className="font-bold tabular-nums">{s.no}.</span>
                    <div className="flex-1">
                      {s.stimulus && <T as="p" p={["pg", i, "stimulus"]} v={s.stimulus} className="italic" />}
                      <T as="p" p={["pg", i, "pertanyaan"]} v={s.pertanyaan} />
                      <ol className="mt-1 space-y-0.5">
                        {s.opsi.map((o, oi) => (
                          <li key={oi} className="flex gap-2"><span className={HURUF[oi] === s.kunci ? "font-bold" : ""}>{HURUF[oi]}.</span><T p={["pg", i, "opsi", oi]} v={o} /></li>
                        ))}
                      </ol>
                      <p className="no-print mt-1 text-[12px] text-muted">Kunci: <T p={["pg", i, "kunci"]} v={s.kunci} className="font-bold text-accent" /> · {s.tpKode} · {s.level}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        );
      })}
      <h4>II. Uraian</h4>
      <ol className="space-y-3">
        {d.uraian.map((s, i) => (
          <li key={i} className="avoid-break flex gap-2">
            <span className="font-bold tabular-nums">{s.no}.</span>
            <div className="flex-1">
              {s.stimulus && <T as="p" p={["uraian", i, "stimulus"]} v={s.stimulus} className="italic" />}
              <T as="p" p={["uraian", i, "pertanyaan"]} v={s.pertanyaan} />
            </div>
          </li>
        ))}
      </ol>
      <h4>3. Kunci Jawaban Pilihan Ganda</h4>
      <table className="t"><thead><tr><th className="w-10">No</th><th className="w-14">Kunci</th><th>Pembahasan</th></tr></thead>
        <tbody>{d.pg.map((s, i) => <tr key={i}><td className="text-center">{s.no}</td><td className="text-center font-bold">{s.kunci}</td><td><T p={["pg", i, "pembahasan"]} v={s.pembahasan} /></td></tr>)}</tbody></table>
      <h4>4. Kunci & Pedoman Penskoran Uraian</h4>
      <table className="t"><thead><tr><th className="w-10">No</th><th>Kunci Jawaban</th><th className="w-64">Pedoman Skor</th><th className="w-14">Maks</th></tr></thead>
        <tbody>{d.uraian.map((s, i) => <tr key={i}><td className="text-center">{s.no}</td><td><T p={["uraian", i, "kunci"]} v={s.kunci} /></td><td><T p={["uraian", i, "pedoman"]} v={s.pedoman.join("\n")} /></td><td className="text-center">{s.skorMaks}</td></tr>)}</tbody></table>
      <h4>5. Pengolahan Nilai</h4>
      <L p={["pedomanPenskoran"]} items={d.pedomanPenskoran} />
    </div>
  );
}
