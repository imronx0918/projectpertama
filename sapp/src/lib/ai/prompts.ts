import type { BabRencana } from "@/lib/types";
import type { GenContext } from "@/lib/generator/context";
import { labelKerangkaProfil, daftarProfil } from "@/lib/kurikulum/profil";

export const SYSTEM_PROMPT = `Anda adalah pengembang kurikulum dan guru ahli Kurikulum Merdeka Indonesia.
Acuan wajib: Permendikbudristek No. 12 Tahun 2024 (Kurikulum pada PAUD, Jenjang Pendidikan Dasar, dan Menengah),
Keputusan Kepala BSKAP tentang Capaian Pembelajaran, serta Panduan Pembelajaran dan Asesmen Kemendikdasmen.
Aturan:
- Tulis dalam Bahasa Indonesia baku yang jelas dan sesuai jenjang peserta didik.
- Setia pada judul, istilah, dan URUTAN bab/sub-bab dari daftar isi buku guru. Jangan menambah bab baru bila daftar isi diberikan.
- Tujuan Pembelajaran memakai kata kerja operasional terukur (format ABCD: kondisi, peserta didik, perilaku, kriteria).
- Soal asesmen berbasis HOTS dengan stimulus kontekstual dan menguji materi dari daftar isi.
- Jawab HANYA dengan satu objek JSON valid sesuai skema yang diminta, tanpa markdown dan tanpa teks lain.`;

