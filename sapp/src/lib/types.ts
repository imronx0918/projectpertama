// Tipe domain SAPP. Dipakai bersama oleh backend, generator, ekspor, dan UI.

export type Jenjang = "SD" | "SMP" | "SMK";
export type Semester = "Ganjil" | "Genap";
export type Fase = "A" | "B" | "C" | "D" | "E" | "F";
export type ModeKKTP = "rubrik" | "deskripsi" | "interval";
export type KerangkaProfil = "p3" | "dpl";
export type JenisNomor = "NIP" | "NIY" | "NUPTK" | "-";
export type UkuranKertas = "A4" | "F4";
export type EngineName = "template" | "openai" | "anthropic" | "gemini";

export const JENIS_DOKUMEN = ["atp", "prota", "promes", "modul", "kktp", "lampiran", "asesmen"] as const;
export type JenisDokumen = (typeof JENIS_DOKUMEN)[number];

export const LABEL_DOKUMEN: Record<JenisDokumen, string> = {
  atp: "Analisis CP, TP & ATP",
  prota: "Program Tahunan",
  promes: "Program Semester",
  modul: "Modul Ajar",
  kktp: "KKTP",
  lampiran: "LKPD & Bahan Ajar",
  asesmen: "Instrumen Asesmen",
};

export const TAB_DOKUMEN: Record<JenisDokumen, string> = {
  atp: "CP-TP-ATP",
  prota: "Prota",
  promes: "Promes",
  modul: "Modul Ajar",
  kktp: "KKTP",
  lampiran: "LKPD & Bahan Ajar",
  asesmen: "Asesmen",
};

export interface OpsiLanjutan {
  modelPembelajaran?: string; // "auto" atau kunci dari MODEL_PEMBELAJARAN
  modeKktp?: ModeKKTP;
  kerangkaProfil?: KerangkaProfil;
  jpPerMinggu?: number;
  jpPerPertemuan?: number;
  jumlahPg?: number;
  jumlahUraian?: number;
  catatan?: string;
}

export interface PerangkatInput {
  namaGuru: string;
  nipGuru: string;
  jenisNomor: JenisNomor;
  jenjang: Jenjang;
  kelas: number;
  mapel: string;
  konsentrasi: string;
  semester: Semester;
  tahunPelajaran: string;
  judulBuku: string;
  daftarIsi: string;
  opsi: OpsiLanjutan;
}

/* ───────────── Daftar isi ───────────── */
export interface SubBabInput {
  kode: string; // "A", "1.1", dst.
  judul: string;
}
export interface BabInput {
  no: number;
  judul: string;
  subBab: SubBabInput[];
}

/* ───────────── Rancangan (sumber kebenaran tunggal untuk 6 dokumen) ───────────── */
export interface ElemenCP {
  nama: string;
  deskripsi: string;
}

export interface TujuanPembelajaran {
  kode: string; // TP.7.1
  babNo: number;
  rumusan: string;
  kompetensi: string;
  lingkupMateri: string;
  elemen: string;
  levelKognitif: string; // C1–C6
  jp: number;
  profil: string[];
  subBab?: string[];
}

export interface BabRencana {
  no: number;
  judul: string;
  subBab: SubBabInput[];
  elemenCP: string[];
  cpTerkait: string;
  jp: number;
  pertemuan: number;
  profil: string[];
  konsepInti: string[];
  kataKunci: string[];
  tp: TujuanPembelajaran[];
}

export interface IdentitasPerangkat {
  namaGuru: string;
  nipGuru: string;
  jenisNomor: JenisNomor;
  namaSekolah: string;
  jenjang: Jenjang;
  kelas: number;
  kelasRomawi: string;
  fase: Fase;
  mapel: string;
  konsentrasi: string;
  programKeahlian: string;
  semester: Semester;
  tahunPelajaran: string;
  judulBuku: string;
}

export interface Rancangan {
  identitas: IdentitasPerangkat;
  capaianUmum: string;
  elemenCP: ElemenCP[];
  model: string; // kunci model pembelajaran
  modelNama: string;
  pendekatan: string;
  kerangkaProfil: KerangkaProfil;
  modeKktp: ModeKKTP;
  jpPerMinggu: number;
  jpPerPertemuan: number;
  menitPerJp: number;
  mingguEfektif: number;
  totalJp: number;
  sumberDaftarIsi: "guru" | "katalog" | "cp";
  bab: BabRencana[];
  engine: EngineName;
  catatan: string;
}

/* ───────────── Dokumen ───────────── */
export interface DokATP {
  capaianUmum: string;
  elemen: ElemenCP[];
  analisis: { elemen: string; cp: string; kompetensi: string; lingkupMateri: string; tpKode: string; babNo: number }[];
  atp: {
    no: number;
    tpKode: string;
    tujuan: string;
    bab: string;
    subBab: string;
    jp: number;
    profil: string;
    asesmen: string;
  }[];
}

export interface ProtaRow {
  semester: Semester;
  no: number;
  materi: string;
  tp: string;
  jp: number;
  keterangan: string;
}
export interface DokProta {
  jpPerMinggu: number;
  rows: ProtaRow[];
  ringkasan: {
    semester: Semester;
    mingguTotal: number;
    mingguEfektif: number;
    mingguTidakEfektif: number;
    jpEfektif: number;
    jpTerpakai: number;
    keterangan: string;
  }[];
}

