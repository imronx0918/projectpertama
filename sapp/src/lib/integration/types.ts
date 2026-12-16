import type { JenisNomor, UkuranKertas } from "@/lib/types";

/** Identitas guru yang sedang memakai aplikasi. */
export interface TeacherIdentity {
  id: string; // id baris sapp_teacher_profile ("" bila belum ada)
  externalId: string | null; // id user di aplikasi manajemen sekolah (saat di-merge)
  nama: string;
  nip: string;
  jenisNomor: JenisNomor;
  email: string;
  source: "local" | "session";
}

/** Konfigurasi identitas sekolah untuk kop surat & pengesahan. */
export interface SchoolConfigData {
  namaSekolah: string;
  npsn: string;
  jenjangUtama: string;
  alamat: string;
  kota: string;
  telepon: string;
  email: string;
  website: string;
  instansiInduk1: string;
  instansiInduk2: string;
  logoDataUrl: string | null;
  logoKananUrl: string | null;
  kepalaSekolah: string;
  nipKepala: string;
  kertasDefault: UkuranKertas;
  /** Ukuran huruf kop (pt): instansi induk, nama sekolah, NPSN & alamat, telepon & email. */
  kopUkuranInstansi: number;
  kopUkuranSekolah: number;
  kopUkuranAlamat: number;
  kopUkuranKontak: number;
}

/** Payload JSON untuk sinkronisasi ke aplikasi/server lain. */
export interface ExternalSyncPayload {
  schema: "sapp.perangkat.v1";
  generatedAt: string;
  sekolah: Omit<SchoolConfigData, "logoDataUrl" | "logoKananUrl"> & { punyaLogo: boolean };
  guru: { id: string | null; externalId: string | null; nama: string; nip: string };
  perangkat: {
    id: string;
    jenjang: string;
    kelas: number;
    fase: string;
    mapel: string;
    konsentrasi: string;
    semester: string;
    tahunPelajaran: string;
    judulBuku: string;
    engine: string;
    status: string;
    createdAt: string;
    updatedAt: string;
  };
  ringkasan: { jumlahBab: number; jumlahTP: number; totalJP: number; tp: { kode: string; rumusan: string; jp: number }[] };
  dokumen: Record<string, unknown>;
}
