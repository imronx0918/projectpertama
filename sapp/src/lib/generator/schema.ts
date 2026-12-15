/**
 * Skema zod (longgar) untuk keluaran AI & generator template. `.catch()` membuat field
 * yang rusak/hilang tidak menggagalkan seluruh respons — field kosong nanti diisi template.
 */
import { z } from "zod";

const str = z.coerce.string().catch("");
const strArr = z.array(z.coerce.string()).catch([]);
const num = (d: number) => z.coerce.number().catch(d);

export const RencanaBabSchema = z.object({
  no: num(0),
  judul: str,
  subBab: z.array(z.object({ kode: str, judul: str })).catch([]),
  elemenCP: strArr,
  cpTerkait: str,
  bobot: num(1),
  profil: strArr,
  konsepInti: strArr,
  kataKunci: strArr,
  tp: z
    .array(
      z.object({
        rumusan: str,
        kompetensi: str,
        lingkupMateri: str,
        elemen: str,
        levelKognitif: str,
        subBab: strArr,
      }),
    )
    .catch([]),
});
export const RencanaAISchema = z.object({ bab: z.array(RencanaBabSchema).catch([]) });
export type RencanaAI = z.infer<typeof RencanaAISchema>;
export type RencanaBabAI = z.infer<typeof RencanaBabSchema>;

export const KontenBabSchema = z.object({
  kompetensiAwal: str,
  pemahamanBermakna: strArr,
  pertanyaanPemantik: strArr,
  sarana: strArr,
  persiapan: strArr,
  kegiatanTP: z
    .array(z.object({ tpKode: str, pendahuluan: strArr, inti: strArr, penutup: strArr }))
    .catch([]),
  diferensiasi: z.object({ konten: str, proses: str, produk: str }).catch({ konten: "", proses: "", produk: "" }),
  refleksiGuru: strArr,
  refleksiPesertaDidik: strArr,
  bahanBacaan: z
    .object({
      pengantar: str,
      bagian: z.array(z.object({ subBab: str, uraian: str, konsepKunci: strArr, contoh: str })).catch([]),
      rangkuman: strArr,
    })
    .catch({ pengantar: "", bagian: [], rangkuman: [] }),
  lkpd: z
    .object({
      judul: str,
      petunjuk: strArr,
      alatBahan: strArr,
      langkahKerja: strArr,
      tabel: z.object({ kolom: strArr, baris: z.array(strArr).catch([]) }).catch({ kolom: [], baris: [] }),
      pertanyaan: strArr,
    })
    .catch({ judul: "", petunjuk: [], alatBahan: [], langkahKerja: [], tabel: { kolom: [], baris: [] }, pertanyaan: [] }),
  glosarium: z.array(z.object({ istilah: str, definisi: str })).catch([]),
  kktp: z
    .array(z.object({ tpKode: str, indikator: str, baruBerkembang: str, layak: str, cakap: str, mahir: str }))
    .catch([]),
  soalPg: z
    .array(
      z.object({
        tpKode: str,
        indikator: str,
        level: str,
        stimulus: str,
        pertanyaan: str,
        opsi: strArr,
        kunci: str,
        pembahasan: str,
      }),
    )
    .catch([]),
  soalUraian: z
    .array(
      z.object({
        tpKode: str,
        indikator: str,
        level: str,
        stimulus: str,
        pertanyaan: str,
        kunci: str,
        pedoman: strArr,
        skorMaks: num(10),
      }),
    )
    .catch([]),
  diagnostik: strArr,
});
export type KontenBab = z.infer<typeof KontenBabSchema>;