export type JenisMinggu = "efektif" | "libur" | "mpls" | "sts" | "sas" | "cadangan" | "akhir";
export interface MingguKalender {
  bulan: string;
  mingguKe: number;
  tanggal: string; // senin minggu tsb (ISO)
  jenis: JenisMinggu;
  label: string;
}
export interface PromesRow {
  no: number;
  kode: string;
  materi: string;
  jp: number;
  sel: string[]; // panjang = kalender.length; isi angka JP atau kode (STS, SAS, dll.)
  jenis: "tp" | "khusus";
}
export interface DokPromes {
  semester: Semester;
  bulan: { nama: string; jumlahMinggu: number }[];
  kalender: MingguKalender[];
  rows: PromesRow[];
  keterangan: string[];
}

export interface LangkahKegiatan {
  tahap: string; // sintaks / fase kegiatan
  deskripsi: string;
  menit: number;
}
export interface Pertemuan {
  ke: number;
  tpKode: string;
  subBab: string;
  jp: number;
  pendahuluan: LangkahKegiatan[];
  inti: LangkahKegiatan[];
  penutup: LangkahKegiatan[];
}
export interface ModulUnit {
  babNo: number;
  judul: string;
  alokasi: string;
  kompetensiAwal: string;
  profil: string[];
  saranaPrasarana: string[];
  targetPesertaDidik: string;
  modelPembelajaran: string;
  modaPembelajaran: string;
  tujuan: string[];
  pemahamanBermakna: string[];
  pertanyaanPemantik: string[];
  persiapan: string[];
  pertemuan: Pertemuan[];
  diferensiasi: { konten: string; proses: string; produk: string };
  refleksiGuru: string[];
  refleksiPesertaDidik: string[];
}
export interface DokModul {
  units: ModulUnit[];
}

export interface KriteriaTP {
  tpKode: string;
  tujuan: string;
  indikator: string;
  rubrik: { baruBerkembang: string; layak: string; cakap: string; mahir: string };
  deskripsi: { tercapai: string; belumTercapai: string };
}
export interface DokKKTP {
  mode: ModeKKTP;
  interval: { label: string; rentang: string; tindakLanjut: string }[];
  kriteria: KriteriaTP[];
  tindakLanjut: { remedial: string[]; pengayaan: string[] };
}

export interface LKPD {
  babNo: number;
  judul: string;
  tpKode: string;
  petunjuk: string[];
  alatBahan: string[];
  langkahKerja: string[];
  tabel: { kolom: string[]; baris: string[][] };
  pertanyaan: string[];
  rubrik: { aspek: string; skor4: string; skor3: string; skor2: string; skor1: string }[];
}
export interface BahanBacaan {
  babNo: number;
  judul: string;
  pengantar: string;
  bagian: { subBab: string; uraian: string; konsepKunci: string[]; contoh: string }[];
  rangkuman: string[];
}
export interface DokLampiran {
  lkpd: LKPD[];
  bahanBacaan: BahanBacaan[];
  glosarium: { istilah: string; definisi: string }[];
  daftarPustaka: string[];
}

export interface SoalPG {
  no: number;
  tpKode: string;
  babNo: number;
  indikator: string;
  level: string;
  stimulus: string;
  pertanyaan: string;
  opsi: string[]; // 4–5 opsi
  kunci: string; // "A".."E"
  pembahasan: string;
}
export interface SoalUraian {
  no: number;
  tpKode: string;
  babNo: number;
  indikator: string;
  level: string;
  stimulus: string;
  pertanyaan: string;
  kunci: string;
  skorMaks: number;
  pedoman: string[];
}
export interface DokAsesmen {
  diagnostikKognitif: { no: number; pertanyaan: string; tujuan: string }[];
  diagnostikNonKognitif: { no: number; pertanyaan: string; aspek: string }[];
  tindakLanjutDiagnostik: string[];
  formatifObservasi: { aspek: string; indikator: string }[];
  formatifUnjukKerja: { aspek: string; skor4: string; skor3: string; skor2: string; skor1: string }[];
  kisiKisi: { no: number; jenis: "PG" | "Uraian"; tpKode: string; materi: string; indikator: string; level: string }[];
  pg: SoalPG[];
  uraian: SoalUraian[];
  pedomanPenskoran: string[];
}

export interface DokumenSet {
  atp: DokATP;
  prota: DokProta;
  promes: DokPromes;
  modul: DokModul;
  kktp: DokKKTP;
  lampiran: DokLampiran;
  asesmen: DokAsesmen;
}

export interface PerangkatRecord {
  id: string;
  input: PerangkatInput;
  fase: Fase;
  status: string;
  engine: string;
  pesanError: string | null;
  rancangan: Rancangan | null;
  dokumen: Partial<DokumenSet>;
  versi: Partial<Record<JenisDokumen, number>>;
  createdAt: string;
  updatedAt: string;
}

export type ProgressEvent =
  | { type: "start"; id: string; engine: EngineName; steps: { key: string; label: string }[] }
  | { type: "step"; key: string; status: "running" | "done" | "fallback" | "error"; message?: string }
  | { type: "log"; message: string }
  | { type: "done"; id: string }
  | { type: "error"; message: string; id?: string };