function identitas(ctx: GenContext): string {
  const i = ctx.identitas;
  return [
    `Jenjang/Kelas/Fase: ${i.jenjang} / Kelas ${i.kelas} (${i.kelasRomawi}) / Fase ${i.fase}`,
    `Mata pelajaran: ${i.mapel}`,
    i.konsentrasi ? `Program/Konsentrasi Keahlian: ${i.programKeahlian ? i.programKeahlian + " – " : ""}${i.konsentrasi}` : "",
    `Semester: ${i.semester} — Tahun Pelajaran ${i.tahunPelajaran}`,
    `Buku pegangan: ${ctx.input.judulBuku || "(tidak disebutkan)"}`,
    `Model pembelajaran: ${ctx.model.nama} (sintaks: ${ctx.model.sintaks.map((s) => s.tahap).join(" → ")})`,
    ctx.input.opsi.catatan ? `Catatan guru: ${ctx.input.opsi.catatan}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function cpText(ctx: GenContext): string {
  return [
    `Capaian umum Fase ${ctx.fase}: ${ctx.cp.capaianUmum}`,
    ...ctx.cp.elemen.map((e, i) => `${i + 1}. Elemen "${e.nama}": ${e.deskripsi}`),
  ].join("\n");
}

export function promptRencana(ctx: GenContext, daftarIsiTeks: string): string {
  const profil = daftarProfil(ctx.kerangkaProfil).join("; ");
  const adaDaftarIsi = daftarIsiTeks.trim().length > 0;
  return `${identitas(ctx)}

CAPAIAN PEMBELAJARAN (CP) RESMI:
${cpText(ctx)}

${adaDaftarIsi ? `DAFTAR ISI BUKU YANG DIPAKAI GURU (wajib diikuti urutan & istilahnya):\n${daftarIsiTeks}` : `Guru TIDAK mengisi daftar isi. Susun 3–6 bab untuk semester ${ctx.input.semester} sesuai CP di atas dan urutan lazim buku teks Kurikulum Merdeka, masing-masing 2–4 sub-bab.`}

Total alokasi semester: ${ctx.totalJp} JP (${ctx.mingguEfektif} minggu efektif × ${ctx.jpPerMinggu} JP).

TUGAS: Petakan setiap bab ke elemen CP yang relevan dan rumuskan 2–4 Tujuan Pembelajaran (TP) per bab, berurutan dari level kognitif rendah ke tinggi.
Beri "bobot" relatif (1–5) tingkat keluasan/kesulitan tiap bab untuk pembagian JP.
Pilih 2–3 ${labelKerangkaProfil(ctx.kerangkaProfil)} per bab dari: ${profil}.

SKEMA JSON:
{"bab":[{"no":1,"judul":"...","subBab":[{"kode":"A","judul":"..."}],"elemenCP":["nama elemen persis seperti CP"],"cpTerkait":"kutipan CP yang relevan","bobot":3,"profil":["..."],"konsepInti":["..."],"kataKunci":["..."],"tp":[{"rumusan":"Melalui ..., peserta didik mampu ... dengan ...","kompetensi":"kata kerja operasional","lingkupMateri":"...","elemen":"nama elemen CP","levelKognitif":"C2","subBab":["judul sub-bab yang dicakup"]}]}]}`;
}

export function promptKontenBab(ctx: GenContext, bab: BabRencana, prevJudul: string | null, menitPertemuan: number, nPg: number): string {
  const tp = bab.tp.map((t) => `- ${t.kode} (${t.levelKognitif}, ${t.jp} JP): ${t.rumusan}`).join("\n");
  const sub = bab.subBab.map((s) => `${s.kode}. ${s.judul}`).join("\n") || "(tanpa sub-bab)";
  return `${identitas(ctx)}

BAB ${bab.no}: ${bab.judul}
Sub-bab (urutan buku):
${sub}
Elemen CP terkait: ${bab.elemenCP.join("; ")}
CP terkait: ${bab.cpTerkait}
Tujuan Pembelajaran:
${tp}
${prevJudul ? `Bab sebelumnya: ${prevJudul}` : "Ini bab pertama semester ini."}
Durasi satu pertemuan: ${menitPertemuan} menit.

TUGAS: Jabarkan isi bab ini untuk Modul Ajar, LKPD, Bahan Bacaan, Glosarium, KKTP, dan soal asesmen.
- "kegiatanTP": satu entri per TP. "inti" berisi TEPAT ${ctx.model.sintaks.length} kalimat sesuai urutan sintaks ${ctx.model.nama} (${ctx.model.sintaks.map((s) => s.tahap).join(" | ")}), konkret menyebut aktivitas & sub-bab buku.
- "bahanBacaan.bagian": satu entri per sub-bab, uraian 120–200 kata berisi konsep, penjelasan, dan contoh kontekstual yang akurat secara keilmuan.
- "lkpd.tabel": kolom & baris kerja yang relevan dengan materi (baris berisi sub-materi, sel isian dikosongkan "").
- "kktp": satu entri per TP dengan deskripsi 4 level (Baru Berkembang, Layak, Cakap, Mahir).
- "soalPg": ${nPg} soal pilihan ganda HOTS (4 opsi A–D tanpa huruf di teks opsi, kunci berupa huruf, sebar posisi kunci).
- "soalUraian": 2 soal uraian (C4–C6) lengkap dengan kunci dan pedoman skor.
- "glosarium": 4–8 istilah penting beserta definisi akurat.
- "diagnostik": 2–3 pertanyaan diagnostik kognitif tentang prasyarat bab ini.

SKEMA JSON:
{"kompetensiAwal":"...","pemahamanBermakna":["..."],"pertanyaanPemantik":["..."],"sarana":["..."],"persiapan":["..."],
"kegiatanTP":[{"tpKode":"${bab.tp[0]?.kode ?? "TP.x.1"}","pendahuluan":["..."],"inti":["..."],"penutup":["..."]}],
"diferensiasi":{"konten":"...","proses":"...","produk":"..."},"refleksiGuru":["..."],"refleksiPesertaDidik":["..."],
"bahanBacaan":{"pengantar":"...","bagian":[{"subBab":"A. ...","uraian":"...","konsepKunci":["..."],"contoh":"..."}],"rangkuman":["..."]},
"lkpd":{"judul":"...","petunjuk":["..."],"alatBahan":["..."],"langkahKerja":["..."],"tabel":{"kolom":["No","..."],"baris":[["1","...",""]]},"pertanyaan":["..."]},
"glosarium":[{"istilah":"...","definisi":"..."}],
"kktp":[{"tpKode":"...","indikator":"...","baruBerkembang":"...","layak":"...","cakap":"...","mahir":"..."}],
"soalPg":[{"tpKode":"...","indikator":"...","level":"C4","stimulus":"...","pertanyaan":"...","opsi":["...","...","...","..."],"kunci":"C","pembahasan":"..."}],
"soalUraian":[{"tpKode":"...","indikator":"...","level":"C5","stimulus":"...","pertanyaan":"...","kunci":"...","pedoman":["kriteria: skor"],"skorMaks":10}],
"diagnostik":["..."]}`;
}
